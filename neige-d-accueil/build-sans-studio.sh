#!/bin/sh
# Compile l'APK sans Android Studio (Ubuntu/Debian), avec les paquets :
#   sudo apt install android-sdk-platform-23 aapt dalvik-exchange apksigner zipalign openjdk-21-jdk gradle
# Le code Kotlin est compilé par un petit projet Gradle « hôte » (dossier outils/hote), puis dexé avec dx.
set -e
ICI="$(cd "$(dirname "$0")" && pwd)"
SRC="$ICI/NeigeAndroid/app/src/main"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
OUT="$ICI/_build"; rm -rf "$OUT"; mkdir -p "$OUT/classes"

# 1. Kotlin -> .class
(cd "$ICI/outils/hote" && gradle -q compileKotlin)
cp -r "$ICI/outils/hote/build/classes/kotlin/main/fr" "$OUT/classes/"
STDLIB0=$(find ~/.gradle -name 'kotlin-stdlib-1.9.24.jar' | head -1)
# dx ne connaît pas les module-info de Java 9 : on les retire de la copie de la bibliothèque Kotlin
STDLIB="$OUT/kotlin-stdlib.jar"; cp "$STDLIB0" "$STDLIB"; chmod u+w "$STDLIB"; zip -q -d "$STDLIB" 'META-INF/versions/*' || true

# 2. .class -> classes.dex
dalvik-exchange --dex --min-sdk-version=26 --output="$OUT/classes.dex" "$OUT/classes" "$STDLIB"

# 3. ressources + manifeste (aapt v1 a besoin de l'attribut package)
sed 's|<manifest |<manifest package="fr.neigedebureau.android" android:versionCode="12" android:versionName="1.6.5" |' "$SRC/AndroidManifest.xml" > "$OUT/AndroidManifest.xml"
aapt package -f -M "$OUT/AndroidManifest.xml" -S "$SRC/res" -I "$JAR" --min-sdk-version 26 --target-sdk-version 34 -F "$OUT/app.unsigned.apk"
(cd "$OUT" && zip -q app.unsigned.apk classes.dex)

# 4. alignement + signature (clé de debug)
KS="$ICI/outils/debug.keystore"
[ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass android -keypass android -alias neige -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Neige d'accueil"
zipalign -f -p 4 "$OUT/app.unsigned.apk" "$OUT/app.aligned.apk"
apksigner sign --ks "$KS" --ks-pass pass:android --key-pass pass:android --out "$ICI/NeigeDAccueil.apk" "$OUT/app.aligned.apk"
apksigner verify "$ICI/NeigeDAccueil.apk" && echo "OK -> NeigeDAccueil.apk"
