import { faker } from '@faker-js/faker';

/**
 * Generic random-value generators. Set DATA_SEED to reproduce a failing run with
 * exactly the same data. App-specific objects (an article, a user ...) are built
 * from these in apps/<name>/test-data.
 */
const seed = process.env.DATA_SEED;
if (seed) faker.seed(Number(seed));

export { faker };

export const DataFactory = {
  string: (length = 10) => faker.string.alphanumeric(length),
  int: (min = 0, max = 1000) => faker.number.int({ min, max }),
  uuid: () => faker.string.uuid(),
  email: () => faker.internet.email().toLowerCase(),
  words: (count = 3) => faker.lorem.words(count),
  sentence: () => faker.lorem.sentence(),
  paragraphs: (count = 2) => faker.lorem.paragraphs(count),
  pastDate: () => faker.date.past(),
  futureDate: () => faker.date.future(),
  pick: <T>(items: T[]) => faker.helpers.arrayElement(items),
};
