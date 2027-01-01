const V = `const v=document.getElementById("smVeil");if(v)v.style.display="none";`;
const S = `${V} n.Z.tick=()=>{};n.T.show(false);n.S.tiller.visible=false;n.go=null;n.hold="";n.f.clear();n.motor=false;n.om=0;n.goal=null;n.rise=null;`;
module.exports = [
  ["1room", `${V}`, 1],
  ["3fly", S + `n.sun=[0.10,-0.06];n.th=0;n.air={u:66,v:0,D:70,p:0.33,a:0.14,f:62};n.follow=null;`, 3],
  ["4top", S + `n.sun=[0.34,-0.02];n.follow=null;n.air={u:110,v:0,D:428,p:Math.PI/2,a:1,f:34};n.th=0.3;`, 3],
  ["5beam", S + `n.sun=[0.40,0];n.th=-0.8;n.air={u:62,v:0,D:283,p:Math.PI/2,a:1,f:34};`, 3],
  ["6sun", S + `n.sun=[0.66,0.05];n.up=0;n.th=0;n.air={u:96,v:1.5,D:41,p:0.18,a:0.26,f:58};if(!n.cars.length){const c=(i,s)=>({i,s,v:0,want:0,brake:0,lamp:1,col:"#fff",load:-1});n.cars.push(c(1,112),c(5,88));}`, 3],
  ["7sheep", S + `n.cars.length=0;n.sun=[0.62,0.045];n.up=0;n.air={u:56,v:1.5,D:41,p:0.18,a:0.26,f:58};`, 3],
  ["8car", S + `n.up=1;n.sun=[0.36,-0.01];n.cars.length=0;n.air={u:62,v:0,D:283,p:Math.PI/2,a:1,f:34};n.th=-0.8;{const c=(i,s)=>({i,s,v:0,want:0,brake:0,lamp:1,col:"#fff",load:-1});n.cars.push(c(1,-4));}`, 3],
];
