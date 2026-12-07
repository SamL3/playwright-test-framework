# Runs the test suite on Linux with Node and all browsers preinstalled.
# Keep the tag in step with @playwright/test in package.json (currently 1.65.2).
#
#   docker build -t pw-tests .
#   docker run --rm --env-file .env -e TEST_ENV=dev \
#     -v "$PWD/playwright-report:/app/playwright-report" \
#     -v "$PWD/test-results:/app/test-results" \
#     pw-tests                       # default here: npm test
#   ... pw-tests npm run test:smoke  # or any other script
ARG PLAYWRIGHT_VERSION=1.65.2
FROM mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble

WORKDIR /app

# Dependencies first, so this layer is cached until package files change.
# --ignore-scripts skips the husky git hook setup, which has no git here.
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# The base image has Chromium, Firefox and WebKit. Edge is added for the *-ui-edge projects.
RUN npx playwright install msedge

COPY . .

ENV CI=true

# No secrets here: pass USER_EMAIL, USER_PASSWORD, API_TOKEN, DB_* etc. at run time.
CMD ["npm", "test"]
