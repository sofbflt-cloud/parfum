#!/usr/bin/env bash
set -euo pipefail

APK="app-release.apk"
PACKAGE="com.scentlab.perfumery"
LOG="startup-logcat.txt"

test -s "$APK"
adb install -r "$APK"
adb logcat -c
adb shell am force-stop "$PACKAGE"
adb shell monkey -p "$PACKAGE" 1
sleep 25

adb logcat -d -v time > "$LOG"

PID="$(adb shell pidof "$PACKAGE" | tr -d '\r' || true)"
if [[ -z "$PID" ]]; then
  echo "SCENT LAB process exited during startup."
  grep -n -A 25 -B 10 -E "FATAL EXCEPTION|ReactNativeJS|AndroidRuntime|SIGSEGV|Fatal signal" "$LOG" || true
  exit 1
fi

if ! adb shell dumpsys activity activities | grep -F "$PACKAGE" >/dev/null; then
  echo "SCENT LAB activity was not found after launch."
  grep -n -A 25 -B 10 -E "FATAL EXCEPTION|ReactNativeJS|AndroidRuntime|SIGSEGV|Fatal signal" "$LOG" || true
  exit 1
fi

if grep -E "FATAL EXCEPTION: main|Process: ${PACKAGE}|Fatal signal" "$LOG" >/dev/null 2>&1; then
  echo "A fatal app exception was recorded during startup."
  grep -n -A 25 -B 10 -E "FATAL EXCEPTION: main|Process: ${PACKAGE}|Fatal signal" "$LOG" || true
  exit 1
fi

echo "SCENT LAB process is alive after startup (pid: $PID)."
