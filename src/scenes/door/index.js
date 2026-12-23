import './style.css'
import sky from './sky.png'
import land from './land.png'
import door from './door.png'
import vine from './vine.png'

export default function(el){
el.innerHTML=`<canvas id="door" width="480" height="270" role="img" aria-label="草原中央立著一扇爬著藤蔓的白色木門，後方是高聳的白雲與藍天"></canvas>`;
let hour=12,t=2,last=0,acc=0,raf=0;
const W=480,H=270,LOOP=8,TAU=Math.PI*2,cv=el.querySelector('#door'),cx=cv.getContext('2d'),img=cx.createImageData(W,H),out=new Uint32Array(img.data.buffer);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const pack=c=>(255<<24|Math.round(clamp(c[2],0,255))<<16|Math.round(clamp(c[1],0,255))<<8|Math.round(clamp(c[0],0,255)))>>>0;
let seed=11;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
/* time of day: the sky is remapped from deep blue to cloud white, the ground is tinted */
const AT=[27,39,69,159,207,255];
const LOOK={
 night:{sky:['#0a1440','#10205a','#1d3470','#3a5088','#51699e','#7a8fbe'],land:'#5468ac',door:'#93a3d8',star:1,glow:1},
 dawn:{sky:['#6c86d4','#8c9adb','#bfaedc','#e9bfd0','#fcd6ca','#fff3e0'],land:'#e0c8dc',door:'#f8e2e4',star:0,glow:.25},
 day:{sky:null,land:'#ffffff',door:'#ffffff',star:0,glow:0},
 sunset:{sky:['#4b62bd','#7a76c0','#c9869f','#e79aa0','#ffbd94','#ffe6c0'],land:'#f3b79c',door:'#ffdcc0',star:0,glow:.35},
 dusk:{sky:['#1f2a70','#2f3680','#574a94','#8c689f','#b283ac','#dba5b8'],land:'#8a7cbc',door:'#bdaedd',star:.5,glow:.8}};
const DAY=[[0,'night'],[4.8,'night'],[5.9,'dawn'],[7.5,'day'],[15.8,'day'],[17.4,'sunset'],[18.5,'dusk'],[19.6,'night'],[24,'night']];
const air=(c,l)=>{if(!l.sky)return c;let i=0;while(i<4&&c[0]>AT[i+1])i++;return mix(hex(l.sky[i]),hex(l.sky[i+1]),clamp((c[0]-AT[i])/(AT[i+1]-AT[i]),0,1))};
/* layers become colour indexes, 0 = empty, so a whole layer can be recoloured at once */
const load=src=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(m,0,0);const p=g.getImageData(0,0,W,H).data,ix=new Uint16Array(W*H),pal=[null],seen=new Map();
 for(let i=0;i<W*H;i++){if(p[i*4+3]<128)continue;const k=p[i*4]<<16|p[i*4+1]<<8|p[i*4+2];let n=seen.get(k);if(!n){n=pal.length;seen.set(k,n);pal.push([p[i*4],p[i*4+1],p[i*4+2]])}ix[i]=n}ok({ix,pal})};m.onerror=no;m.src=src});
const BIRD=[[[0,1],[1,0],[2,0],[3,1],[4,0],[5,0],[6,1]],[[0,0],[1,0],[2,1],[3,1],[4,1],[5,0],[6,0]],[[0,2],[1,1],[2,0],[3,0],[4,0],[5,1],[6,2]]];
const PET=[[[0,0],[1,0],[1,1],[2,1],[3,1],[3,2],[4,2]],[[0,0],[1,0],[2,0],[1,1],[2,1],[3,1]],[[0,1],[1,0],[1,1],[2,0]],[[0,0],[1,0]]];
const petals=[...Array(20)].map((_,i)=>[R()*(W+30),12+R()*215,R(),3+R()*8,i%4]),stars=[...Array(80)].map(()=>[R()*W|0,R()*130|0,R()]);
let A=null,lit=null,key='';
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
function light(h){let i=0;while(i<DAY.length-2&&h>=DAY[i+1][0])i++;const a=LOOK[DAY[i][1]],b=LOOK[DAY[i+1][1]];let t=(h-DAY[i][0])/(DAY[i+1][0]-DAY[i][0]);t=t*t*(3-2*t);
 const mul=n=>{const m=mix(hex(a[n]),hex(b[n]),t);return c=>c.map((v,j)=>v*m[j]/255)},sk=c=>mix(air(c,a),air(c,b),t),ld=mul('land'),dr=mul('door'),lut=(p,f)=>Uint32Array.from(p,(c,j)=>j?pack(f(c)):0);
 lit={tint:c=>mix(ld(c),dr(c),.6),sky:lut(A.sky.pal,sk),land:lut(A.land.pal,ld),door:lut(A.door.pal,dr),vine:lut(A.vine.pal,ld),pet:pack(mix(sk([207,237,243]),[255,255,255],.15)),bird:pack(sk([255,255,243])),skyc:A.sky.pal.map(c=>c&&sk(c)),star:a.star+(b.star-a.star)*t,glow:a.glow+(b.glow-a.glow)*t}}
