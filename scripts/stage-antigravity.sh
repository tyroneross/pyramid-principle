#!/bin/sh
# Build the same distribution that passes strict validation for Agent Astronomer.
set -eu
cd "$(dirname "$0")/.."
target=plugins/antigravity
mkdir -p plugins
if [ -e "$target" ] || [ -L "$target" ]; then
  if [ -L "$target" ] || [ ! -f "$target/.pyramid-stage" ]; then
    echo "Refusing to replace unmanaged $target" >&2
    exit 1
  fi
fi
stage=$(mktemp -d plugins/.pyramid-stage.XXXXXX)
trap 'rm -rf "$stage"' EXIT
archive=$(npm pack --ignore-scripts --silent --pack-destination "$stage")
tar -xzf "$stage/$archive" -C "$stage"
agy plugin validate "$stage/package" --strict
touch "$stage/package/.pyramid-stage"
if [ -d "$target" ]; then mv "$target" "$stage/old"; fi
if ! mv "$stage/package" "$target"; then
  if [ -d "$stage/old" ]; then mv "$stage/old" "$target"; fi
  exit 1
fi
echo "Agent Astronomer source ready at $target"
