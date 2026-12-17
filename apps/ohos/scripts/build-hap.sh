#!/usr/bin/env bash
# Build the Lingda Dock HAP with the DevEco Studio toolchain.
# Override DEVECO_HOME if DevEco Studio lives elsewhere.
set -euo pipefail

DEVECO_HOME="${DEVECO_HOME:-/Applications/DevEco-Studio.app/Contents}"
SDK_HOME="$DEVECO_HOME/sdk"
HVIGOR="$DEVECO_HOME/tools/hvigor/bin/hvigorw"

cd "$(dirname "$0")/.."

export DEVECO_SDK_HOME="$SDK_HOME"
export PATH="$DEVECO_HOME/tools/node/bin:$PATH"

echo "==> node $(node -v) / hvigor $(grep -o '"version": "[^"]*"' "$DEVECO_HOME/tools/hvigor/hvigor/package.json" | head -1 | cut -d'"' -f4)"
"$HVIGOR" --mode module -p product=default -p module=entry@default assembleHap --no-daemon

HAP="entry/build/default/outputs/default/entry-default-unsigned.hap"
if [ -f "$HAP" ]; then
  echo "==> $HAP"
  ls -lh "$HAP"
  shasum -a 256 "$HAP"
else
  echo "!! no hap produced" >&2
  exit 1
fi
