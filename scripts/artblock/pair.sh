#!/bin/sh
# before | after on one picture: pair.sh <before.png> <after.png> <words> <out.jpg>
l() { convert "$1" -resize 1000x -gravity NorthWest -font DejaVu-Sans-Bold -pointsize 22 -fill white -undercolor '#000000a0' -annotate +10+10 " $2 " "$3"; }
t=$(mktemp -d); l "$1" "TODAY · $3" $t/a.png; l "$2" "NEW · $3" $t/b.png; convert $t/a.png $t/b.png -append -quality 86 "$4"; rm -r $t
