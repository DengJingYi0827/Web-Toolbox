import './style.css'
import sky from './sky.png'
import hill from './hill.png'
import land from './land.png'
import river from './river.png'
import tree from './tree.png'
import trunk from './trunk.png'
import still from './still.png'

export default function(el){
el.innerHTML=`<canvas width="480" height="270" role="img" aria-label="河水沿著草地流過，對岸是一整排轉黃轉紅的落羽松，遠方有藍色的山，左邊是圍著欄杆的河堤步道"></canvas>`;
el.classList.add('river');
let hour=12,t=2,last=0,acc=0,raf=0;
const W=480,H=270,LOOP=8,TAU=Math.PI*2,cv=el.querySelector('canvas'),cx=cv.getContext('2d'),img=cx.createImageData(W,H),out=new Uint32Array(img.data.buffer);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),far=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]);
const pack=c=>(255<<24|Math.round(clamp(c[2],0,255))<<16|Math.round(clamp(c[1],0,255))<<8|Math.round(clamp(c[0],0,255)))>>>0;
let seed=23;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const LAMPS=[[330, 188], [286, 184], [401, 187], [453, 190], [222, 180]],BASE=[176, 175, 175, 175, 175, 174, 174, 174, 174, 173, 173, 173, 173, 172, 172, 172, 172, 171, 171, 171, 171, 170, 170, 170, 170, 170, 170, 170, 170, 170, 170, 170, 170, 170, 170, 170, 171, 171, 171, 171, 171, 171, 171, 171, 171, 171, 171, 171, 172, 172, 172, 172, 172, 172, 172, 172, 172, 172, 172, 172, 173, 173, 173, 173, 173, 173, 173, 173, 173, 173, 173, 173, 173, 173, 173, 174, 174, 174, 174, 174, 174, 174, 174, 174, 174, 174, 174, 174, 174, 174, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 176, 176, 176, 176, 176, 176, 176, 176, 176, 176, 176, 176, 176, 176, 176, 177, 177, 177, 177, 177, 177, 177, 177, 177, 177, 177, 177, 177, 177, 177, 178, 178, 178, 178, 178, 178, 178, 178, 178, 178, 178, 178, 178, 178, 178, 179, 179, 179, 179, 179, 179, 179, 179, 179, 179, 179, 179, 179, 179, 179, 180, 180, 180, 180, 180, 180, 180, 180, 180, 180, 180, 180, 180, 180, 180, 181, 181, 181, 181, 181, 181, 181, 181, 181, 181, 181, 181, 181, 181, 181, 182, 182, 182, 182, 182, 182, 182, 182, 182, 182, 182, 182, 182, 182, 182, 183, 183, 183, 183, 183, 183, 183, 183, 183, 183, 183, 183, 183, 183, 183, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 186, 186, 186, 186, 186, 186, 186, 186, 186, 186, 186, 186, 186, 186, 186, 187, 187, 187, 187, 187, 187, 187, 187, 187, 187, 187, 187, 187, 187, 187, 188, 188, 188, 188, 188, 188, 188, 188, 188, 188, 188, 188, 188, 188, 188, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 189, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 190, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 193, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 192, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191, 191],LAYERS={sky,hill,land,river,tree,trunk,still};
/* time of day: the sky is remapped from deep blue to haze, everything on the ground is tinted */
const AT=[37,66,121,157,196,233];
const LOOK={
 night:{sky:['#0a1440','#111f57','#1d3370','#2a4482','#3a5790','#4d6a9e'],land:'#4d62a6',hill:'#4a5f9c',star:1,lamp:1},
 dawn:{sky:['#6f88d2','#8d97da','#bda9da','#e2b7cf','#fbcfc2','#fff0dc'],land:'#ddc3da',hill:'#cdb8dc',star:0,lamp:.35},
 day:{sky:null,land:'#ffffff',hill:'#ffffff',star:0,lamp:0},
 sunset:{sky:['#4d66bf','#7f78c2','#c9849f','#ee9d94','#ffbe88','#ffe5b4'],land:'#f7b896',hill:'#e0a0b0',star:0,lamp:.45},
 dusk:{sky:['#1f2a70','#2f3680','#574a94','#8c689f','#b98098','#e0a496'],land:'#8478bb',hill:'#7d70b4',star:.5,lamp:.95}};
