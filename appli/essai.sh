#!/bin/bash
# Lance l'appli dans un téléphone Android virtuel et garde des captures dans essai/
set -x
APK=$(realpath "$1"); mkdir -p essai; S=$(realpath essai)
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules
sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
export PATH=$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p "$ANDROID_AVD_HOME"
IMG="system-images;android-35;google_apis;x86_64"
(yes || true) | sdkmanager --install platform-tools emulator "$IMG" > /dev/null
echo no | avdmanager create avd -n essai -k "$IMG" -d pixel_6 --force
emulator -avd essai -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 4096 > "$S/emulateur.txt" 2>&1 &
timeout 300 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
adb shell settings put secure immersive_mode_confirmations confirmed
# Petit écran : ce téléphone virtuel dessine la 3D sans carte graphique
adb shell wm size 432x960; adb shell wm density 168; sleep 5
adb install -r "$APK" || exit 1
adb logcat -c
photo(){ adb exec-out screencap -p > "$S/$1.png"; }
adb shell am start -W -n fr.paletbreton.jeu/.MainActivity; sleep 60; photo 1-menu
# Places des boutons pour cet écran de 432 x 960 : Entraînement, Compris, puis Jouer (carrière)
adb shell input tap 369 825; sleep 45; photo 2-entrainement
adb shell input tap 216 546; sleep 15; photo 3-en-jeu
adb shell input swipe 290 760 290 470 160; sleep 12; photo 4-apres-lancer
adb shell input keyevent BACK; sleep 12; photo 5-retour-pause
adb shell input keyevent HOME; sleep 5; adb shell am start -W -n fr.paletbreton.jeu/.MainActivity; sleep 20; photo 6-revenu
adb shell input tap 216 744; sleep 20; photo 7-retour-au-stade
adb shell input tap 216 825; sleep 50; photo 8-carriere
adb shell pidof fr.paletbreton.jeu > "$S/toujours-ouvert.txt"
adb logcat -d | grep -E "Capacitor|chromium|AndroidRuntime|FATAL" | tail -200 > "$S/journal.txt"
grep -c "FATAL EXCEPTION" "$S/journal.txt" > "$S/plantages.txt"
adb emu kill || true
exit 0
