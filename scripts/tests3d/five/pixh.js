const V = `const v=document.getElementById("smVeil");if(v)v.style.display="none";`;
module.exports = [
  ["1first", V, 1],
  ["2cars", `${V} n.hit=true; window.__k=setInterval(()=>{const n=M.now();if(n)n.hit=true;},50); for(let i=0;i<4000&&M.now()&&!M.now().log.includes("cars");i++)await new Promise(r=>setTimeout(r,50));`, 4],
  ["3empty", `n.cars.length=0;n.through=n.total=n.out=12;n.phase="empty";n.w.length=0;n.beam=1;n.S.U.uRoad.value=-6;n.S.U.uEnd.value=-0.22;n.shut=1;n.since=-900;n.still=9;n.holds=true;n.goal=n.th=0;n.gust=null;n.next=1e3;`, 14],
  ["4morning", `clearInterval(window.__k);const q=n;n.phase="done";n.held=true;n.kind="five";M.__m?0:0;n.S.U.uDawn.value=1;n.S.U.uDay.value=0.9;n.S.U.uSun.value.y=0.09;n.S.U.uWet.value=0;n.S.U.uTwo.value=n.two=0;n.S.rain.visible=false;n.H.young.visible=false;n.shot="bend";n.from=null;`, 5],
  ["5hands", `n.H.lulu.visible=n.H.mirel.visible=true;n.H.lulu.on(1).position.set(0,0,-1.435);n.H.mirel.on(1).position.set(0,0,-1.565);n.S.tea.visible=true;n.shot="hands";`, 4],
];