const DAY=[[0,'night'],[4.8,'night'],[5.9,'dawn'],[7.5,'day'],[15.8,'day'],[17.4,'sunset'],[18.5,'dusk'],[19.6,'night'],[24,'night']];
const air=(c,l)=>{if(!l.sky)return c;let i=0;while(i<4&&c[0]>AT[i+1])i++;return mix(hex(l.sky[i]),hex(l.sky[i+1]),clamp((c[0]-AT[i])/(AT[i+1]-AT[i]),0,1))};
const load=src=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(m,0,0);const p=g.getImageData(0,0,W,H).data,ix=new Uint16Array(W*H),pal=[null],seen=new Map();
 for(let i=0;i<W*H;i++){if(p[i*4+3]<128)continue;const k=p[i*4]<<16|p[i*4+1]<<8|p[i*4+2];let n=seen.get(k);if(!n){n=pal.length;seen.set(k,n);pal.push([p[i*4],p[i*4+1],p[i*4+2]])}ix[i]=n}ok({ix,pal})};m.onerror=no;m.src=src});
/* the river: every water pixel gets a place along the stream (u) and across it (v) */
const RV=['#4d86a0','#669fb4','#86bac6','#aed6d6','#f1f8ec'].map(hex),NU=12,NV=24,N1=new Float32Array(NU*NV).map(()=>R()),N2=new Float32Array(NU*NV).map(()=>R());
const noise=(T,u,v)=>{const i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,s=f*f*(3-2*f),q=g*g*(3-2*g),at=(a,b)=>T[(((a%NU)+NU)%NU)+(((b%NV)+NV)%NV)*NU];return (at(i,j)*(1-s)+at(i+1,j)*s)*(1-q)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*q};
const lerp=(p,x)=>{let i=0;while(i<p.length-2&&x>p[i+1][0])i++;const[a,b]=[p[i],p[i+1]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])};
const TOP=[[76,181],[125,193],[175,205],[230,215],[290,227],[350,239],[410,252],[480,270]],LOW=[[76,183],[110,196],[150,208],[185,222],[235,241],[290,261],[330,276],[480,330]];
const flow=[],net=new Float32Array(W*H+W),LINES=[.5,.37,.63],FEW=[.5];
function survey(ix){const along=[];let u=0;for(let x=0;x<W;x++){const w=Math.max(2,lerp(LOW,Math.max(76,x))-lerp(TOP,Math.max(76,x)));u+=x<76?0:1/(w*.17+.55);along.push(u)}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(ix[y*W+x]){const a=lerp(TOP,Math.max(76,x)),w=Math.max(2,lerp(LOW,Math.max(76,x))-a),sx=clamp(Math.round(x+(y-a)*.5),0,W-1);flow.push([y*W+x,along[sx],(y-a)/w,w,ix[y*W+x]])}}
const BIRD=[[[0,1],[1,0],[2,0],[3,1],[4,0],[5,0],[6,1]],[[0,0],[1,0],[2,1],[3,1],[4,1],[5,0],[6,0]],[[0,2],[1,1],[2,0],[3,0],[4,0],[5,1],[6,2]]];
const LEAF=['#ecd766','#dd9544','#b96c35','#c9b63f'].map(hex),leaves=[...Array(14)].map((_,i)=>{const near=i<4,x=near?250+R()*260:150+R()*330;return{x,p:R(),k:1,drop:near?95:26+R()*16,y:near?128+R()*20:BASE[clamp(x|0,0,479)]-30+R()*12,c:LEAF[i%4],near,s:R()*9}});
const stars=[...Array(90)].map(()=>[R()*W|0,R()*138|0,R()]);
let A=null,lit=null,key='';
function light(h){let i=0;while(i<DAY.length-2&&h>=DAY[i+1][0])i++;const a=LOOK[DAY[i][1]],b=LOOK[DAY[i+1][1]];let t=(h-DAY[i][0])/(DAY[i+1][0]-DAY[i][0]);t=t*t*(3-2*t);
 const mul=n=>{const m=mix(hex(a[n]),hex(b[n]),t);return c=>c.map((v,j)=>v*m[j]/255)},sk=c=>mix(air(c,a),air(c,b),t),ld=mul('land'),hl=mul('hill'),lut=(p,f)=>Uint32Array.from(p,(c,j)=>j?pack(f(c)):0),day=(a.sky?0:1-t)+(b.sky?0:t),glint=sk([157,213,244]);
 lit={ld,sky:lut(A.sky.pal,sk),hill:lut(A.hill.pal,hl),land:lut(A.land.pal,ld),tree:lut(A.tree.pal,ld),still:lut(A.still.pal,ld),trunk:lut(A.trunk.pal,ld),river:lut(A.river.pal,c=>mix(mix(ld(c),hl(c),.8*(1-day)),glint,(1-day)*(.2+.55*(c[0]+c[1])/440))),net:[[250,255,250],[196,246,243],[134,222,232]].map((c,n)=>pack(mix(hl(c),sk([233,247,241]),(1-day)*.75-(n?.12:0)*(1-day)))),bank:0,skyc:A.sky.pal.map(c=>c&&sk(c)),bird:pack(mix(sk([37,118,201]),[20,34,60],.62)),star:a.star+(b.star-a.star)*t,lamp:a.lamp+(b.lamp-a.lamp)*t}}
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
function draw(t,h){
 if(!A)return;const k=h.toFixed(3);if(k!==key){light(h);key=k}
 const ph=t/LOOP*TAU,br=t/12*TAU,S=A.sky.ix,M=A.hill.ix,G=A.land.ix,T=A.tree.ix,D=A.still.ix,put=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<W&&y<H)out[y*W+x]=c};
 for(let i=0;i<W*H;i++)out[i]=S[i]?lit.sky[S[i]]:M[i]?lit.hill[M[i]]:G[i]?lit.land[G[i]]:lit.river[1];
 if(lit.star>.02)for(const[x,y,p]of stars){const s=S[y*W+x];if(s)put(x,y,pack(mix(lit.skyc[s],[255,250,225],lit.star*(.45+.5*Math.sin(ph*(1+(p*3|0))+p*20)))))}
 // two birds far off, as in the photo, on a slow round
 {const bx=348+34*Math.sin(ph),by=60+5*Math.sin(ph*2),f=Math.floor(t*5)%8;[[0,0,0],[15,-5,3]].forEach(([x,y,o])=>{const s=[0,1,0,2,0,0,0,0][(f+o)%8];for(const[i,j]of BIRD[s])put(bx+x+i,by+y+j,lit.bird)})}
 // water: the stony bed shows through; fine bright lines of light wander over it, drifting gently downstream
 const RX=A.river.ix;for(const f of flow)out[f[0]]=lit.river[f[4]];
 for(let n=0;n<flow.length;n++){const[,u,v,w]=flow[n],s=Math.max(1.2,w*.125);
  net[flow[n][0]]=.55*noise(N1,u*.5-t*.5,v*s)+.45*noise(N2,u*.75-t*.5+7,v*s*1.3+9)+.03*Math.sin(ph*2+u*.9+v*4)}
 for(const[i,u,v,w]of flow){const a=net[i],b=RX[i+1]?net[i+1]:a,c=RX[i+W]?net[i+W]:a,L=w>14?LINES:FEW;let hit=0;for(const q of L)if((a<q)!==(b<q)||(a<q)!==(c<q)){hit=q;break}
  if(!hit||(w<=14&&Math.sin(u*3.1)>.2))continue;const near=Math.abs(Math.sin(u*1.3+v*6+ph));out[i]=lit.net[hit===.5?(v<.4?2:near>.62&&w>14?0:1):2]}
 // a thin white lap of foam wherever water meets a rock or the bank
 for(const[i,u,,w]of flow){if(w<6)continue;const r=D[i-W]||D[i-1]||D[i+1]||D[i+W],e=r||!RX[i-W];if(e&&Math.sin(u*2.3+ph*2)+Math.sin(u*1.1-ph+1)>(r?-.35:.9))out[i]=lit.net[0]}
 // grass: gusts bend it and run over it as a lighter band; reeds at the water's edge bend most
 for(let y=174;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,reed=x>276&&x<385&&y>228,reach=reed?1.15*(1-(y-228)/60)+.25:y<196?0:.62,w=Math.sin(x*.036+y*.05-br+Math.sin(x*.012+br)*.8);
  if(D[i]&&!reed)continue;const d=Math.round(reach*(w*.8+.2*Math.sin(br*2+x*.23+y*.1))),j=y*W+clamp(x-d,0,W-1);let g=G[j]&&!D[j]?G[j]:0;
  if(!g){if(!G[i]||A.river.ix[i])continue;g=G[i]}else if(A.river.ix[i]&&!reed)continue;
  out[i]=lit.land[g]}
 for(let i=0;i<W*H;i++){if(D[i])out[i]=lit.still[D[i]];if(A.trunk.ix[i])out[i]=lit.trunk[A.trunk.ix[i]]}
 // trees lean from the root; clusters of leaves flicker as the wind turns them
 for(let y=104;y<196;y++)for(let x=0;x<W;x++){const h_=clamp((BASE[x]-y)/60,0,1),d=Math.round(.95*h_*Math.sin(br-x*.018)),e=0;let v=T[clamp(y+e,0,H-1)*W+clamp(x-d,0,W-1)];if(!v)continue;
  out[y*W+x]=lit.tree[v]}
 // park lamps come on towards evening
 if(lit.lamp>.02)for(const[lx,ly]of LAMPS)for(let y=ly-14;y<=ly+14;y++)for(let x=lx-16;x<=lx+16;x++){const r=Math.hypot(x-lx,(y-ly)*1.15)/15;if(r>=1||x<0||x>=W)continue;const m=Math.floor((1-r)**2*8*lit.lamp+BAY[(y&3)*4+(x&3)])/8*.85;if(m<=0)continue;const i=y*W+x,c=out[i],s=(v,k)=>255-(255-v)*(1-k*m);out[i]=pack([s(c&255,1),s(c>>8&255,.78),s(c>>16&255,.4)])}
 // leaves let go of the trees
 for(const l of leaves){const u=((t/12+l.p)%1+1)%1,x=l.x-(l.near?46:12)*u+Math.sin(ph+l.s)*(l.near?4:2),y=l.y+l.drop*u,f=Math.sin(ph*2+l.s*3)>0;if(u<.04||u>.96)continue;const c=pack(lit.ld(l.c));put(x,y,c);if(l.near||f)put(x+1,y+(f?0:-1),c);if(l.near&&f)put(x+2,y,c);if(l.near&&!f)put(x,y+1,c)}
 cx.putImageData(img,0,0)}
