"""The app's privacy manifest (ios-config/PrivacyInfo.xcprivacy) against Apple's tracking rules.

    python3 scripts/ios-privacy.py check             the manifest in the repo (run by ios-configure.sh, anywhere)
    python3 scripts/ios-privacy.py prepare <.app>    the copy Xcode put in the app, before signing (a build phase)
    python3 scripts/ios-privacy.py verify <.ipa>     the copy inside the signed .ipa (a codemagic.yaml step)

Why it exists: App Store Connect rejected builds 22 and 23 with ITMS-91064 "Invalid tracking information …
PrivacyInfo.xcprivacy". The rules it enforces are Apple's (technote TN3181, "Debugging an invalid privacy
manifest"), for the two keys NSPrivacyTracking + NSPrivacyTrackingDomains:

    VALID    tracking true  + a domains array with at least one well-formed domain
    VALID    tracking false (or no key) + NO domains key
    INVALID  tracking true  + an empty domains array        (build 22)
    INVALID  tracking true  + no domains key                (build 23)
    INVALID  tracking false + a domains key (Apple: "remove the NSPrivacyTrackingDomains key")
    INVALID  either key of the wrong type, or a domain with a scheme, a path or a trailing slash

This app's manifest is the second line (see the comment at the top of ios-config/PrivacyInfo.xcprivacy for why).
Nothing here ever rewrites a manifest: it only reads, and fails the build with a plain message.
"""
import argparse
from pathlib import Path
import plistlib
import re
import sys
import zipfile

NAME = "PrivacyInfo.xcprivacy"
SOURCE = Path(__file__).resolve().parents[1] / "ios-config" / NAME
DOMAIN = re.compile(r"^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$", re.I)


def tracking_problem(manifest):
    """None when the two tracking keys are valid by Apple's rules, else what is wrong (one plain sentence)."""
    if not isinstance(manifest, dict):
        return "the file is not a property-list dictionary"
    tracking = manifest.get("NSPrivacyTracking", False)
    if type(tracking) is not bool:
        return "NSPrivacyTracking must be a Boolean (<true/> or <false/>)"
    has_domains = "NSPrivacyTrackingDomains" in manifest
    domains = manifest.get("NSPrivacyTrackingDomains", [])
    if not isinstance(domains, list) or not all(isinstance(d, str) for d in domains):
        return "NSPrivacyTrackingDomains must be an array of strings"
    if tracking:
        if not domains:
            return ("NSPrivacyTracking is true but NSPrivacyTrackingDomains lists no domain — Apple needs at least "
                    "one real tracking domain with 'true' (or set it to false and leave the domains key out)")
        bad = [d for d in domains if not DOMAIN.match(d)]
        if bad:
            return f"badly formed tracking domain(s) {bad}: a bare host name, no https://, no path, no trailing slash"
        return None
    if has_domains:
        return ("NSPrivacyTracking is false, so the NSPrivacyTrackingDomains key must be removed completely "
                "(an empty array is not accepted either)")
    return None


def load(name, data):
    try:
        return plistlib.loads(data)
    except Exception as e:                                   # (a broken plist: say which file)
        raise ValueError(f"{name}: not a readable property list ({e})")


def source():
    manifest = load(SOURCE, SOURCE.read_bytes())
    problem = tracking_problem(manifest)
    if problem:
        raise ValueError(f"{SOURCE}: {problem}")
    return manifest


def same(root_name, root, sdk):
    """The app's root manifest must be exactly the repo's; SDK manifests are only reported (they are the SDKs')."""
    want = source()
    problem = tracking_problem(root)
    if problem:
        raise ValueError(f"{root_name}: {problem}")
    if root != want:
        raise ValueError(f"{root_name}: differs from {SOURCE} — something else wrote the app's root privacy manifest")
    for name, data in sdk:
        # (the SDKs' own files, signed by their makers — listed so the build log shows what ships; Apple named only
        #  the app's root file in builds 22 + 23, with Capacitor's "false + empty array" manifests in the bundle)
        try:
            problem = tracking_problem(load(name, data))
        except ValueError as e:
            problem = str(e)
        print(f"  SDK manifest {name}: {'note — ' + problem if problem else 'ok'}")


def check(_=None):
    manifest = source()
    print(f"✓ {SOURCE.name}: tracking = {manifest.get('NSPrivacyTracking', False)}, "
          f"tracking domains = {manifest.get('NSPrivacyTrackingDomains', 'none (no key)')} — valid by Apple's rules")


def prepare(bundle):
    root = bundle / NAME
    if not root.is_file():
        raise ValueError(f"Missing copied app manifest: {root}")
    same(root, load(root, root.read_bytes()), ((p, p.read_bytes()) for p in sorted(bundle.rglob(NAME)) if p != root))
    print(f"✓ the app's privacy manifest in {bundle.name} is the repo's and valid")


def verify(ipa):
    with zipfile.ZipFile(ipa) as archive:
        names = archive.namelist()
        roots = [n for n in names if re.fullmatch(r"Payload/[^/]+\.app/" + re.escape(NAME), n)]
        if len(roots) != 1:
            raise ValueError(f"{ipa}: expected one root app manifest, found {roots}")
        root = roots[0]
        prefix = root[:-len(NAME)]
        same(root, load(root, archive.read(root)),
             ((n, archive.read(n)) for n in sorted(names)
              if n.startswith(prefix) and n.endswith("/" + NAME) and n != root))
    print(f"✓ verified the privacy tracking declaration in {ipa}")


if __name__ == "__main__":
    for stream in (sys.stdout, sys.stderr):                  # (a build machine with an ASCII locale must not crash on a tick)
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(errors="replace")
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["check", "prepare", "verify"])
    parser.add_argument("path", type=Path, nargs="?")
    args = parser.parse_args()
    if args.action != "check" and args.path is None:
        parser.error(f"{args.action} needs a path")
    try:
        {"check": check, "prepare": prepare, "verify": verify}[args.action](args.path)
    except ValueError as e:
        print(f"\n✗ ios-privacy: {e}", file=sys.stderr)
        sys.exit(1)
