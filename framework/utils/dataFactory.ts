import { faker } from '@faker-js/faker';

/**
 * Random test data generators. Set DATA_SEED to reproduce a failing run with
 * exactly the same data.
 */
const seed = process.env.DATA_SEED;
if (seed) faker.seed(Number(seed));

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

export const DataFactory = {
  article(overrides: Partial<Article> = {}): Article {
    return {
      title: `${faker.lorem.words(3)} ${faker.string.alphanumeric(6)}`, // unique-ish
      description: faker.lorem.sentence(),
      body: faker.lorem.paragraphs(2),
      tagList: faker.helpers.multiple(() => faker.word.noun(), { count: 2 }),
      ...overrides,
    };
  },

  user(overrides: Partial<User> = {}): User {
    return {
      username: faker.internet.username().slice(0, 20),
      email: faker.internet.email().toLowerCase(),
      password: faker.internet.password({ length: 12 }),
      ...overrides,
    };
  },

  // Small building blocks for ad-hoc use
  string: (length = 10) => faker.string.alphanumeric(length),
  int: (min = 0, max = 1000) => faker.number.int({ min, max }),
  uuid: () => faker.string.uuid(),
  email: () => faker.internet.email().toLowerCase(),
  pastDate: () => faker.date.past(),
  futureDate: () => faker.date.future(),
  pick: <T>(items: T[]) => faker.helpers.arrayElement(items),
};
