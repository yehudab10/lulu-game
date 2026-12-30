module.exports=async({drag,tap,wait,g,shot,say,frame,p,at})=>{
 const need=async id=>{await g(`(N.life.on_=null,N.life.sat=0,N.life.lying=false,N.life.shoving=null,N.life.phase="idle",N.life.try(N.get("${id}")),1)`);};
 await wait(1.2);
 await drag("velvet",[1.25,0.5,-2.6],1.0,[0.3,0.5,0.45],0.35);await wait(1.1);             // to the wall: thump, and one knock from below
 await g("(N.still.room(-1),1)");await wait(1);await tap("roll",[0,1.35,0]);await wait(.9);await drag("myroom",[-14,-10],0.5);await wait(.4);await tap("myroom",[0.2,0,0]);await wait(.7);
 await drag("barber",[-1.5,0.5,0.0],0.8,[0,0.5,0.2],0.2);await wait(.4);await tap("barber");await wait(1.4);
 await g("(N.still.room(1),1)");await wait(1);
 await drag("velvet",[[-30,95]],0.9,[0.9,0.5,0.45],0.3);await wait(1.4);                       // by one end: it turns, and takes the lamp along
 await need("velvet");for(let i=0;i<12&&!(await g("N.life.phase==='use'&&N.life.sat>=1"));i++)await wait(.4);await g("(N.life.lying=true,N.life.t=8,1)");await wait(1.2);
 await drag("velvet",[[35,-70]],0.9,[0.9,0.4,0.45],0.25);await wait(1.0);                      // with her on it
 await drag("goodlamp",[2.35,0.9,-0.3],0.9,[0,0.9,0],0.2);await wait(.8);
 for(let i=0;i<30;i++){await g("(N.dusk=Math.min(0.999,N.dusk+0.035),1)");await frame();}
 await wait(7);await tap("goodlamp");await wait(1.2);await tap("goodlamp");await wait(1.8);await tap("goodlamp");await wait(.9);await tap("goodlamp");await wait(6.5);
 console.log(await g("JSON.stringify([N.done,N.eats,N.heard])"));
};
