import { DataSource } from '@infra/database/data-source';
import { schema } from '@infra/database/schema';
import { SchoolMembership } from '@infra/database/schema/school-membership';
import { SchoolMembershipStatus } from '@infra/database/schema/school-membership';
import { SchoolUserRole } from '@infra/database/schema/enums/user.enum';

type SchoolMembershipFactoryOverrides = Partial<SchoolMembership.Insert>;

export const SchoolMembershipFactory = {
  build(overrides: SchoolMembershipFactoryOverrides = {}): SchoolMembership.Insert {
    if (!overrides.userId) throw new Error('SchoolMembershipFactory requires userId');
    if (!overrides.schoolId) throw new Error('SchoolMembershipFactory requires schoolId');

    const status = overrides.status ?? SchoolMembershipStatus.ACTIVE;

    return {
      userId: overrides.userId,
      schoolId: overrides.schoolId,
      status,
      acceptedAt: overrides.acceptedAt ?? (status === SchoolMembershipStatus.ACTIVE ? new Date() : undefined),
      userRoles: overrides.userRoles ?? [SchoolUserRole.TEACHER],
      createdAt: overrides.createdAt,
      updatedAt: overrides.updatedAt,
      id: overrides.id,
      lastActiveAt: overrides.lastActiveAt,
      statusReason: overrides.statusReason,
    };
  },

  async create(ds: DataSource, overrides: SchoolMembershipFactoryOverrides = {}): Promise<SchoolMembership.Select> {
    const data = this.build(overrides);

    delete (data as { id?: string }).id;

    const [created] = (await ds.insert(schema.schoolMembership).values(data).returning()) as [SchoolMembership.Select];

    return created;
  },
};
