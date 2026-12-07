import { test as setup } from '@playwright/test';
import { runAuthSetup } from '@auth/authSetup';
import { conduitAuth } from '@conduit/conduit.auth';
import { conduitEnv } from '@conduit/conduit.config';
import { ConduitDataFactory } from '@conduit/test-data/conduit.dataFactory';

/** RANDOM_ACCOUNTS=true: roles without an account in .env get a new random one on every run. */
const randomAccount = conduitEnv.get('RANDOM_ACCOUNTS') === 'true' ? () => ConduitDataFactory.user() : undefined;

/** Runs before Conduit's projects only: logs each role in once. */
setup('log in Conduit accounts', async () => {
  await runAuthSetup(conduitAuth, conduitEnv, { randomAccount });
});
