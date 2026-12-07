/**
 * One command: build the image, clear old results, run the tests in a container, show the report.
 *
 *   npm run container                      # all tests, all browsers
 *   npm run container -- --smoke           # smoke tests only
 *   npm run container -- test:api          # any script from package.json
 *   npm run container -- test:api --grep "@smoke"
 *
 * On your machine the Allure report opens when the run ends (Ctrl+C to close it).
 * In a pipeline (CI or TF_BUILD set) nothing opens: publish these folders as artifacts:
 *   allure-report  allure-results  playwright-report  test-results  logs
 *
 * Optional: CONTAINER_ENGINE=docker|podman, NO_OPEN=true
 */
import { spawnSync } from 'node:child_process';
import console from 'node:console';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const image = 'pw-tests';
const mounted = ['allure-results', 'playwright-report', 'test-results', 'logs'];
const inPipeline = Boolean(process.env.CI || process.env.TF_BUILD);

const run = (command, args, options = {}) => spawnSync(command, args, { cwd: root, stdio: 'inherit', ...options });
const succeeds = (command, args) => run(command, args, { stdio: 'ignore' }).status === 0;
const fail = (message) => {
  console.error(`\n${message}`);
  process.exit(1);
};
const step = (message) => console.log(`\n=== ${message} ===`);

function findEngine() {
  const wanted = process.env.CONTAINER_ENGINE;
  const engine = (wanted ? [wanted] : ['podman', 'docker']).find((name) => succeeds(name, ['--version']));
  if (!engine) fail('Neither podman nor docker was found.');
  if (succeeds(engine, ['info'])) return engine;
  if (engine === 'podman') run('podman', ['machine', 'start']);
  if (!succeeds(engine, ['info'])) fail(`${engine} is installed but not running. Start it and try again.`);
  return engine;
}

/** Host settings to hand to the container. Only names go on the command line, never values. */
function envArgs() {
  const apps = fs.readdirSync(path.join(root, 'apps')).map((app) => app.toUpperCase());
  const prefixes = ['TEST_', 'USER_', 'SECOND_', 'API_', 'DB_', 'PERF_', 'LOG_', 'PAGE_LOAD_', 'ACTION_'];
  prefixes.push(...apps.map((app) => `${app}_`));
  const names = Object.keys(process.env).filter(
    (name) => ['DATA_SEED', 'VISUAL', 'RANDOM_ACCOUNTS'].includes(name) || prefixes.some((p) => name.startsWith(p)),
  );
  return names.flatMap((name) => ['-e', name]);
}

/** With TEST_APP set, results are written one folder down (see playwright.config.ts). */
function resultFolder(folder, marker) {
  const base = path.join(root, folder);
  if (!fs.existsSync(base) || marker(base)) return base;
  const nested = fs.readdirSync(base).map((name) => path.join(base, name));
  return nested.find((dir) => fs.statSync(dir).isDirectory() && marker(dir)) ?? base;
}

const args = process.argv.slice(2);
const smoke = args.includes('--smoke');
const rest = args.filter((arg) => arg !== '--smoke');
// A first argument that is not an option names the script; options go to Playwright.
const named = rest[0] && !rest[0].startsWith('-') ? rest.shift() : undefined;
if (smoke && named) fail('Use either --smoke or a script name, not both.');
const script = named ?? (smoke ? 'test:smoke' : 'test:all');
const extra = rest;
const engine = findEngine();

step(`Building the image with ${engine} (quick when nothing changed)`);
if (run(engine, ['build', '-t', image, '.']).status !== 0) fail('Image build failed. Old results were kept.');

step('Clearing previous results');
for (const folder of [...mounted, 'allure-report']) {
  fs.rmSync(path.join(root, folder), { recursive: true, force: true });
}
for (const folder of mounted) fs.mkdirSync(path.join(root, folder));

step(`Running "npm run ${script}" in the container`);
const volumes = mounted.flatMap((folder) => ['-v', `${path.join(root, folder)}:/app/${folder}`]);
// .env is mounted, not baked into the image, so it is read exactly as in a local run.
const envFile = path.join(root, '.env');
if (fs.existsSync(envFile)) volumes.push('-v', `${envFile}:/app/.env:ro`);
const command = ['npm', 'run', script, ...(extra.length ? ['--', ...extra] : [])];
const tests = run(engine, ['run', '--rm', '--ipc=host', ...volumes, ...envArgs(), image, ...command]);

step('Creating the Allure report');
const results = resultFolder('allure-results', (dir) => fs.readdirSync(dir).some((name) => name.endsWith('.json')));
const allure = path.join(root, 'node_modules', 'allure', 'cli.js');
if (!fs.existsSync(allure)) {
  console.warn('Allure is not installed here (run npm ci). Skipping the chart report.');
} else if (run(process.execPath, [allure, 'generate', results, '-o', 'allure-report']).status === 0) {
  if (!inPipeline && !process.env.NO_OPEN) {
    step('Opening the report (press Ctrl+C when done)');
    run(process.execPath, [allure, 'open', 'allure-report']);
  } else {
    console.log('Report saved in allure-report/');
  }
}

// The exit code is the test result, so a pipeline fails when tests fail.
process.exit(tests.status ?? 1);
