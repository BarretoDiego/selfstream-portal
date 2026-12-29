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
APPS="lobby revela-photos matine vitrola lume-books dita bau-drive nota-bene folio almanaque engine-room enxame sarau muro esteira altspace homelab-controller obtura"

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

if [ "$APP" = "obtura" ]; then
  OS="$(uname -s)"
  ARCH="$(uname -m)"
  case "$OS:$ARCH" in
    Darwin:arm64) PKG="obtura-macos-arm64.tar.gz" ;;
    Linux:x86_64|Linux:amd64) PKG="obtura-linux-amd64.tar.gz" ;;
    *) fail "Obtura Companion tem pacotes para macOS arm64 e Linux x86_64. No Android, baixe o APK na release." ;;
  esac
  DEST="${SELFSTREAM_LIB_DIR:-$HOME/.local/share/obtura}"
  mkdir -p "$DEST"
  say "Baixando Obtura Companion (${PKG})..."
  curl -fL --proto '=https' --tlsv1.2 -# "https://github.com/BarretoDiego/obtura/releases/latest/download/${PKG}" | tar -xz -C "$DEST"
  say "Companion instalado em $DEST/obtura-companion."
  say "Inicie com: $DEST/obtura-companion/run.sh"
  say "APK Android: https://github.com/BarretoDiego/obtura/releases/latest/download/obtura-android-arm64.apk"
  exit 0
fi

# AltSpace has its own dedicated signed DMG installer
if [ "$APP" = "altspace" ]; then
  exec bash <(curl -fsSL https://altspace.diegobarreto.dev/install.sh)
fi

if [ "$APP" = "homelab-controller" ]; then
  if [ "$(uname -s)" = "Darwin" ]; then
    DMG_URL="https://github.com/BarretoDiego/homelab-controller/releases/latest/download/homelab-controller-macos.dmg"
    TMP="$(mktemp -d "${TMPDIR:-/tmp}/homelab-install.XXXXXX")"
    VOLUME=""
    cleanup() {
      if [ -n "$VOLUME" ] && [ -d "$VOLUME" ]; then hdiutil detach -quiet "$VOLUME" >/dev/null 2>&1 || true; fi
      rm -rf "$TMP"
    }
    trap cleanup EXIT INT TERM
    say "Downloading Home Lab (macOS universal DMG)..."
    curl -fL --proto '=https' --tlsv1.2 -# "$DMG_URL" -o "$TMP/Home-Lab.dmg"
    hdiutil attach -nobrowse -readonly -plist "$TMP/Home-Lab.dmg" > "$TMP/attach.plist" 2>/dev/null || fail "could not mount DMG"
    VOLUME=$(/usr/libexec/PlistBuddy -c 'Print :system-entities:0:mount-point' "$TMP/attach.plist" 2>/dev/null || true)
    [ -n "$VOLUME" ] && [ -d "$VOLUME/Home Lab.app" ] || fail "Home Lab.app not found in DMG"
    rm -rf "/Applications/Home Lab.app"
    /usr/bin/ditto "$VOLUME/Home Lab.app" "/Applications/Home Lab.app"
    /usr/bin/xattr -dr com.apple.quarantine "/Applications/Home Lab.app" 2>/dev/null || true
    say "Installed /Applications/Home Lab.app (Gatekeeper quarantine cleared)."
    /usr/bin/open -a "/Applications/Home Lab.app"
    exit 0
  else
    say "On Debian/Ubuntu Linux, install the host package from GitHub Releases:"
    say "  curl -fLO https://github.com/BarretoDiego/homelab-controller/releases/latest/download/homelab-host_1.4_all.deb"
    say "  sudo apt install ./homelab-host_1.4_all.deb && homelab-host setup"
    exit 0
  fi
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
