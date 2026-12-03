"""Prepare the app's manifest before signing and verify the exported IPA."""
import argparse
from pathlib import Path
import plistlib
import re
import zipfile

NAME = "PrivacyInfo.xcprivacy"
SOURCE = Path(__file__).resolve().parents[1] / "ios-config" / NAME


def read_manifest(name, data):
    manifest = plistlib.loads(data)
    tracking = manifest.get("NSPrivacyTracking", False)
    domains = manifest.get("NSPrivacyTrackingDomains", [])
    if type(tracking) is not bool or not isinstance(domains, list) or not all(
        isinstance(domain, str) and domain.strip() for domain in domains
    ) or (domains and not tracking):
        raise ValueError(f"{name}: invalid tracking declaration")
    return manifest


def expected(embedded):
    app = read_manifest(SOURCE, SOURCE.read_bytes())
    if app.get("NSPrivacyTracking") is not True:
        raise ValueError("The Lulu app declares tracking for consented AdMob ads")
    domains = set(app.get("NSPrivacyTrackingDomains", []))
    for name, data in embedded:
        domains.update(read_manifest(name, data).get("NSPrivacyTrackingDomains", []))
    if domains:
        app["NSPrivacyTrackingDomains"] = sorted(domains)
    return app


def prepare(bundle):
    root = bundle / NAME
    if not root.is_file():
        raise ValueError(f"Missing copied app manifest: {root}")
    app = expected((p, p.read_bytes()) for p in bundle.rglob(NAME) if p != root)
    root.write_bytes(plistlib.dumps(app, sort_keys=False))


def verify(ipa):
    with zipfile.ZipFile(ipa) as archive:
        roots = [n for n in archive.namelist() if re.fullmatch(r"Payload/[^/]+\.app/" + re.escape(NAME), n)]
        if len(roots) != 1:
            raise ValueError(f"{ipa}: expected one root app manifest, found {roots}")
        root = roots[0]
        prefix = root[:-len(NAME)]
        embedded = ((n, archive.read(n)) for n in archive.namelist()
                    if n.startswith(prefix) and n.endswith("/" + NAME) and n != root)
        if read_manifest(root, archive.read(root)) != expected(embedded):
            raise ValueError(f"{ipa}: signed app manifest differs from intended declaration")
    print(f"Verified privacy tracking declarations in {ipa}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["prepare", "verify"])
    parser.add_argument("path", type=Path)
    args = parser.parse_args()
    (prepare if args.action == "prepare" else verify)(args.path)
