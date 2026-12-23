// 🪤 WHO WRITES A BAD NUMBER (ci/polish-away): the whole `unstuck` test with a trap on her position, her speed and the car: the first NaN prints
// "NANTRAP" + the code that wrote it. Not a test of its own (the nightly run would do unstuck twice). To use it:
//   cp scripts/lib/nantrap.js scripts/tests3d/zz_nan.js; SMOKE3D_ONLY=zz_nan node scripts/smoke3d.js; rm scripts/tests3d/zz_nan.js
const U=require("./unstuck.js");
module.exports=Object.assign({},U,{name:"zz_nan",async run(t){
 await t.L(`(()=>{window.__nan=[];const T=(o,nm,K=["x","z"])=>{if(!o||o.__t)return;o.__t=1;for(const k of K){let v=o[k];Object.defineProperty(o,k,{get(){return v},set(w){if(!Number.isFinite(w)&&Number.isFinite(v)&&window.__nan.length<14)window.__nan.push(nm+"."+k+" "+__lulu3d.state+" "+new Error().stack.split("\\n").slice(2,9).map(s=>s.replace(/http\\S*3d\\/js\\//,"")).join(" < "));v=w},configurable:true,enumerable:true})}};setInterval(()=>{const c=__lulu3d.ctx,F=c.foot&&c.foot.debug&&c.foot.debug.F;T(c.car&&c.car.pos,"car");for(const q of c.traffic.cars)T(q,"traffic:"+q.kind,["x","z","s","d","h","speed","vx","vz","spinV"]);if(F){T(F.pos,"pos");T(F.vel,"vel");T(F.lulu&&F.lulu.obj.position,"obj")}},30);return true})()`);
 try{await U.run.call(U,t)}finally{console.log("NANTRAP",JSON.stringify(await t.L(`window.__nan`)))}}});
