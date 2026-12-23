import './style.css'
import svg from './scene.svg?raw'

// Adapted for Web Toolbox: the cloud/peak buttons live in the site (explore mode),
// so this only draws the picture and exposes setView.
export default function(el){
el.classList.add('scene-train');
el.innerHTML=svg;
const root=el.querySelector('svg');
// Colours outside the windows follow the clock. Each moment remaps the original
// daytime colours through five stops: deep sky, hills, pale sky, haze, cloud.
const AT=[60,120,165,225,255];
const LOOK={
 night:{land:'#34447f',lamp:1,sky:['#0f1f4d','#0b1a3d','#22376b','#354b80','#5b72a4'],room:'#8d9fd2',beam:'#b4ccff',power:.5},
 dawn:{land:'#c3a8cf',lamp:.25,sky:['#7590d6','#8583bd','#d5b0d6','#ffcfc2','#fff0da'],room:'#f0dcea',beam:'#ffd3b4',power:.75},
 day:{land:'#ffffff',lamp:0,sky:null,room:'#ffffff',beam:'#fff6b8',power:1},
 gold:{land:'#fbe3bd',lamp:0,sky:['#5fb2e6','#84a6d6','#bfd2df','#ffdfae','#fff2c4'],room:'#fff2d8',beam:'#ffe08c',power:1.1},
 sunset:{land:'#d39a94',lamp:.45,sky:['#6a7cc8','#7f679f','#ea9c98','#ffb385','#ffdcae'],room:'#ffdcc2',beam:'#ffb46e',power:1.1},
 dusk:{land:'#6b629f',lamp:.9,sky:['#2e3c84','#35356f','#6e5796','#ae729e','#dd9fa4'],room:'#b9b2dc',beam:'#d3a5d8',power:.6}
};
const DAYSKY=['#40c0fd','#78beff','#a5d8ff','#e1f5f0','#fffdee'];
const DAY=[[0,'night'],[4.8,'night'],[5.9,'dawn'],[7.5,'day'],[15.3,'day'],[16.5,'gold'],[17.5,'sunset'],[18.4,'dusk'],[19.5,'night'],[24,'night']];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const css=c=>'rgb('+c.map(v=>Math.max(0,Math.min(255,Math.round(v)))).join(',')+')';
const outside=(c,l)=>{ if(!l.sky)return c; let i=0; while(i<3&&c[0]>AT[i+1])i++;
  const t=Math.max(0,Math.min(1,(c[0]-AT[i])/(AT[i+1]-AT[i]))); return mix(rgb(l.sky[i]),rgb(l.sky[i+1]),t); };
const pick=q=>[...root.querySelectorAll(q)].map(e=>[e,rgb(e.getAttribute('fill'))]);
const air=pick('#sky path,#passing-sky path,.air'),room=pick('#train path,#straps path'),land=pick('.land'),lamps=[...root.querySelectorAll('.lamp')],beams=[...root.querySelectorAll('#sunlight path')];
function paint(h){
  let i=0; while(i<DAY.length-2&&h>=DAY[i+1][0])i++;
  const a=LOOK[DAY[i][1]],b=LOOK[DAY[i+1][1]]; let t=(h-DAY[i][0])/(DAY[i+1][0]-DAY[i][0]); t=t*t*(3-2*t);
  const seen=new Map();
  for(const [e,c] of air){const k=c+'';if(!seen.has(k))seen.set(k,css(mix(outside(c,a),outside(c,b),t)));e.setAttribute('fill',seen.get(k))}
  const m=mix(rgb(a.room),rgb(b.room),t); for(const [e,c] of room)e.setAttribute('fill',css(c.map((v,j)=>v*m[j]/255)));
  const g=mix(rgb(a.land),rgb(b.land),t),haze=mix(rgb((a.sky||DAYSKY)[2]),rgb((b.sky||DAYSKY)[2]),t);
  for(const [e,c] of land)e.setAttribute('fill',css(mix(c.map((v,j)=>v*g[j]/255),haze,+e.dataset.far)));
  for(const e of lamps)e.setAttribute('opacity',a.lamp+(b.lamp-a.lamp)*t);
  const s=css(mix(rgb(a.beam),rgb(b.beam),t)); for(const e of beams)e.setAttribute('fill',s);
  root.querySelector('#sunlight').setAttribute('opacity',Math.min(1,(a.power+(b.power-a.power)*t)*.9));
}
const setView=v=>{ el.dataset.view=v; };
setView('cloud');
return {
 track:DAY.map(([h,k])=>[h,css(rgb((LOOK[k].sky||DAYSKY)[k==='day'?0:2]))]),
 setHour:paint,
 setView,
 views:['cloud','peak'],
 show(on,still){el.classList.toggle('paused',!on||still)}
};
}
