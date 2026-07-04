import { EventContract } from './base-event';
import { Prettify } from '@/types/utils';
import { User as UserSchema } from '@infra/database/schemas/user.schema';
import { UserProfile } from '@infra/database/schemas/user-profile.schema';

type AdminProfile = Prettify<Pick<UserProfile.Select, 'firstName' | 'lastName' | 'middleName'>>;

type User = UserSchema.Select;
type School = { id: string; name: string };

type Admin = Prettify<Pick<User, 'id' | 'email' | 'phoneNumber'> & { profile?: AdminProfile | null }>;

type Payload = Prettify<Pick<School, 'id' | 'name'> & { rootAdmin?: Admin | null }>;

export class SchoolCreatedEvent implements EventContract {
  static readonly EventName = 'school.created';
  readonly eventName = SchoolCreatedEvent.EventName;

  constructor(public school: Payload) {
    let profile: AdminProfile | undefined = undefined;
    let admin: Admin | undefined = undefined;

    if (school.rootAdmin?.profile) {
      profile = {
        firstName: school.rootAdmin.profile.firstName,
        lastName: school.rootAdmin.profile.lastName,
        middleName: school.rootAdmin.profile.middleName,
      };
    }

    if (school.rootAdmin) {
      admin = {
        profile,
        id: school.rootAdmin.id,
        email: school.rootAdmin.email,
        phoneNumber: school.rootAdmin.phoneNumber,
      };
    }

    this.school = {
      rootAdmin: admin,
      id: this.school.id,
      name: this.school.name,
    };
  }
}