Promise.all(Object.keys(LAYERS).map(k=>load(LAYERS[k]).then(v=>[k,v]))).then(all=>{A=Object.fromEntries(all);survey(A.river.ix);
 const chain=(P,list)=>{const o=P.map(()=>0),find=c=>P.findIndex((p,i)=>i&&far(p,c)<6);for(const l of list){const h=l.map(hex);for(let n=0;n<h.length-1;n++){const a=find(h[n]),b=find(h[n+1]);if(a>0&&b>0)o[a]=b}}return o};
 A.up=chain(A.land.pal,[['#4a8a40','#74b043','#9fce4b','#c6e25b','#e6f07e']]);
 A.leafUp=chain(A.tree.pal,[["#1d4d42", "#2a6c47", "#3f8c4a", "#63ab4d", "#95c955", "#c9e56b"], ["#465a30", "#667a33", "#8b9a38", "#b0b843", "#d3d653", "#f1ee85"], ["#7a4f22", "#a06e24", "#c79030", "#e6b13a", "#f7d154", "#ffec94"], ["#6b2f2e", "#94432f", "#bd5c32", "#de7f3b", "#f3a857", "#fdd08a"], ["#1c4a4c", "#276459", "#3a8063", "#559c69", "#80b970", "#b3d87f"]]);
 A.rock=A.land.pal.map(c=>!!c&&(far(c,hex('#d9c39a'))<8||far(c,hex('#8f7d72'))<8));draw(t,hour)});
const tick=now=>{raf=requestAnimationFrame(tick);acc+=Math.min(.2,(now-last)/1000);last=now;if(acc<1/15)return;t+=acc;acc=0;draw(t,hour)};
return {
 track:DAY.map(([h,k])=>[h,LOOK[k].sky?LOOK[k].sky[2]:'#429ae3']),
 setHour(h){hour=h;draw(t,hour)},
 show(on,still){cancelAnimationFrame(raf);if(on){draw(t,hour);if(!still){last=performance.now();raf=requestAnimationFrame(tick)}}}
};
}
