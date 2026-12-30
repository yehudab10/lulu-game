#!/bin/bash
cd /home/user/story-people; export NODE_PATH=/opt/node-tools/node_modules SMOKE3D_ONLY=zzlook; timeout ${LIM:-580} node scripts/smoke3d.js 2>&1 | grep -v '^$'
