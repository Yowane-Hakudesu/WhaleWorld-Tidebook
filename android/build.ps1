param(
 [string]$sdk=$env:ANDROID_HOME,
 [string]$jdk=$env:JAVA_HOME,
 [string]$keystore,
 [string]$aliasName
)
if (!$sdk -or !$jdk) {throw 'Set ANDROID_HOME and JAVA_HOME or pass -sdk and -jdk.'}
$ErrorActionPreference='Stop'
Set-Location "$PSScriptRoot\.."
$env:JAVA_HOME=$jdk
$env:PATH="$jdk\bin;$env:PATH"
$bt="$sdk\build-tools\35.0.0"
$api="$sdk\platforms\android-35\android.jar"
function Test-WorldBuildExit {if($LASTEXITCODE -ne 0){throw "Build failed: $LASTEXITCODE"}}
New-Item -ItemType Directory -Path build\classes,build\dex,build\gen,release -Force | Out-Null
Copy-Item "$bt\aapt.exe","$bt\zipalign.exe","$bt\libwinpthread-1.dll" build -Force
& ".\build\aapt.exe" package -f -m -J build\gen -M android\AndroidManifest.xml -S android\res -I $api -A game -F build\raw.apk
Test-WorldBuildExit
& "$jdk\bin\javac.exe" --release 8 -encoding UTF-8 -classpath $api -d build\classes android\Main.java android\Tremor.java android\Tide.java android\SeaAI.java android/Chronicle.java build\gen\world\whale\mingyue\R.java
Test-WorldBuildExit
& "$jdk\bin\jar.exe" cf build\game.jar -C build\classes .
Test-WorldBuildExit
& "$bt\d8.bat" --lib $api --min-api 29 --output build\dex build\game.jar
Test-WorldBuildExit
& "$jdk\bin\jar.exe" uf build\raw.apk -C build\dex classes.dex
Test-WorldBuildExit
& ".\build\zipalign.exe" -f 4 build\raw.apk build\aligned.apk
Test-WorldBuildExit
# By default produce an unsigned, aligned APK. Use a personal keystore for local installation.
if ($keystore) {
 if (!$aliasName) {throw 'Supply -aliasName with -keystore.'}
 $target='release/WhaleWorld-personal.apk'
 & "$bt\apksigner.bat" sign --ks $keystore --ks-key-alias $aliasName --v4-signing-enabled false --out $target build/aligned.apk
 Test-WorldBuildExit
 & "$bt\apksigner.bat" verify $target
 Test-WorldBuildExit
} else {
 $target='release/WhaleWorld-unsigned.apk'
 Copy-Item -LiteralPath build/aligned.apk -Destination $target -Force
}
Get-FileHash -LiteralPath $target -Algorithm SHA256
