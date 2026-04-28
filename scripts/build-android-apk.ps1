# 本地打出可安装的 APK（需 JDK 17+ 与 Android SDK）
# 用法（在 ocki-mobile 目录）:
#   $env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-17.x.x-hotspot"
#   $env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
#   .\scripts\build-android-apk.ps1
# 默认 assembleDebug -> android\app\build\outputs\apk\debug\app-debug.apk
param(
  [ValidateSet('debug', 'release')]
  [string]$Variant = 'debug'
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
if (-not (Test-Path (Join-Path $root 'package.json'))) {
  throw "Run from ocki-mobile repo (expected package.json next to scripts/)."
}

if (-not $env:JAVA_HOME) {
  throw 'JAVA_HOME is not set. Point it to JDK 17+ (e.g. Microsoft OpenJDK).'
}
if (-not $env:ANDROID_HOME) {
  $repoSdk = Join-Path $root '.android-sdk'
  $localProps = Join-Path $root 'android\local.properties'
  if (Test-Path $repoSdk) {
    $env:ANDROID_HOME = $repoSdk
    Write-Host ">> ANDROID_HOME not set, using repo SDK: $repoSdk"
  } elseif (Test-Path $localProps) {
    $sdkLine = Get-Content $localProps | Where-Object { $_ -like 'sdk.dir=*' } | Select-Object -First 1
    if ($sdkLine) {
      $env:ANDROID_HOME = ($sdkLine -replace '^sdk\.dir=', '').Replace('/', '\\')
      Write-Host ">> ANDROID_HOME not set, using local.properties SDK: $env:ANDROID_HOME"
    }
  }
}
if (-not $env:ANDROID_HOME) {
  throw 'ANDROID_HOME is not set. Install Android Studio SDK or command-line tools and set ANDROID_HOME to the Sdk folder.'
}
if (-not $env:GRADLE_USER_HOME -and (Test-Path 'F:\.gradle')) {
  $env:GRADLE_USER_HOME = 'F:\.gradle'
  Write-Host ">> GRADLE_USER_HOME defaulted to $env:GRADLE_USER_HOME"
}

Set-Location $root
if (-not $env:NODE_ENV) {
  $env:NODE_ENV = if ($Variant -eq 'release') { 'production' } else { 'development' }
}
Write-Host ">> NODE_ENV=$env:NODE_ENV"
Write-Host '>> npm install --include=dev (keep build/test deps intact)...'
npm install --include=dev

Write-Host '>> expo prebuild android...'
npx expo prebuild --platform android

$buildGradle = Join-Path $root 'android\app\build.gradle'
if (Test-Path $buildGradle) {
  $gradleText = Get-Content $buildGradle -Raw
  if ($gradleText -notmatch 'debuggableVariants\s*=\s*\[\]') {
    $gradleText = $gradleText -replace '(?ms)(//\s+If you add flavors like lite, prod, etc\. you''ll have to list your debuggableVariants\.\r?\n)\s*// debuggableVariants = \["liteDebug", "prodDebug"\]', "$1    //   OCKI needs a standalone-installable debug APK, so do not skip JS bundling for debug.`r`n    debuggableVariants = []"
    Set-Content -Path $buildGradle -Value $gradleText -Encoding utf8
    Write-Host '>> Patched android/app/build.gradle for standalone debug JS bundle'
  }
}

$sdkDir = $env:ANDROID_HOME.TrimEnd('\')

$localProps = Join-Path $root 'android\local.properties'
"sdk.dir=$($sdkDir.Replace('\', '/'))" | Set-Content -Path $localProps -Encoding utf8
Write-Host ">> Wrote $localProps"


Set-Location (Join-Path $root 'android')
if ($Variant -eq 'release') {
  Write-Host '>> gradlew assembleRelease...'
  .\gradlew.bat assembleRelease --no-daemon
  Write-Host '>> Output: app\build\outputs\apk\release\'
} else {
  Write-Host '>> gradlew assembleDebug...'
  .\gradlew.bat assembleDebug --no-daemon
  Write-Host '>> Output: app\build\outputs\apk\debug\app-debug.apk'
}
