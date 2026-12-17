#!/bin/sh
set -eu

REPO="${SITEHUB_REPO:-mudssky/sitehub}"
INSTALL_DIR="${SITEHUB_INSTALL_DIR:-$HOME/.local/bin}"
VERSION="${SITEHUB_VERSION:-}"

need_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    printf 'sitehub install error: required command not found: %s\n' "$1" >&2
    exit 1
  fi
}

need_cmd curl
need_cmd tar
need_cmd uname

OS="$(uname -s | tr '[:upper:]' '[:lower:]')"
case "$OS" in
  linux | darwin) ;;
  *)
    printf 'sitehub install error: unsupported OS: %s\n' "$OS" >&2
    exit 1
    ;;
esac

ARCH="$(uname -m)"
case "$ARCH" in
  x86_64 | amd64) ARCH="amd64" ;;
  arm64 | aarch64) ARCH="arm64" ;;
  *)
    printf 'sitehub install error: unsupported architecture: %s\n' "$ARCH" >&2
    exit 1
    ;;
esac

if [ -z "$VERSION" ]; then
  VERSION="$(curl -fsSL "https://api.github.com/repos/${REPO}/releases/latest" \
    | sed -n 's/.*"tag_name":[[:space:]]*"\([^"]*\)".*/\1/p' | head -n 1)"
  if [ -z "$VERSION" ]; then
    printf 'sitehub install error: unable to resolve latest release tag from %s\n' "$REPO" >&2
    exit 1
  fi
fi

SEMVER="${VERSION#v}"
ARCHIVE="sitehub_${SEMVER}_${OS}_${ARCH}.tar.gz"
BASE_URL="https://github.com/${REPO}/releases/download/${VERSION}"

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

printf 'Downloading %s (%s)...\n' "$ARCHIVE" "$VERSION"
curl -fsSL -o "${TMP_DIR}/${ARCHIVE}" "${BASE_URL}/${ARCHIVE}"
curl -fsSL -o "${TMP_DIR}/SHA256SUMS" "${BASE_URL}/SHA256SUMS"

EXPECTED="$(awk -v file="$ARCHIVE" '$2 == file { print $1 }' "${TMP_DIR}/SHA256SUMS")"
if [ -z "$EXPECTED" ]; then
  printf 'sitehub install error: %s not found in SHA256SUMS\n' "$ARCHIVE" >&2
  exit 1
fi

if command -v sha256sum >/dev/null 2>&1; then
  ACTUAL="$(sha256sum "${TMP_DIR}/${ARCHIVE}" | awk '{ print $1 }')"
elif command -v shasum >/dev/null 2>&1; then
  ACTUAL="$(shasum -a 256 "${TMP_DIR}/${ARCHIVE}" | awk '{ print $1 }')"
else
  printf 'sitehub install error: sha256sum or shasum is required to verify download\n' >&2
  exit 1
fi

if [ "$ACTUAL" != "$EXPECTED" ]; then
  printf 'sitehub install error: checksum mismatch for %s\n' "$ARCHIVE" >&2
  exit 1
fi

tar -xzf "${TMP_DIR}/${ARCHIVE}" -C "$TMP_DIR"
mkdir -p "$INSTALL_DIR"
install -m 0755 "${TMP_DIR}/sitehub" "${INSTALL_DIR}/sitehub"

printf 'Installed sitehub %s to %s/sitehub\n' "$VERSION" "$INSTALL_DIR"
"${INSTALL_DIR}/sitehub" version
