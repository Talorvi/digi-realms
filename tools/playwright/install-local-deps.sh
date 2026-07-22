#!/usr/bin/env bash
set -euo pipefail

APT_ROOT="${PLAYWRIGHT_LOCAL_APT_ROOT:-$HOME/.cache/playwright-local-apt}"
DEPS_ROOT="${PLAYWRIGHT_LOCAL_DEPS_ROOT:-$HOME/.cache/playwright-local-deps}"
DEB_DIR="$DEPS_ROOT/debs"
ROOT_DIR="$DEPS_ROOT/root"

mkdir -p "$APT_ROOT/lists/partial" "$APT_ROOT/cache/archives/partial"
mkdir -p "$DEB_DIR" "$ROOT_DIR"

apt-get \
  -o Debug::NoLocking=1 \
  -o Dir::State::lists="$APT_ROOT/lists" \
  -o Dir::Cache="$APT_ROOT/cache" \
  update

packages=(
  libnss3
  libatk1.0-0
  libatk-bridge2.0-0
  libxcomposite1
  libxdamage1
  libxfixes3
  libxrandr2
  libgbm1
  libxkbcommon0
  libasound2
  libatspi2.0-0
  libwayland-server0
  libxcb-randr0
  libxi6
)

cd "$DEB_DIR"
apt-get \
  -o Debug::NoLocking=1 \
  -o Dir::State::lists="$APT_ROOT/lists" \
  -o Dir::Cache="$APT_ROOT/cache" \
  download "${packages[@]}"

for package in *.deb; do
  dpkg-deb -x "$package" "$ROOT_DIR"
done

printf 'Playwright local libraries installed in %s\n' "$ROOT_DIR/usr/lib/x86_64-linux-gnu"
