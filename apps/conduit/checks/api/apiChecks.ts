import { CleanupRegistry } from '@core/cleanup/cleanupRegistry';
import { ConduitApi } from '@conduit/api/conduitApi';
import { AccessChecks } from '@conduit/checks/api/accessChecks';
import { ArticleChecks } from '@conduit/checks/api/articleChecks';
import { CommentChecks } from '@conduit/checks/api/commentChecks';
import { LoadChecks } from '@conduit/checks/api/loadChecks';
import { LoginChecks } from '@conduit/checks/api/loginChecks';
import { ProfileChecks } from '@conduit/checks/api/profileChecks';
import { TagChecks } from '@conduit/checks/api/tagChecks';
import type { Role } from '@conduit/fixtures';

/** Everything that can be checked without a browser: `check.<area>.<what>()`. */
export function apiChecks(apiAs: (role: Role) => ConduitApi, cleanup: CleanupRegistry) {
  const visitor = apiAs('anonymous');
  const member = apiAs('user');
  const article = new ArticleChecks(visitor.articles, member.articles, cleanup);

  return {
    article,
    access: new AccessChecks(apiAs),
    comment: new CommentChecks(member.comments, article),
    load: new LoadChecks(visitor.tags, member.articles, article),
    login: new LoginChecks(visitor.users, member.users),
    profile: new ProfileChecks(apiAs, cleanup),
    tags: new TagChecks(member.tags),
  };
}

export type ApiChecks = ReturnType<typeof apiChecks>;
