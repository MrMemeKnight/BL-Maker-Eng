#!/usr/bin/env bash
set -euo pipefail
# Run from the repository root. Build products and the local key stay outside it.
sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}
: "${sdk:?Set ANDROID_HOME to the Android SDK}"
jar="$sdk/platforms/android-34/android.jar"
bt="$sdk/build-tools/34.0.0"
export PATH="$bt:$PATH"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work"/{classes,dex,assets,res/drawable-nodpi}
cp icon.png "$work/res/drawable-nodpi/icon.png"
cp 1x1.gif apache.txt api.js app.js audio.js blockly.js catalog.js csharp.wasm delete-icon.svg dropdown-arrow.svg fflate.txt flate.js foldout-icon.svg generate.js grammar.txt handclosed.cur handdelete.cur handopen.cur icons.js idpicker.js importer.js index.html logic.js logo.png lucide.txt paint.js puzzle.js soundids.js sprites.svg studio.css studio.js style.css tree-license.txt tree-sitter.js tree-sitter.wasm vanilla.js work.js zh.js sky.png "$work/assets/"
if [[ -f ExampleMod.bl ]]; then cp ExampleMod.bl "$work/assets/"; else python3 make-example.py "$work/assets/ExampleMod.bl"; fi
javac -encoding UTF-8 -source 8 -target 8 -classpath "$jar" -d "$work/classes" Main.java
d8 --min-api 26 --lib "$jar" --output "$work/dex" "$work"/classes/studio/blmaker/app/*.class
aapt package -f -I "$jar" -M AndroidManifest.xml -S "$work/res" -A "$work/assets" -0 bl -F "$work/raw.apk"
python3 -c 'import zipfile,sys;z=zipfile.ZipFile(sys.argv[1],"a");z.write(sys.argv[2],"classes.dex");z.close()' "$work/raw.apk" "$work/dex/classes.dex"
zipalign -f 4 "$work/raw.apk" "$work/aligned.apk"
# Ephemeral test key only. Do not use for distribution.
export TEMP_APK_PASS=$(python3 -c 'import secrets;print(secrets.token_hex(20))')
keytool -genkeypair -keystore "$work/test.jks" -alias local -storepass:env TEMP_APK_PASS -keypass:env TEMP_APK_PASS -dname 'CN=BL Maker test' -validity 365 -keyalg RSA -keysize 2048
mkdir -p build
apksigner sign --ks "$work/test.jks" --ks-pass env:TEMP_APK_PASS --out build/BL-Maker-test.apk "$work/aligned.apk"
apksigner verify --verbose build/BL-Maker-test.apk
