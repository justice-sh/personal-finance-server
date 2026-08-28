import * as jwt from 'jsonwebtoken';
import { JwtType, StringValue } from '@/types/jwt';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@/config/config.service';

@Injectable()
export class JwtService {
  private readonly secret: string;
  private readonly accessTokenExpiresIn: StringValue;
  private readonly refreshTokenExpiresIn: StringValue;

  constructor(private readonly configService: ConfigService) {
    const config = this.configService.get((env) => env);

    this.secret = config.JWT_SECRET;
    this.accessTokenExpiresIn = config.JWT_ACCESS_TOKEN_EXPIRES_IN;
    this.refreshTokenExpiresIn = config.JWT_REFRESH_TOKEN_EXPIRES_IN;
  }

  sign(payload: string | object, type: JwtType, options?: jwt.SignOptions): string {
    const expiresIn = type === 'access' ? this.accessTokenExpiresIn : this.refreshTokenExpiresIn;
    return jwt.sign(payload, this.secret, { ...options, expiresIn });
  }

  verify<T extends object>(token: string): Promise<jwt.JwtPayload & T> {
    return new Promise((resolve, reject) => {
      try {
        resolve(jwt.verify(token, this.secret) as jwt.JwtPayload & T);
      } catch (error) {
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    });
  }
}
