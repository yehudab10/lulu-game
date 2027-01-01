const V = `const v=document.getElementById("smVeil");if(v)v.style.display="none";n.Z.tick=()=>{};`, W = `n.G.wipe([-.5,.5],[.5,.5],.15);n.G.wipe([.5,.3],[-.5,.2],.15);n.G.wipe([-.5,.0],[.4,-.1],.15);`;
module.exports = [
  ["1salt", V, 2], ["2town", `n.on=true;n.last=1e9;n.i=0;` + W, 2],
  ["3window", `n.G.next(1);n.G.turn(1);n.G.see([0,27.4,.5],[2.42,1.62,34.28],[4.7,3.1]);` + W, 3],
  ["4sea", `n.G.next(2);n.G.turn(1);n.G.see([-.3,27.4,-3.0],[-9.5,0,-74],[58,40]);` + W, 3],
  ["5water", `n.G.fill(1);n.S.U.uFlood.value=.45;n.rise=1;`, 3],
  ["6two", `n.inside=false;n.G.outside(true);n.T.show(true);n.S.tiller.visible=false;n.shot="two";n.T.M.feel("warm");n.T.L.feel("calm");n.S.U.uSun.value.x=.85;n.S.U.uSun.value.z=.85;n.S.U.uFlood.value=0;`, 3],
];
