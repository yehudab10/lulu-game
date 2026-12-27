#!/bin/bash
# everybody, two at a time: ./cast.sh <python> <out dir> [who…]
P=$1; O=$2; shift 2; cd "$(dirname "$0")"; W=("$@"); [ ${#W[@]} = 0 ] && W=(oro vellida luna mose sol anton gil ximena lulu)
printf '%s\n' "${W[@]}" | xargs -P 2 -I{} sh -c "$P make.py {} film $O 2>&1 | grep -E 'triangles|Error|error'"
