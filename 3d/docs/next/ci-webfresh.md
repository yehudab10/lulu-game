# ci/webfresh — Left
- Local gate running (core,platform,ux,native,webfresh,onegame,install,skip,playgate,multiplayer,nozoom,whatsnew); full-suite CI run cancelled per the coordinator's CI-queue rule.
- Green → guard + build --check + copy-web + sw-version → push to main → watch main's Smoke once.
- Live check on lulu.boats (Playwright), then one message to the coordinator.
