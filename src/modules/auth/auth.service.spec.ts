import { Request } from 'express';
import { AppModule } from '@/app.module';
import * as dorm from 'drizzle-orm';
import { getTestDatabase } from 'test/database';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from '@infra/database/data-source';
import { AuthService } from './auth.service';
import { OtpService } from '../otp/otp.service';
import { UserFactory } from 'test/factory/user.factory';
import { TestDatabase } from 'test/database/database.type';
import { AuthSessionService } from './auth-session/auth-session.service';
import { schema } from '@infra/database/schema';
import { type AuthUser } from '@/types/guards';
import { AccountStatus } from '@infra/database/enums/account.enum';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { User as UserSchema } from '@infra/database/schemas/user.schema';

type User = UserSchema.Full;

function createRequest(): Request {
  return {
    headers: {},
    body: {},
    cookies: {},
    res: {
      cookie: vi.fn(),
      clearCookie: vi.fn(),
      setHeader: vi.fn(),
    },
  } as unknown as Request;
}

describe('AuthService (integration)', () => {
  let moduleRef: TestingModule;
  let db: TestDatabase;
  let service: AuthService;
  let authSessionService: AuthSessionService;

  beforeAll(async () => {
    db = await getTestDatabase().setup();

    moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DataSource)
      .useValue(db.ds)
      .compile();

    await moduleRef.init();

    service = moduleRef.get<AuthService>(AuthService);
    authSessionService = moduleRef.get<AuthSessionService>(AuthSessionService);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    await db.clearDatabase();
  });

  afterAll(async () => {
    if (moduleRef) await moduleRef.close();
    if (db) await db.teardown();
  });

  describe('login()', () => {
    let user: User;
    let request: Request;
    let password: string;
    let dto: { email: string; password: string; slug?: string };

    const exec = () => service.login(dto, request);

    beforeEach(async () => {
      password = 'P@ssw0rd!';
      user = await UserFactory.create(db.ds, { password });

      request = createRequest();
      dto = { email: user.email, password };
    });

    describe('Validation', () => {
      it('should throw when user email is invalid', async () => {
        dto.email = 'missing@test.local';

        await expect(exec()).rejects.toBeInstanceOf(BadRequestException);
        await expect(exec()).rejects.toThrow('Invalid email or password');
      });

      it('should throw when user has no password hash', async () => {
        await db.ds.update(schema.user).set({ passwordHash: null }).where(dorm.eq(schema.user.id, user.id));

        await expect(exec()).rejects.toBeInstanceOf(BadRequestException);
        await expect(exec()).rejects.toThrow('Invalid email or password');
      });

      it('should throw when password is wrong', async () => {
        dto.password = 'WrongP@ss1!';

        await expect(exec()).rejects.toBeInstanceOf(BadRequestException);
        await expect(exec()).rejects.toThrow('Invalid email or password');
      });
    });

    describe('Delegation', () => {
      it('should call processSignIn with validated user', async () => {
        const expected = { accessToken: 'access-token', refreshToken: 'refresh-token' };
        const processSignInSpy = vi.spyOn(service, 'processSignIn').mockResolvedValue(expected);

        const result = await exec();

        expect(result).toEqual(expected);
        expect(processSignInSpy).toHaveBeenCalledTimes(1);
        expect(processSignInSpy).toHaveBeenCalledWith(
          expect.objectContaining({ id: user.id }),
          dto,
          request,
          expect.anything(),
        );
      });
    });
  });

  describe('updateSession()', () => {
    let request: Request;
    let dto: { slug?: string; termId?: string };
    let auth: AuthUser;
    let user: User;

    const exec = () => service.updateSession(auth, dto, request);

    beforeEach(async () => {
      user = await UserFactory.create(db.ds, { password: 'P@ssw0rd!' });
      request = createRequest();
      auth = { user };
      dto = { slug: 'school-slug', termId: 'term-id' };
    });

    describe('Delegation', () => {
      it('should delegate to processSignIn using auth user and dto', async () => {
        const expected = { accessToken: 'access-token', refreshToken: 'refresh-token' };
        const processSignInSpy = vi.spyOn(service, 'processSignIn').mockResolvedValue(expected);

        const result = await exec();

        expect(result).toEqual(expected);
        expect(processSignInSpy).toHaveBeenCalledTimes(1);
        expect(processSignInSpy).toHaveBeenCalledWith(auth.user, dto, request, expect.anything());
      });

      it('should pass through errors from processSignIn', async () => {
        vi.spyOn(service, 'processSignIn').mockRejectedValue(new ForbiddenException('Account not verified'));

        await expect(exec()).rejects.toBeInstanceOf(ForbiddenException);
        await expect(exec()).rejects.toThrow('Account not verified');
      });
    });
  });

  describe('processSignIn()', () => {
    let user: User;
    let request: Request;
    let dto: { slug?: string; termId?: string };

    const exec = () => db.ds.transaction((trx) => service.processSignIn(user, dto, request, trx));

    beforeEach(async () => {
      user = await UserFactory.create(db.ds, { password: 'P@ssw0rd!' });
      request = createRequest();
      dto = {};
    });

    describe('Validation', () => {
      it('should throw when account is not active', async () => {
        user.accountStatus = AccountStatus.DEACTIVATED;

        await expect(exec()).rejects.toBeInstanceOf(BadRequestException);
        await expect(exec()).rejects.toThrow('User account is not active. Please contact support.');
      });

      it('should throw when account is pending and send verification otp', async () => {
        user.accountStatus = AccountStatus.PENDING;

        const saveSigSpy = vi.spyOn(OtpService.prototype, 'saveAccountVerificationSig').mockResolvedValue(undefined);
        const sendOtpSpy = vi.spyOn(OtpService.prototype, 'sendOtp').mockResolvedValue(undefined);
        const rejection = exec();

        await expect(rejection).rejects.toBeInstanceOf(ForbiddenException);
        await expect(rejection).rejects.toThrow('Account not verified');
        expect(saveSigSpy).toHaveBeenCalledTimes(1);
        expect(sendOtpSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('Happy Path', () => {
      it('should mark active user as verified and call signIn', async () => {
        user.emailVerifiedAt = null;
        user.accountStatus = AccountStatus.ACTIVE;

        const expected = { accessToken: 'access-token', refreshToken: 'refresh-token' };
        const signInSpy = vi.spyOn(service, 'signIn').mockResolvedValue(expected);

        const result = await exec();
        const updated = await db.ds.query.user.findFirst({ where: { id: user.id } });

        expect(result).toEqual(expected);
        expect(signInSpy).toHaveBeenCalledTimes(1);
        expect(updated?.emailVerifiedAt).toBeTruthy();
      });
    });

    describe('Edge Cases', () => {
      it('should call signIn when slug is missing', async () => {
        dto = {};

        const expected = { accessToken: 'access-token', refreshToken: 'refresh-token' };
        const signInSpy = vi.spyOn(service, 'signIn').mockResolvedValue(expected);

        const result = await exec();
        expect(result).toEqual(expected);
        expect(signInSpy).toHaveBeenCalledTimes(1);
      });

      it('should ignore slug when school context is unavailable and still sign in', async () => {
        dto = { slug: 'missing-school' };

        const expected = { accessToken: 'access-token', refreshToken: 'refresh-token' };
        const signInSpy = vi.spyOn(service, 'signIn').mockResolvedValue(expected);

        const result = await exec();
        expect(result).toEqual(expected);
        expect(signInSpy).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('signIn()', () => {
    let auth: AuthUser;
    let request: Request;

    const exec = () => service.signIn(auth, request);

    beforeEach(async () => {
      const user = await UserFactory.create(db.ds, { password: 'P@ssw0rd!' });
      auth = { user };
      request = createRequest();
    });

    describe('Validation', () => {
      it('should register a refresh session for signed-in auth', async () => {
        const result = await exec();
        const saved = await authSessionService.find(result.refreshToken, 'refresh');

        expect(saved?.user.id).toBe(auth.user.id);
      });
    });

    describe('Happy Path', () => {
      it('should set response header and cookie with generated tokens', async () => {
        const response = request.res as any;

        const result = await exec();

        expect(result.accessToken).toBeTruthy();
        expect(result.refreshToken).toBeTruthy();
        expect(response.setHeader).toHaveBeenCalledTimes(1);
        expect(response.cookie).toHaveBeenCalledTimes(1);
      });
    });

    describe('Edge Cases', () => {
      it('should still return tokens when request response object is missing', async () => {
        request = { headers: {}, body: {}, cookies: {} } as unknown as Request;

        const result = await exec();
        const saved = await authSessionService.find(result.refreshToken, 'refresh');

        expect(result.accessToken).toBeTruthy();
        expect(saved?.user.id).toBe(auth.user.id);
      });
    });
  });

  describe('refreshToken()', () => {
    let auth: AuthUser;
    let request: Request;
    let refreshToken: string;

    const exec = () => service.refreshToken(request);

    beforeEach(async () => {
      const user = await UserFactory.create(db.ds, { password: 'P@ssw0rd!' });
      auth = { user };
      request = createRequest();

      const signed = await service.signIn(auth, request);
      refreshToken = signed.refreshToken;
      request.cookies = { refresh_token: refreshToken } as any;
    });

    describe('Validation', () => {
      it('should throw when refresh token is missing', async () => {
        request.cookies = {} as any;
        request.body = {};

        await expect(exec()).rejects.toBeInstanceOf(ForbiddenException);
        await expect(exec()).rejects.toThrow('No refresh token provided');
      });

      it('should throw when refresh token is invalid', async () => {
        request.cookies = { refresh_token: 'invalid-token' } as any;

        await expect(exec()).rejects.toBeInstanceOf(ForbiddenException);
        await expect(exec()).rejects.toThrow('Token verification failed: jwt malformed');
      });
    });

    describe('Happy Path', () => {
      it('should reuse current refresh token and issue a new access token', async () => {
        const result = await exec();

        const newSession = await authSessionService.find(result.refreshToken, 'refresh');

        expect(result.refreshToken).toBe(refreshToken);
        expect(newSession?.user.id).toBe(auth.user.id);
      });
    });

    describe('Edge Cases', () => {
      it('should read refresh token from request body fallback', async () => {
        request.cookies = {} as any;
        request.body = { refreshToken };

        const result = await exec();
        const newSession = await authSessionService.find(result.refreshToken, 'refresh');

        expect(newSession?.user.id).toBe(auth.user.id);
      });
    });
  });

  describe('signOut()', () => {
    let auth: AuthUser;
    let request: Request;
    let refreshToken: string;

    const exec = () => service.signOut(request);

    beforeEach(async () => {
      const user = await UserFactory.create(db.ds, { password: 'P@ssw0rd!' });
      auth = { user };
      request = createRequest();

      const signed = await service.signIn(auth, request);
      refreshToken = signed.refreshToken;
      request.cookies = { refresh_token: refreshToken } as any;
    });

    describe('Validation', () => {
      it('should clear headers and cookies even when refresh token is absent', async () => {
        const response = request.res as any;
        request.cookies = {} as any;

        await exec();

        expect(response.setHeader).toHaveBeenCalledWith('Authorization', '');
        expect(response.clearCookie).toHaveBeenCalledWith('refresh_token');
      });
    });

    describe('Happy Path', () => {
      it('should unregister refresh token when present', async () => {
        const unregisterSpy = vi.spyOn(authSessionService, 'unregister').mockResolvedValue(undefined);

        await exec();

        expect(unregisterSpy).toHaveBeenCalledWith(refreshToken, 'refresh');
      });
    });

    describe('Edge Cases', () => {
      it('should not call unregister when token is not available', async () => {
        const unregisterSpy = vi.spyOn(authSessionService, 'unregister').mockResolvedValue(undefined);
        request.cookies = {} as any;

        await exec();

        expect(unregisterSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('retrieveToken()', () => {
    let request: Request;
    let type: 'access' | 'refresh';

    const exec = () => service.retrieveToken(request, type);

    beforeEach(() => {
      request = createRequest();
      type = 'access';
    });

    describe('Validation', () => {
      it('should return undefined when token cannot be found', () => {
        expect(exec()).toBeUndefined();
      });
    });

    describe('Happy Path', () => {
      it('should retrieve access token from authorization header', () => {
        request.headers = { authorization: 'Bearer access-token-1' };

        expect(exec()).toBe('access-token-1');
      });

      it('should retrieve refresh token from cookies', () => {
        type = 'refresh';
        request.cookies = { refresh_token: 'refresh-token-1' } as any;

        expect(exec()).toBe('refresh-token-1');
      });
    });

    describe('Edge Cases', () => {
      it('should fallback to access token from request body', () => {
        request.body = { accessToken: 'access-token-body' };

        expect(exec()).toBe('access-token-body');
      });

      it('should fallback to refresh token from request body', () => {
        type = 'refresh';
        request.body = { refreshToken: 'refresh-token-body' };

        expect(exec()).toBe('refresh-token-body');
      });
    });
  });

  describe('verifyToken()', () => {
    let token: string;
    let user: any;

    const exec = () => service.verifyToken(token);

    beforeEach(async () => {
      user = await UserFactory.create(db.ds, { password: 'P@ssw0rd!' });
      const request = createRequest();
      const signed = await service.signIn({ user }, request);
      token = signed.accessToken;
    });

    describe('Validation', () => {
      it('should reject when token is invalid', async () => {
        token = 'invalid-token';

        await expect(exec()).rejects.toBeTruthy();
        await expect(exec()).rejects.toThrow('jwt malformed');
      });
    });

    describe('Happy Path', () => {
      it('should return payload for a valid token', async () => {
        const payload = await exec();

        expect(payload.sub).toBeTruthy();
        expect(payload.roles).toBeTruthy();
      });
    });
  });
});