function draw(t,h){
 if(!A)return;const k=h.toFixed(3);if(k!==key){light(h);key=k}
 const ph=t/LOOP*TAU,S=A.sky.ix,G=A.land.ix,D=A.door.ix,V=A.vine.ix,put=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<W&&y<H)out[y*W+x]=c};
 // sky and clouds hold still; only the wind near the ground moves
 for(let i=0;i<W*H;i++)out[i]=lit.sky[S[i]];
 if(lit.star>.02)for(const[x,y,p]of stars){const c=A.sky.pal[S[y*W+x]];if(c&&c[0]<90)put(x,y,pack(mix(lit.skyc[S[y*W+x]],[255,250,225],lit.star*(.5+.5*Math.sin(ph*(1+(p*3|0))+p*20)))))}
 // birds
 {const bx=296+Math.round(16*Math.sin(ph)),by=62+Math.round(3*Math.sin(ph*2)),f=Math.floor(t*5)%8;[[0,0,0],[13,5,2],[-9,8,5]].forEach(([x,y,o])=>{const s=[0,1,0,2,0,0,0,0][(f+o)%8];for(const[i,j]of BIRD[s])put(bx+x+i,by+y+j,lit.bird)})}
 // meadow: gusts bend the grass and run over it as a lighter band
 for(let y=165;y<H;y++){const fg=clamp((y-228)/14,0,1),reach=y<184?0:fg?(1+1.9*(H-y)/42)*fg+.5*(1-fg):.75;for(let x=0;x<W;x++){const i=y*W+x,own=G[i];
  const w=Math.sin(x*.034+y*.055-ph*2+Math.sin(x*.011+ph)*1.3);let d=reach?Math.round(reach*(w*.75+.25*Math.sin(ph*3+x*.21+y*.09))):0,g=G[y*W+clamp(x-d,0,W-1)];
  if(A.still[own]||A.still[g])g=own;if(!g)continue;if(w>.8&&y>184&&y<246)g=A.up[g]||g;out[i]=lit.land[g]}}
 // the door stands still, its creepers do not
 for(let i=0;i<W*H;i++)if(D[i])out[i]=lit.door[D[i]];
 if(lit.glow>.02){const pu=.9+.1*Math.sin(ph*2);for(let y=34;y<250;y++)for(let x=130;x<350;x++){const X=Math.max(0,Math.abs(x-239.5)-24),Y=y<100?100-y:y>190?(y-190)*1.5:0,a=(1-Math.hypot(X,Y)/62)*pu;if(a<=0)continue;const m=Math.floor(a*a*7*lit.glow+BAY[(y&3)*4+(x&3)])/7*(D[y*W+x]?.26:.55);if(m<=0)continue;const i=y*W+x,c=out[i],s=(v,w)=>255-(255-v)*(1-w*m);out[i]=pack([s(c&255,1),s(c>>8&255,.8),s(c>>16&255,.42)])}}
 for(let y=80;y<205;y++)for(let x=195;x<290;x++){const d=Math.round(1.1*Math.sin(ph*2+y*.12+x*.16)),e=y<120?Math.round(.8*Math.sin(ph*2+x*.3)):0,v=V[(y+e)*W+x-d];if(v)out[y*W+x]=lit.vine[v]}
 for(const[x,y,p,am,s]of petals){const X=(x+t/LOOP*(W+30))%(W+30)-15,Y=y+X*.06+Math.sin(ph*2+p*9)*am,f=Math.sin(ph*4+p*20)>0;for(const[i,j]of PET[s])put(X+i,Y+(f?j:2-j),lit.pet)}
 cx.putImageData(img,0,0)}
const LAYERS={sky,land,door,vine};
Promise.all(Object.keys(LAYERS).map(k=>load(LAYERS[k]).then(v=>[k,v]))).then(all=>{A=Object.fromEntries(all);
 const chain=['#a5d53f','#c9e751','#dbed63','#edf369'].map(hex),far=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]),P=A.land.pal,find=c=>{let b=1;for(let i=2;i<P.length;i++)if(far(P[i],c)<far(P[b],c))b=i;return b};
 A.up=P.map(c=>{if(!c)return 0;const n=chain.findIndex(q=>far(q,c)<34);return n<0||n>2?0:find(chain[n+1])});
 A.still=P.map(c=>c&&c[0]>225&&c[1]<242&&c[1]>195&&c[2]>140&&c[2]<200); // the sandy path
 A.still[0]=false;A.dark=P.map(c=>!!c&&c[0]<110&&c[1]<140);draw(t,hour)});
const tick=now=>{raf=requestAnimationFrame(tick);acc+=Math.min(.2,(now-last)/1000);last=now;if(acc<1/15)return;t+=acc;acc=0;draw(t,hour)};
return {
 track:DAY.map(([h,k])=>[h,LOOK[k].sky?LOOK[k].sky[2]:'#279fcf']),
 setHour(h){hour=h;draw(t,hour)},
 show(on,still){cancelAnimationFrame(raf);if(on){draw(t,hour);if(!still){last=performance.now();raf=requestAnimationFrame(tick)}}}
};
}
