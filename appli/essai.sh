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
adb install -r "$APK" || exit 1
adb logcat -c
adb shell am start -W -n fr.paletbreton.jeu/.MainActivity
sleep 60; adb exec-out screencap -p > "$S/1-menu.png"
adb shell input keyevent BACK; sleep 5
adb shell dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity" > "$S/apres-retour-menu.txt"
adb shell am start -W -n fr.paletbreton.jeu/.MainActivity; sleep 45
adb shell input tap 540 1000; sleep 15; adb exec-out screencap -p > "$S/2-partie.png"
adb shell input keyevent BACK; sleep 8; adb exec-out screencap -p > "$S/3-retour.png"
adb shell pidof fr.paletbreton.jeu > "$S/toujours-ouvert.txt"
adb logcat -d | grep -E "Capacitor|chromium|AndroidRuntime|FATAL" | tail -200 > "$S/journal.txt"
grep -c "FATAL EXCEPTION" "$S/journal.txt" > "$S/plantages.txt"
adb emu kill || true
exit 0
