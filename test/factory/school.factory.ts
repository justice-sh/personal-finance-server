import { DataSource } from '@infra/database/data-source';
import { schema } from '@infra/database/schema';
import { InsertSchool, School } from '@infra/database/schema/school.schema';
import { SchoolLeadTitle } from '@infra/database/schema/school.schema';
import { SchoolType } from '@infra/database/schema/school.schema';

type SchoolFactoryOverrides = Partial<InsertSchool>;

let schoolFactoryCounter = 0;

export const SchoolFactory = {
  build(overrides: SchoolFactoryOverrides = {}): InsertSchool {
    if (!overrides.rootAdminId) throw new Error('SchoolFactory requires rootAdminId');

    const index = ++schoolFactoryCounter;

    return {
      rootAdminId: overrides.rootAdminId,
      slug: overrides.slug ?? `school-${index}`,
      resultSlug: overrides.resultSlug ?? `school-result-${index}`,
      name: overrides.name ?? `Test School ${index}`,
      leadTitle: overrides.leadTitle ?? SchoolLeadTitle.PRINCIPAL,
      type: overrides.type ?? SchoolType.PRIVATE,
      motto: overrides.motto ?? 'Learning for life',
      accountStatus: overrides.accountStatus,
      createdAt: overrides.createdAt,
      updatedAt: overrides.updatedAt,
      profileId: overrides.profileId,
      referrerId: overrides.referrerId,
      currentTermId: overrides.currentTermId,
      subscriptionPlanId: overrides.subscriptionPlanId,
      id: overrides.id,
      positionType: overrides.positionType,
    };
  },

  async create(ds: DataSource, overrides: SchoolFactoryOverrides = {}): Promise<School> {
    const data = this.build(overrides);

    delete (data as { id?: string }).id;

    const [created] = (await ds.insert(schema.school).values(data).returning()) as [School];

    return created;
  },
};
