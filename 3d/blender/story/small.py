"""A ONE-YEAR-OLD (Yose, who sits in the flour): the legs of somebody that small are short for the rest of him. body.py stays as it is, everybody's cloth is kept by its text; this only hands it other joints when a row says legs=…
He never stands: his hips stay where the rest of the kit looks for them, his feet hang in the air, and little() in moves.js sits him down."""
import body as B
_joints = B.joints
def joints(P=None):
    J = _joints(P); f = (P or {}).get('legs')
    if not f: return J
    k = J['k']; hy = J['leg'][1]
    for q in ('knee', 'ankle', 'toe'): x, y, z = J[q]; J[q] = (x, hy - (hy - y) * f, z)
    J['toe'] = (J['toe'][0], J['ankle'][1] - 5.0 * k, J['toe'][2] * .9); J['eye'] = (0, J['eye'][1] - 3.2 * k, J['eye'][2] + .8 * k); J['head'] = (0, J['head'][1] - 2.4 * k, J['head'][2]); J['air'] = J['ankle'][1] - 7.6 * k; return J
B.joints = joints
