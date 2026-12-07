import { AppConfig } from '@core/config/appConfig';
import { appSettings } from '@core/config/env';

/** Conduit's accounts, database and environment variables. */
export const conduitEnv = appSettings('conduit');

/**
 * EVERYTHING specific to the Conduit demo site lives in this file:
 * URLs, API endpoint paths, page paths, visible UI text and the auth scheme.
 * Pointing the suite at another deployment, or following a renamed route or
 * label, is a change here and nowhere else.
 *
 * Site:  https://conduit.bondaracademy.com   API: https://conduit-api.bondaracademy.com/api
 * Environment-specific URLs can be overridden with API_BASE_URL / WEB_BASE_URL
 * (see environments/conduit.<env>.env), or for this app only with
 * CONDUIT_API_BASE_URL / CONDUIT_WEB_BASE_URL.
 */
export const ConduitConfig = {
  name: 'conduit',

  // ---- Where the app lives ----
  apiBaseUrl: conduitEnv.get('API_BASE_URL') ?? 'https://conduit-api.bondaracademy.com/api',
  webBaseUrl: conduitEnv.get('WEB_BASE_URL') ?? 'https://conduit.bondaracademy.com',

  // ---- How it authenticates ----
  auth: {
    /** Authorization header is "<scheme> <jwt>". */
    headerScheme: 'Token',
    /** localStorage key the web app keeps its JWT in (used to build logged-in browser sessions). */
    uiTokenKey: conduitEnv.get('UI_TOKEN_KEY') ?? 'jwtToken',
  },

  // ---- API endpoints (relative to apiBaseUrl) ----
  endpoints: {
    login: '/users/login',
    register: '/users',
    currentUser: '/user',
    tags: '/tags',
    articles: '/articles',
    createArticle: '/articles/',
    article: (slug: string) => `/articles/${slug}`,
    favorite: (slug: string) => `/articles/${slug}/favorite`,
    comments: (slug: string) => `/articles/${slug}/comments`,
    comment: (slug: string, id: number) => `/articles/${slug}/comments/${id}`,
    profile: (username: string) => `/profiles/${encodeURIComponent(username)}`,
    follow: (username: string) => `/profiles/${encodeURIComponent(username)}/follow`,
  },

  // ---- Web pages (relative to webBaseUrl) ----
  paths: {
    home: '/',
    login: '/login',
    register: '/register',
    editor: '/editor',
    settings: '/settings',
    profileUrlSegment: '/profile/',
    article: (slug: string) => `/article/${slug}`,
    articleUrlSegment: '/article/',
  },

  // ---- Visible UI text used to find elements ----
  labels: {
    nav: {
      home: 'Home',
      signIn: 'Sign in',
      signUp: 'Sign up',
      newArticle: 'New Article',
      settings: 'Settings',
    },
    login: {
      emailPlaceholder: 'Email',
      passwordPlaceholder: 'Password',
      submitButton: 'Sign in',
    },
    register: {
      usernamePlaceholder: 'Username',
      emailPlaceholder: 'Email',
      passwordPlaceholder: 'Password',
      submitButton: 'Sign up',
    },
    settings: {
      heading: 'Your Settings',
      logoutButton: 'Or click here to logout.',
    },
    editor: {
      titlePlaceholder: 'Article Title',
      descriptionPlaceholder: "What's this article about?",
      bodyPlaceholder: 'Write your article (in markdown)',
      tagsPlaceholder: 'Enter tags',
      publishButton: 'Publish Article',
    },
    article: {
      deleteButton: /Delete Article/,
      commentPlaceholder: 'Write a comment...',
      postCommentButton: 'Post Comment',
    },
  },
} satisfies AppConfig & Record<string, unknown>;

export type ConduitNavLabel = (typeof ConduitConfig.labels.nav)[keyof typeof ConduitConfig.labels.nav];

export default ConduitConfig;
