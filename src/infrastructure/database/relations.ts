import { defineRelations } from 'drizzle-orm';
import { oauthAccount, user, userProfile } from './schemas';

export const relations = defineRelations({ user, userProfile, oauthAccount }, (r) => ({
  user: {
    referrals: r.many.user({ from: r.user.id, to: r.user.referrerId }),
    oauthAccounts: r.many.oauthAccount({ from: r.user.id, to: r.oauthAccount.userId }),
    referrer: r.one.user({ from: r.user.referrerId, to: r.user.id }),
    profile: r.one.userProfile({ from: r.user.profileId, to: r.userProfile.id }),
  },
  userProfile: {
    user: r.one.user({ from: r.userProfile.userId, to: r.user.id }),
  },
  oauthAccount: {
    user: r.one.user({ from: r.oauthAccount.userId, to: r.user.id }),
  },
}));
