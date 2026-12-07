import { DataFactory, faker } from '@core/utils/dataFactory';

/** Shapes of Conduit objects used when creating data. */
export interface Article {
  title: string;
  description: string;
  body: string;
  tagList?: string[];
}

export interface User {
  username: string;
  email: string;
  password: string;
}

/** Random Conduit data. Seed with DATA_SEED to reproduce a run. */
export const ConduitDataFactory = {
  article(overrides: Partial<Article> = {}): Article {
    return {
      title: `${DataFactory.words(3)} ${DataFactory.string(6)}`, // unique-ish
      description: DataFactory.sentence(),
      body: DataFactory.paragraphs(2),
      tagList: faker.helpers.multiple(() => faker.word.noun(), { count: 2 }),
      ...overrides,
    };
  },

  user(overrides: Partial<User> = {}): User {
    // The time keeps it unique even with a fixed DATA_SEED; example.com never reaches a real mailbox.
    const username = `qa${Date.now().toString(36)}${DataFactory.string(4).toLowerCase()}`;
    return {
      username,
      email: `${username}@example.com`,
      password: faker.internet.password({ length: 12 }),
      ...overrides,
    };
  },
};
