#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# SelfStream Hub universal installer for macOS & Linux.
#
# Usage:
#   curl -fsSL https://selfsuite.diegobarreto.dev/install.sh | bash -s -- <app>
#
# Examples:
#   curl -fsSL https://selfsuite.diegobarreto.dev/install.sh | bash -s -- lobby
#   curl -fsSL https://selfsuite.diegobarreto.dev/install.sh | bash -s -- altspace
#   curl -fsSL https://selfsuite.diegobarreto.dev/install.sh | bash -s -- revela-photos
set -euo pipefail

APP="${1:-}"
APPS="lobby revela-photos matine vitrola lume-books dita bau-drive nota-bene folio almanaque engine-room enxame sarau muro esteira altspace"

say()  { printf '%s\n' "$*"; }
fail() { printf 'error: %s\n' "$*" >&2; exit 1; }

if [ -z "$APP" ]; then
  say "SelfStream Hub Installer — https://selfsuite.diegobarreto.dev"
  say ""
  say "Usage:"
  say "  curl -fsSL https://selfsuite.diegobarreto.dev/install.sh | bash -s -- <app>"
  say ""
  say "Available apps:"
  say "  $APPS"
  exit 0
fi

case " $APPS " in
  *" $APP "*) ;;
  *) fail "unknown app '$APP'. Available: $APPS" ;;
esac

# AltSpace has its own dedicated signed DMG installer
if [ "$APP" = "altspace" ]; then
  exec bash <(curl -fsSL https://altspace.diegobarreto.dev/install.sh)
fi

OS="$(uname -s)"
ARCH="$(uname -m)"
case "$ARCH" in
  arm64|aarch64) ARCH="arm64" ;;
  x86_64|amd64)  ARCH="amd64" ;;
  *) fail "unsupported architecture: $ARCH" ;;
esac

REPO="BarretoDiego/${APP}"
BASE="https://github.com/${REPO}/releases/latest/download"
TMP="$(mktemp -d "${TMPDIR:-/tmp}/selfstream-install.XXXXXX")"
VOLUME=""
cleanup() {
  if [ -n "$VOLUME" ] && [ -d "$VOLUME" ]; then hdiutil detach -quiet "$VOLUME" >/dev/null 2>&1 || true; fi
  rm -rf "$TMP"
}
trap cleanup EXIT INT TERM

if [ "$OS" = "Darwin" ]; then
  DMG_URL="${BASE}/${APP}-macos.dmg"
  TAR_URL="${BASE}/${APP}-macos-${ARCH}.tar.gz"
  INSTALL_DIR="/Applications/SelfStream Hub"

  if curl -fsIL --proto '=https' --tlsv1.2 "$DMG_URL" >/dev/null 2>&1; then
    say "Downloading ${APP} (macOS DMG)..."
    curl -fL --proto '=https' --tlsv1.2 -# "$DMG_URL" -o "$TMP/${APP}.dmg"
    hdiutil attach -nobrowse -readonly -plist "$TMP/${APP}.dmg" > "$TMP/attach.plist" 2>/dev/null \
      || fail "could not mount DMG"
    VOLUME=$(/usr/libexec/PlistBuddy -c 'Print :system-entities:0:mount-point' "$TMP/attach.plist" 2>/dev/null || true)
    APP_BUNDLE="$(find "$VOLUME" -maxdepth 1 -name '*.app' -print -quit)"
    [ -n "$APP_BUNDLE" ] || fail "no .app bundle found inside DMG"
    mkdir -p "$INSTALL_DIR"
    DEST="$INSTALL_DIR/$(basename "$APP_BUNDLE")"
    rm -rf "$DEST"
    /usr/bin/ditto "$APP_BUNDLE" "$DEST"
    /usr/bin/xattr -dr com.apple.quarantine "$DEST" 2>/dev/null || true
    say "Installed $(basename "$APP_BUNDLE") to $DEST (Gatekeeper quarantine cleared)."
  fi

  say "Installing CLI/server binary (${APP}-macos-${ARCH}.tar.gz)..."
  curl -fL --proto '=https' --tlsv1.2 -# "$TAR_URL" -o "$TMP/${APP}.tar.gz" \
    || fail "no published binary release yet at https://github.com/${REPO}/releases"
  BIN_DIR="${SELFSTREAM_BIN_DIR:-$HOME/.local/bin}"
  mkdir -p "$BIN_DIR"
  tar -xzf "$TMP/${APP}.tar.gz" -C "$BIN_DIR"
  say "Binary installed in $BIN_DIR. Make sure $BIN_DIR is in your PATH."
elif [ "$OS" = "Linux" ]; then
  TAR_URL="${BASE}/${APP}-linux-${ARCH}.tar.gz"
  say "Downloading ${APP} for Linux (${ARCH})..."
  curl -fL --proto '=https' --tlsv1.2 -# "$TAR_URL" -o "$TMP/${APP}.tar.gz" \
    || fail "no published binary release yet at https://github.com/${REPO}/releases"
  BIN_DIR="${SELFSTREAM_BIN_DIR:-$HOME/.local/bin}"
  mkdir -p "$BIN_DIR"
  tar -xzf "$TMP/${APP}.tar.gz" -C "$BIN_DIR"
  say "Installed ${APP} to $BIN_DIR."
else
  fail "unsupported OS: $OS (on Windows, use install.ps1)"
fi

say ""
say "Next step: expose over Tailscale and pair with Lobby:"
say "  https://selfsuite.diegobarreto.dev/apps/${APP}#rede"
