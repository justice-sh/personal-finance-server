import { DataSource } from '@infra/database/data-source';
import { schema } from '@infra/database/schema';
import { InsertTerm, Term, TermType } from '@infra/database/schema/term.schema';

type TermFactoryOverrides = Partial<InsertTerm>;

let termFactoryCounter = 0;

export const TermFactory = {
  build(overrides: TermFactoryOverrides = {}): InsertTerm {
    if (!overrides.schoolId) throw new Error('TermFactory requires schoolId');

    const index = ++termFactoryCounter;
    const counter = overrides.counter ?? index;

    return {
      schoolId: overrides.schoolId,
      counter,
      type: overrides.type ?? TermType.FIRST,
      name: overrides.name ?? `${counter} Term`,
      session: overrides.session ?? '2025/2026',
      beganAt: overrides.beganAt,
      endsAt: overrides.endsAt,
      createdAt: overrides.createdAt,
      updatedAt: overrides.updatedAt,
      schoolOpenCount: overrides.schoolOpenCount,
      nextTermBeginsAt: overrides.nextTermBeginsAt,
      id: overrides.id,
    };
  },

  async create(ds: DataSource, overrides: TermFactoryOverrides = {}): Promise<Term> {
    const data = this.build(overrides);

    delete (data as { id?: string }).id;

    const [created] = (await ds.insert(schema.term).values(data).returning()) as [Term];

    return created;
  },
};
