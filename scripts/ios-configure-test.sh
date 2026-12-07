#!/usr/bin/env bash
# A DRY RUN of scripts/ios-configure.sh (the step that finishes the iOS project on Codemagic) — anywhere, in a second,
# with stand-ins for the Mac-only tools (PlistBuddy, plutil, sips, ruby + the xcodeproj gem). It exists because a
# build died in that step on 2026-12-03: a comment with apostrophes inside the script's single-quoted `ruby -e '…'`
# block cut the ruby program short and ran the rest as shell commands — `bash -n` can't see that.
# Run by scripts/guard.js (so: before every push, and as the Smoke workflow's first step).
#   bash scripts/ios-configure-test.sh
# Checks: the privacy manifest passes Apple's tracking rules (scripts/ios-privacy.py check) · the script runs to
# "ios-configure done" · ruby receives exactly ONE program (-e + the script) that ends in project.save · the
# manifest is copied into the app unchanged.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
for tool in node perl python3; do command -v "$tool" >/dev/null || { echo "ios-configure-test: skipped (no $tool here)"; exit 0; }; done
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
fail() { echo "ios-configure-test: ✗ $*" >&2; exit 1; }

python3 "$ROOT/scripts/ios-privacy.py" check >/dev/null || fail "ios-config/PrivacyInfo.xcprivacy breaks Apple's tracking rules: run  python3 scripts/ios-privacy.py check"

# Capacitor must be 8.5 or newer: older project templates have no scene life cycle, and such an app, built with the newest
# Xcode, crashes at launch on the newest iOS (Apple rejected 2.1.0 for it on 2026-12-07)
node -e '
  const L = require(process.argv[1]).packages, bad = [];
  for (const k of ["@capacitor/cli", "@capacitor/ios", "@capacitor/core"]) { const v = (L["node_modules/" + k] || {}).version || "0.0.0", [a, b] = v.split(".").map(Number); if (a < 8 || (a === 8 && b < 5)) bad.push(k + " " + v); }
  if (bad.length) { console.error(bad.join(", ")); process.exit(1); }
' "$ROOT/package-lock.json" || fail "package-lock.json pins a Capacitor older than 8.5 (above): no scene life cycle → the app crashes at launch on the newest iOS"

# a tiny stand-in checkout: only what the script reads
mkdir -p "$T/repo/scripts" "$T/repo/ios/App/App/Assets.xcassets/AppIcon.appiconset" "$T/repo/ios/App/App.xcodeproj" "$T/repo/ios/App/CapApp-SPM" "$T/bin"
cp "$ROOT/package.json" "$T/repo/"
cp -R "$ROOT/ios-config" "$T/repo/ios-config"
cp "$ROOT/scripts/ios-privacy.py" "$T/repo/scripts/"
sed "s#PB=/usr/libexec/PlistBuddy#PB=$T/bin/PlistBuddy#" "$ROOT/scripts/ios-configure.sh" > "$T/repo/scripts/ios-configure.sh"
grep -q "PB=$T/bin/PlistBuddy" "$T/repo/scripts/ios-configure.sh" || fail "ios-configure.sh no longer sets PB=/usr/libexec/PlistBuddy — update this test"
echo '<plist><key>UIApplicationSceneManifest</key><dict/></plist>' > "$T/repo/ios/App/App/Info.plist"
printf 'MARKETING_VERSION = 1.0;\nSceneDelegate.swift in Sources\n' > "$T/repo/ios/App/App.xcodeproj/project.pbxproj"
echo 'class SceneDelegate {}' > "$T/repo/ios/App/App/SceneDelegate.swift"
echo 'CapacitorCommunityAdmob CapacitorApp CapacitorHaptics CapacitorNetwork CapgoCapacitorUpdater' > "$T/repo/ios/App/CapApp-SPM/Package.swift"
printf 'x' > "$T/repo/ios/App/App/Assets.xcassets/AppIcon.appiconset/icon.png"

# the stand-ins
cat > "$T/bin/PlistBuddy" <<'EOF'
#!/usr/bin/env bash
case "$2" in "Print :CFBundleDisplayName") echo "Lulu's Road Trip";; Print*) echo "x";; esac
exit 0
EOF
printf '#!/usr/bin/env bash\nexit 0\n' > "$T/bin/plutil"
printf '#!/usr/bin/env bash\necho "  hasAlpha: no"\n' > "$T/bin/sips"
cat > "$T/bin/ruby" <<EOF
#!/usr/bin/env bash
echo "\$#" > "$T/ruby.argc"
printf '%s\n' "\${2:-}" > "$T/ruby.program"
echo "PrivacyInfo.xcprivacy in Resources" >> "$T/repo/ios/App/App.xcodeproj/project.pbxproj"
EOF
chmod +x "$T/bin/"*

out="$(cd "$T/repo" && PATH="$T/bin:$PATH" bash scripts/ios-configure.sh 2>&1)" || { echo "$out" | tail -6 >&2; fail "scripts/ios-configure.sh did not run to the end (its last lines are above)"; }
echo "$out" | grep -q "ios-configure done" || fail "scripts/ios-configure.sh never said 'ios-configure done'"
[ "$(cat "$T/ruby.argc")" = "2" ] || fail "ruby got $(cat "$T/ruby.argc") arguments instead of 2 — an apostrophe inside the single-quoted ruby -e block in scripts/ios-configure.sh?"
grep -q "project.save" "$T/ruby.program" || fail "the ruby program handed to ruby is cut short (no project.save) — an apostrophe inside the ruby -e block?"
if command -v ruby >/dev/null; then ruby -c "$T/ruby.program" >/dev/null 2>&1 || fail "the ruby program in scripts/ios-configure.sh has a syntax error"; fi
cmp -s "$T/repo/ios/App/App/PrivacyInfo.xcprivacy" "$ROOT/ios-config/PrivacyInfo.xcprivacy" || fail "the privacy manifest copied into the app differs from ios-config/PrivacyInfo.xcprivacy"
echo "ios-configure-test: ✓ the iOS finishing step runs to the end; Capacitor has the scene life cycle; the privacy manifest is valid and copied unchanged"
