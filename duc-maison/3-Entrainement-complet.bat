@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js est introuvable. Installe-le depuis https://nodejs.org ^(version LTS^) puis relance. & pause & exit /b)
node maj.js --silence
for /f %%D in ('node date_lancement.js') do set LANCEMENT=%%D
if not exist resultats\prediction-etape1.json node prediction.js --etape 1
echo Entrainement COMPLET de l etape 1 : 200 generations, 3 graines d entrainement, reseau et formule (environ 30 a 60 minutes)...
for %%G in (1 2 3) do (
  node entrainer.js --etape 1 --cerveau reseau --generations 200 --lancement %LANCEMENT%_complet --graine %%G
  node entrainer.js --etape 1 --cerveau formule --generations 200 --lancement %LANCEMENT%_complet --graine %%G
)
start "" "resultats\LISEZ-MOI-RESULTATS.md"
start "" "visionneuse.html"
pause
