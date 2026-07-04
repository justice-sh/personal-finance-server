import { DataSource } from '@infra/database/data-source';
import { schema } from '@infra/database/schema';
import { InsertUser, User } from '@infra/database/schema/user';
import { AccountStatus } from '@infra/database/schema/enums/account.enum';
import { UserRole } from '@infra/database/schema/enums/user.enum';
import { encode } from '@/shared/utils/encode';

type UserFactoryOverrides = Partial<InsertUser> & { password?: string };

let userFactoryCounter = 0;

export const UserFactory = {
  build(overrides: UserFactoryOverrides = {}): InsertUser {
    const index = ++userFactoryCounter;

    const data: InsertUser = {
      email: overrides.email ?? `user_${index}@test.local`,
      roles: overrides.roles ?? [UserRole.USER],
      accountStatus: overrides.accountStatus ?? AccountStatus.ACTIVE,
      emailVerifiedAt: overrides.emailVerifiedAt ?? new Date(),
      passwordHash: overrides.passwordHash,
      referralCode: overrides.referralCode,
      profileId: overrides.profileId,
      referrerId: overrides.referrerId,
      lastLoginAt: overrides.lastLoginAt,
      phoneNumber: overrides.phoneNumber,
      updatedAt: overrides.updatedAt,
      createdAt: overrides.createdAt,
      id: overrides.id,
      phoneNumberVerifiedAt: overrides.phoneNumberVerifiedAt,
    };

    return data;
  },

  async create(ds: DataSource, overrides: UserFactoryOverrides = {}): Promise<User> {
    const data = this.build(overrides);

    if (!data.passwordHash) {
      const password = overrides.password ?? 'P@ssw0rd!';
      data.passwordHash = await encode.hash(password);
    }

    delete (data as { id?: string }).id;

    const [created] = (await ds.insert(schema.user).values(data).returning()) as [User];

    return created;
  },
};
