#!/bin/sh
# Construit neige.js : la scène de l'appli Android « Neige d'accueil » compilée en JavaScript (Kotlin/JS).
# Les fichiers de la scène sont pris tels quels dans ../neige-d-accueil, avec trois petites retouches pour le web.
# Il faut Java 17+ et Gradle 8 (Gradle télécharge Kotlin depuis Maven Central).
set -e
ICI="$(cd "$(dirname "$0")" && pwd)"
APP="$ICI/../neige-d-accueil/NeigeAndroid/app/src/main/java/fr/neigedebureau/android"
OUT="$ICI/kotlin/build/app-src"
rm -rf "$OUT"; mkdir -p "$OUT"
for f in Scene.kt Art.kt Backdrop.kt Config.kt Gfx.kt Calib.kt; do cp "$APP/$f" "$OUT/"; done

retouche() { # fichier, motif à trouver, remplacement
  grep -qF "$2" "$OUT/$1" || { echo "retouche introuvable dans $1 : $2" >&2; exit 1; }
  python3 - "$OUT/$1" "$2" "$3" <<'PY'
import sys; p, a, b = sys.argv[1:]; s = open(p, encoding="utf-8").read(); open(p, "w", encoding="utf-8").write(s.replace(a, b))
PY
}
# 1. sur un grand écran, les lutins ne grandissent pas sans limite (uMax est réglé par la page)
retouche Scene.kt 'var u = 1f; private var s = 1f' 'var u = 1f; private var s = 1f; var uMax = 1e9f'
retouche Scene.kt 'u = w / 360f; s = u * 0.85f' 'u = min(w / 360f, uMax); s = u * 0.85f'
# 2. nombre de flocons selon la surface (en unités de téléphone), pas seulement selon le rapport hauteur/largeur
retouche Scene.kt '(H.toFloat() / W) / 2.1f' '((W / u) * (H / u) / 272160f)'
# 3. java.util.Random de la JVM, remplacé par le nôtre (kotlin/src/shims)
retouche Scene.kt 'import java.util.Random' 'import java.util.Random
import java.util.shuffled'
# 4. String.format n'existe pas en JavaScript (sortie de débogage seulement)
retouche Scene.kt '${"%.2f".format(e.lie)}' '${e.lie}'

(cd "$ICI/kotlin" && gradle -q --console=plain --max-workers=1 jsProductionExecutableCompileSync)
JS="$ICI/kotlin/build/compileSync/js/main/productionExecutable/kotlin/neige.js"
# compacté avec terser quand npx est là (sinon le fichier tel quel, qui marche aussi)
if command -v npx >/dev/null 2>&1; then npx -y terser@5.31.0 "$JS" -c -m -o "$ICI/neige.js"; else cp "$JS" "$ICI/neige.js"; fi
echo "OK -> neige.js ($(wc -c < "$ICI/neige.js") octets)"
