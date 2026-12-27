#!/bin/sh
# Makes the zip for the Chrome Web Store from ../extension: no `key` in the manifest. Usage: sh store/build.sh
set -e
here=$(cd "$(dirname "$0")" && pwd); tmp=$(mktemp -d)
cp -R "${1:-$here/../extension}/." "$tmp"
rm -f "$tmp/README.md"
cp "$here/../LICENSE" "$tmp/LICENSE.txt"
python3 - "$tmp/manifest.json" <<'P'
import json, sys
m = json.load(open(sys.argv[1])); m.pop('key', None)
json.dump(m, open(sys.argv[1], 'w'), indent=2, ensure_ascii=False)
print(m['version'])
P
v=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['version'])" "$tmp/manifest.json")
mkdir -p "${2:-$here/../dist}"; out="$(cd "${2:-$here/../dist}" && pwd)/pinar-$v-store.zip"
rm -f "$out"; (cd "$tmp" && zip -qr -X "$out" .); echo "$out"
