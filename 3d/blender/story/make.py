"""python make.py <who> [style] [out]   (needs: pip install bpy numpy scipy scikit-image pillow)"""
import sys, os
import person as P
PEOPLE = dict(
    first=dict(look=dict(tone='olive', hair='#2b1d15', iris='#5b3b20'), tints=dict(main='#7a3b2e', second='#8a6a3c', linen='#e6dcc6', leather='#4a3222', hair='#2b1d15')),
)
if __name__ == '__main__':
    who = sys.argv[1]; bare = who.startswith('head:'); who = who.split(':')[-1]; PEOPLE[who]['bare'] = bare; style = sys.argv[2] if len(sys.argv) > 2 else 'film'; out = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/story/people'); bare or P.prepare(who, PEOPLE[who]); P.build(who, PEOPLE[who], out, style)
