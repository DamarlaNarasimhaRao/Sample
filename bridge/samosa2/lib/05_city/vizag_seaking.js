import {kit,T,mat,paint,metal,speckle} from './vizag_kit.js';
/* Indian Navy Sea King UH-3H on a display plinth. Nose to +x. Body about 16.7 m, rotor 18.9 m. */
export function seaking(far=false,stand=true){const K=kit(far),{box,cyl,ball,rod,loft,limb,slab,sign,roundel,dark,glass}=K;
  const skin=paint('#66737f'),skin2=paint('#525e69'),white=mat('#e8e8e2'),steel=metal('#a9adb2'),red=mat('#b3362c'),Y=1.9;
  /* boat shaped hull */
  loft([[-5.4,Y+1.55,.35,.3,2.2],[-4,Y+1.35,.75,.65,2.6],[-2,Y+1.15,1.1,1.05,3.2],[1,Y+1.1,1.15,1.1,3.4],[3.2,Y+1.1,1.12,1.08,3],[4.6,Y+.95,.92,.92,2.6],[5.6,Y+.7,.6,.68,2.2],[6.1,Y+.55,.2,.3,2],[6.2,Y+.52,.01,.01]],skin);
  /* tail boom, pylon, stabiliser */
  loft([[-11.4,Y+2.25,.14,.1],[-9,Y+1.95,.3,.22],[-5.2,Y+1.6,.45,.4]],skin);
  slab([[-10.3,0],[-11.9,2.6],[-12.8,2.65],[-11.7,0]],.22,skin,0,Y+2,0,undefined,.05);
  box(.95,.09,2.6,skin,-11.8,Y+4.45,-1.4);rod([-11.7,Y+4.4,-2.2],[-11.3,Y+2.5,-.1],.05,steel);
  /* cockpit windows, cabin windows, door */
  for(const s of[-1,1]){const w=box(1,.62,.08,glass,4.55,Y+1.5,s*.9);w.rotation.y=s*.3;for(const x of[2.6,.2,-1.6]){const q=cyl(.3,.3,.06,glass,x,Y+1.35,s*(x<-1?1.04:1.1),24);q.rotation.x=Math.PI/2}
    roundel(.48,-3.2,Y+1.35,s*.93,s<0?Math.PI+.17:-.17);sign('NAVY',2,.42,-6.4,Y+1.66,s*.43,s<0?Math.PI+.07:-.07);sign('IN 536',1.5,.35,.9,Y+.62,s*1.085,s<0?Math.PI:0,'#f2f2ee');
    /* sponson floats and wheels */
    loft([[1.9,Y+.25,.02,.02,2,s*2],[1.4,Y+.25,.45,.38,2,s*2],[-.4,Y+.25,.5,.42,2,s*2],[-1.4,Y+.35,.12,.1,2,s*2]],skin2,32);
    rod([.6,Y+.5,s*1],[.6,Y+.35,s*2],.14,skin2);rod([.2,Y+1.6,s*1.05],[.5,Y+.5,s*1.85],.07,steel);
    rod([.9,Y+.1,s*2],[.9,.55,s*2.05],.08,steel);const t=cyl(.45,.45,.3,dark,.9,.62,s*2.2,28);t.rotation.x=Math.PI/2;const h=cyl(.18,.18,.32,steel,.9,.62,s*2.2,16);h.rotation.x=Math.PI/2;
    /* engines */
    loft([[3.1,Y+2.55,.28,.3,2,s*.42],[2,Y+2.6,.42,.4,2.4,s*.45],[-1,Y+2.55,.4,.38,2.4,s*.45],[-2.2,Y+2.4,.2,.2,2,s*.4]],skin,28);
    const i=cyl(.24,.24,.1,dark,3.14,Y+2.55,s*.42);i.rotation.z=Math.PI/2;const e=cyl(.2,.22,.4,dark,-.9,Y+2.6,s*.9,18);e.rotation.x=s*1.2}
  rod([-4,Y+.8,0],[-4.6,.75,0],.08,steel);const tw=cyl(.26,.26,.22,dark,-4.6,.55,0,20);tw.rotation.x=Math.PI/2;
  box(.16,.12,.02,red,-12.3,Y+4.7,0);ball(.3,mat('#3d4650'),-1,Y+.02,0,1.6,.5,1.6);
  /* main rotor */
  cyl(.5,.7,.55,skin2,.2,Y+3.05,0);cyl(.16,.16,.7,steel,.2,Y+3.5,0);cyl(.45,.45,.18,steel,.2,Y+3.75,0);
  for(let i=0;i<5;i++){const g=new T.Group();g.position.set(.2,Y+3.78,0);g.rotation.y=i/5*Math.PI*2+.35;K.G.add(g);box(1.3,.13,.16,steel,1,0,0,g);const b=box(7.8,.05,.46,mat('#3b4249'),5.5,-.06,0,g);b.rotation.z=-.012;box(.45,.055,.47,mat('#e0b23a'),9.2,-.11,0,g)}
  /* tail rotor */
  const hub=[-12.1,Y+4,.42];const h=cyl(.18,.18,.4,steel,...hub);h.rotation.x=Math.PI/2;for(let i=0;i<5;i++){const g=new T.Group();g.position.set(hub[0],hub[1],.55);g.rotation.z=i/5*Math.PI*2;K.G.add(g);box(.2,1.55,.04,mat('#3b4249'),0,.8,0,g);box(.21,.18,.045,white,0,1.5,0,g)}
  /* search radar, exhausts, aerials, cargo door rail, cabin step, windscreen posts */
  ball(.55,mat('#4a545d'),-2.9,Y+2.35,0,1,.7,1);for(const s of[-1,1]){const x=cyl(.17,.2,.5,dark,-2.35,Y+2.45,s*.55,14);x.rotation.z=Math.PI/2;box(2.4,.07,.07,steel,.6,Y+2.02,s*1.14);box(.9,.08,.35,steel,1.7,Y+.05,s*1.12);for(const x2 of[4.15,4.95])rod([x2,Y+1.15,s*.98],[x2-.25,Y+1.92,s*.82],.035,skin2);rod([-7,Y+2.05,s*.1],[-7.2,Y+2.6,s*.1],.02,dark)}
  /* open sliding door on the port side with the cabin seen inside */
  box(1.25,1.45,.05,dark,1.4,Y+1.0,1.135);box(1.25,1.4,.07,skin2,2.75,Y+1.02,1.2);for(const x of[1,1.8]){box(.45,.07,.3,mat('#7a6a48'),x,Y+.65,1.2);box(.45,.55,.06,mat('#7a6a48'),x,Y+.95,1.16)}
  if(stand)cyl(9,9.3,.25,mat('#9a958a'),-1.5,.12,0,64);
  return K.G}
