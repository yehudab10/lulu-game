// features/fivemin/dusk.js — THE LAST LIGHT OF THE DAY OVER HER STREET (6.1; homeset.js builds the street, everybody.js plays on it): the sun stands low at the end of the street, orange, and over everything, nearly down to it, lie black clouds.
// makeHome({ dusk: DUSK }) takes the sky and the ground from here. sun: where it stands (the street runs along x; one drives toward −x)
import * as THREE from "three";
import { END, NOISE } from "./storm.js";
export const SUN = new THREE.Vector3(-1, 0.105, 0.045).normalize();
const AT = `vec3(${SUN.toArray().map(v => v.toFixed(4)).join(",")})`;
const GLSL = `
// (d: where one looks, n: noise 0 … 1)
vec3 duskAt(vec3 d,float n){float u=max(d.y,0.),s=max(0.,dot(d,${AT})),to=.5+.5*dot(normalize(d.xz+1e-4),normalize(${AT}.xz));to*=to;
vec3 low=mix(vec3(.135,.120,.170),mix(vec3(1.15,.43,.085),vec3(.60,.17,.12),smoothstep(.02,.24,u)),to);low+=vec3(1.45,.62,.15)*(pow(s,60.)*.52+pow(s,9.)*.12);
float lid=smoothstep(.13+.13*to,.30+.16*to,u+(n-.5)*.24);vec3 cloud=mix(vec3(.026,.027,.046),vec3(.009,.010,.020),smoothstep(.2,.8,u));cloud+=vec3(.75,.21,.06)*to*exp(-max(0.,u-.12)*5.5)*(.18+.95*n*n);return mix(low,cloud,lid);}
vec3 duskFar(vec3 d){return duskAt(normalize(vec3(d.x,.035,d.z)),.4)*.62;}
`;
export const DUSK = {
    glsl: GLSL,
    /** What the wet street has of it, and what lies on it (in homeset's ground: x, z, n, R, light, spec are there) */
    ground: `{vec3 S=${AT};vec3 r=normalize(vec3(R.x,abs(R.y)+.004,R.z));spec=duskAt(r,vn(r.xz*3.+n))*.46;float sp=max(0.,dot(r,S));spec+=vec3(1.6,.75,.24)*(pow(sp,220.)*1.15+pow(sp,34.)*.16);light=vec3(.15,.14,.21)+vec3(1.10,.44,.15)*(.24+.62*vn(vW.xz*vec2(.16,.9)));}`,
    sky(add, shader) {
        const m = add(new THREE.Mesh(new THREE.SphereGeometry(460, 40, 24), shader({ side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 vP;uniform float uT;
${NOISE}${GLSL}
void main(){vec3 d=normalize(vP);float u=max(d.y,0.);vec2 q=d.xz/(u+.16);float n=fbm(q*vec2(.55,1.5)+vec2(uT*.012,0.));n=n*.7+.42*fbm(q*vec2(1.7,4.1)-vec2(uT*.02,0.)+n);vec3 c=duskAt(d,n);float s=dot(d,${AT});c+=vec3(1.9,.92,.30)*smoothstep(.99885,.99905,s);gl_FragColor=vec4(c,1.);${END}}` })));
        m.renderOrder = -5; m.frustumCulled = false; return m;
    },
};
