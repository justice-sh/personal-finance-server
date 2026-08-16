import { DataSource } from '@infra/database/data-source';
import { schema } from '@infra/database/schema';
import { User } from '@infra/database/schemas/user.schema';
import { AccountStatus } from '@infra/database/enums/account.enum';
import { UserRole } from '@infra/database/enums/user.enum';
import { encode } from '@/common/utils/encode';

type UserFactoryOverrides = Partial<User.Insert> & { password?: string };

let userFactoryCounter = 0;

export const UserFactory = {
  build(overrides: UserFactoryOverrides = {}): User.Insert {
    const index = ++userFactoryCounter;

    const data: User.Insert = {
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

  async create(ds: DataSource, overrides: UserFactoryOverrides = {}): Promise<User.Select> {
    const data = this.build(overrides);

    if (!data.passwordHash) {
      const password = overrides.password ?? 'P@ssw0rd!';
      data.passwordHash = await encode.hash(password);
    }

    delete (data as { id?: string }).id;

    const [created] = (await ds.insert(schema.user).values(data).returning()) as [User.Select];

    return created;
  },
};
