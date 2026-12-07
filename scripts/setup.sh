#!/usr/bin/env bash
# One-time setup after cloning. Safe to run again.
#
#   bash scripts/setup.sh                 # run tests directly on this machine
#   bash scripts/setup.sh --container     # run tests in Podman or Docker instead
#   bash scripts/setup.sh --edge          # also install Microsoft Edge
#   bash scripts/setup.sh --smoke         # finish by running the smoke tests
#
# Git, Node.js and Podman/Docker are checked, not installed.
# On Windows, run this in Git Bash.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

usage() { sed -n '2,10p' scripts/setup.sh | sed 's/^# \{0,1\}//'; }
step() { printf '\n=== %s ===\n' "$1"; }
fail() { printf '\nERROR: %s\n' "$1" >&2; exit 1; }
has() { command -v "$1" >/dev/null 2>&1; }

container=false
edge=false
smoke=false
for arg in "$@"; do
  case "$arg" in
    --container) container=true ;;
    --edge) edge=true ;;
    --smoke) smoke=true ;;
    -h | --help) usage; exit 0 ;;
    *) usage; fail "Unknown option: $arg" ;;
  esac
done

case "$(uname -s)" in
  Linux*) os=linux ;;
  Darwin*) os=mac ;;
  MINGW* | MSYS* | CYGWIN*) os=windows ;;
  *) fail "Unsupported system: $(uname -s)" ;;
esac

step "Checking requirements"
has git || fail "Git is not installed: https://git-scm.com/downloads"
has node || fail "Node.js is not installed (22.18 or newer): https://nodejs.org"
has npm || fail "npm is not installed. It comes with Node.js."
node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && b >= 18) ? 0 : 1)' ||
  fail "Node.js $(node -v) is too old. Install 22.18 or newer."
echo "Git and Node.js $(node -v) found."

# Fail early, before the slow steps, if a container run was asked for without an engine.
engine=""
if $container; then
  for name in ${CONTAINER_ENGINE:-podman docker}; do
    if has "$name"; then
      engine="$name"
      break
    fi
  done
  [ -n "$engine" ] || fail "Neither Podman nor Docker is installed."
fi

step "Installing packages"
npm ci

if $container; then
  step "Preparing $engine"
  if ! "$engine" info >/dev/null 2>&1; then
    if [ "$engine" = podman ] && [ "$os" != linux ]; then
      # Create the virtual machine only if there is none yet.
      [ -n "$(podman machine list -q)" ] || podman machine init
      podman machine start
    fi
    "$engine" info >/dev/null 2>&1 || fail "$engine is installed but not running. Start it, then run this again."
  fi
  echo "$engine is running."
else
  step "Installing browsers"
  if [ "$os" = linux ]; then
    npx playwright install --with-deps # system libraries too; may ask for your password
  else
    npx playwright install
  fi
fi

if $edge; then
  step "Installing Microsoft Edge"
  if $container; then
    echo "Skipped: the container image already includes Edge."
  else
    npx playwright install msedge # may need administrator rights
  fi
fi

step "Creating .env"
if [ -f .env ]; then
  echo ".env already exists: left unchanged."
else
  cp .env.example .env
  echo "Created .env from .env.example. Add account details there if you need them."
fi

if $smoke; then
  step "Running the smoke tests"
  if $container; then
    NO_OPEN=true CONTAINER_ENGINE="$engine" npm run container -- --smoke
  else
    npm run test:smoke
  fi
fi

step "Setup finished"
if $container; then
  echo "Run tests with: npm run container"
else
  echo "Run tests with: npm test"
  echo "View results with: npm run report"
fi
