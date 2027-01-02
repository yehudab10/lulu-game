// features/fivemin/nightsky.js — THE SKY OVER THE BIG WATER (chapter 6.3, 6.4): rain clouds that open from the edge of the sea upward, behind them stars and a low moon. One function for the sky and for what the water shows of it (waterset.js), so that they're always the same sky.
//   uClear 0 … 1: how far it has opened · uMoon: where the moon stands (a direction) · uStorm: 1 rain … 0 none (how many drops, how rough the water)
import * as THREE from "three";
import { END, NOISE } from "./storm.js";
const num = v => ({ value: v });
/** The moon is low, over the middle of the ring for whoever looks back at it. */
export const skyU = () => ({ uClear: num(0), uStorm: num(1), uMoon: { value: new THREE.Vector3(-0.38, 0.175, 1).normalize() } });
/** vec3 skyAt(d: where one looks, n: a little noise, 0 … 1) · stars(d, sharp) · edge: how far one sees behind the clouds there */
export const SKY = `uniform float uClear,uStorm;uniform vec3 uMoon;
float opened(float u,float n){float h=uClear*1.35-.16;return smoothstep(.13,-.13,u+(n-.5)*.34-h);}
vec3 skyAt(vec3 d,float n){float u=max(d.y,0.);
#if CLEAR < 2
vec3 storm=mix(vec3(.026,.036,.058),vec3(.005,.007,.013),smoothstep(0.,.34,u))*(.6+.8*n);
#if CLEAR == 0
return storm;
#else
float o=opened(u,n);
#endif
#endif
#if CLEAR > 0
float m=max(0.,dot(d,uMoon));vec3 night=mix(vec3(.034,.066,.118),vec3(.0030,.0068,.0225),smoothstep(0.,.50,u))+vec3(.15,.19,.23)*pow(m,34.)*.34+vec3(.34,.34,.31)*pow(m,420.)*.42;
#endif
#if CLEAR == 2
return night;
#endif
#if CLEAR == 1
// (the edge of the clouds is lit from behind)
float rim=o*(1.-o)*4.;return mix(storm*(1.+uClear*1.2),night,o)+vec3(.085,.105,.140)*rim*rim*(.35+1.6*pow(m,5.))*uClear;
#endif
}
// (k: how closely they stand. Divided by d.y + 1, a round spot stays round wherever it is; with .42 every star low over the sea was two and a half times as wide as high, a dash)
float field(vec3 d,float sharp,float s){vec2 q=d.xz/(d.y+1.)*2.1*s,i=floor(q),f=fract(q)-.5;float h=h1(i+3.7),k=smoothstep(.55,1.,h);if(k<=0.)return 0.;vec2 o=(vec2(h1(i+1.3),h1(i+8.1))-.5)*.72;float r=length(f-o);return k*k*exp(-r*r*sharp)*1.35;}
float stars(vec3 d,float sharp){return field(d,sharp,17.);}
`;
/** TWO OF EACH, the dome and the water (waterset.js), for the phone's sake: 0 while it rains nothing of the clear sky is reckoned · 1 it opens · and, alone, 2 (open: true): where it's open from the first picture on there are no clouds to reckon. Both are there from the start, so that the second is ready when the first star comes. mk(CLEAR: 0 | 1 | 2) → a mesh. Gives back turn(clear): which of them one sees. */
export function two(mk, open) { if (open) { mk(2); return () => {}; } const a = mk(0), b = mk(1); b.visible = false; return clear => { a.visible = !(b.visible = clear > 0.0005); }; }
/** The dome. */
export function dome(add, shader, oct, open) {
    const ball = new THREE.SphereGeometry(3600, 24, 12); return two(CLEAR => { const m = add(new THREE.Mesh(ball, shader({ defines: { OCT: oct, CLEAR }, side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec3 p;uniform float uT;
${NOISE}${SKY}
void main(){vec3 d=normalize(p);float u=max(d.y,0.),n=CLEAR==2?.5:fbm(d.xz/(u+.18)*1.2+uT*.01);vec3 c=skyAt(d,n);
#if CLEAR > 0
{float o=CLEAR==2?1.:opened(u,n);if(o>.01&&d.y>-.01){vec3 s=vec3(.86,.93,1.)*stars(d,760.)*1.7;
s+=vec3(.62,.74,1.)*field(vec3(d.z,d.y,-d.x),620.,31.)*.55;
c+=s*o*smoothstep(-.01,.06,u)*(.8+.2*sin(uT*2.+p.x));}vec3 e=d-uMoon;float r=length(e);if(r<.023)c=mix(c,vec3(.86,.82,.70)*(1.06-.30*vn(d.xy*74.)-.10*vn(d.yz*190.)),(1.-smoothstep(.0215,.0228,r))*o);}
#endif
gl_FragColor=vec4(c,1.);${END}}` }))); m.renderOrder = -5; return m; }, open);
}
