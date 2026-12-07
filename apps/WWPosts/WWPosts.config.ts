import { AppConfig } from '@core/config/appConfig';
import { appSettings } from '@core/config/env';

const env = appSettings('WWPosts');

/** EVERYTHING specific to the WWPosts site: URLs, page paths and visible UI text. */
export const WWPostsConfig = {
  name: 'WWPosts',
  webBaseUrl: env.get('WEB_BASE_URL') ?? 'https://wwposts.com',
  // No API tests yet; replace with the real API address when adding them.
  apiBaseUrl: env.get('API_BASE_URL') ?? 'https://wwposts.com',

  // ---- Web pages (relative to webBaseUrl) ----
  paths: {
    home: '/',
    events: '/events',
    trails: '/trails',
    spots: '/spots',
  },

  // ---- Visible UI text used to find elements ----
  labels: {
    siteHeading: 'World Wide Posts',
    tagline: 'Where everyone gets the memo.',
    menuButton: 'Menu',
    fullScreenSwitch: 'Full Screen',
    globeRegion: 'WWPosts globe',
    activityRegion: 'Recent activity',
    activityCard: /^(Event|Trail) /,
    openDetails: (title: string) => `Open details for ${title}`,
    sectionNav: 'Browse sections',
    sections: { events: 'Events', trails: 'Trails', spots: 'Spots' },
    nothingNearby: 'Nothing near you yet',
  },
} satisfies AppConfig & Record<string, unknown>;

export default WWPostsConfig;
