@echo off
REM Script de démarrage pour l'application Gestion des Factures

echo ========================================
echo Gestion des Factures - Script de démarrage
echo ========================================
echo.

REM Vérifier si Node.js est installé
node --version >nul 2>&1
if errorlevel 1 (
    echo ERREUR: Node.js n'est pas installé ou n'est pas dans le PATH
    pause
    exit /b 1
)

echo ✓ Node.js détecté
echo.

REM Afficher les options
echo Que voulez-vous faire?
echo 1. Démarrer JSON Server (articles/catégories)
echo 2. Démarrer l'application React
echo 3. Installer les dépendances
echo 4. Démarrer les deux serveurs (deux terminaux)
echo.

set /p choice="Choisissez (1-4): "

if "%choice%"=="1" (
    echo Démarrage de JSON Server...
    npx json-server --watch db.json --port 3001
) else if "%choice%"=="2" (
    echo Démarrage de l'application React...
    npm run dev
) else if "%choice%"=="3" (
    echo Installation des dépendances...
    npm install
    echo Installation terminée!
) else if "%choice%"=="4" (
    echo Démarrage des deux serveurs...
    echo.
    echo 1. Un terminal pour JSON Server va s'ouvrir
    echo 2. L'application React va démarrer dans ce terminal
    echo.
    pause
    
    echo Ouverture de JSON Server...
    start cmd /k "npx json-server --watch db.json --port 3001"
    
    timeout /t 2 /nobreak
    
    echo Démarrage de React...
    npm run dev
) else (
    echo Option invalide
)

pause
