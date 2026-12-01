/* art.js — illustrations pixel art des cartes hors biathlètes (sites, pays, événements, équipement, surprises).
   window.CardArt.render(card) -> {bg, fg} : deux data URL PNG 40x36 (bg opaque, fg transparent avec contour 1px). */
(function(){
'use strict';
const W=40,H=36,OUT='#141823';
const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function shade(hex,amt){if(hex.length===4)hex='#'+hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3];const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;
  const f=amt<0?0:255,p=Math.abs(amt);r=Math.round((f-r)*p)+r;g=Math.round((f-g)*p)+g;b=Math.round((f-b)*p)+b;
  return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
const RI={c:0,u:1,r:2,e:3,l:4};
const SNOW='#eef4fb',SN2='#c9d8ea',DK='#0b0f16',SKIN='#f6d3b8',WOOD='#8a5a34',WOODD='#5e3b22',RED='#d22a2a',YEL='#f2c230',STEEL='#8a96a8',STEELD='#5b6b82';

/* ---------- grille ---------- */
function mk(defF){
  const g=new Array(W*H).fill(null),fig=new Uint8Array(W*H);
  const o={g,fig};
  o.set=(x,y,c,f)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const i=y*W+x,old=fig[i];g[i]=c;fig[i]=(c===null)?0:((f===undefined?defF:f)?1:(old?1:0))};
  o.get=(x,y)=>(x<0||y<0||x>=W||y>=H)?null:g[y*W+x];
  o.rect=(x,y,w,h,c,f)=>{x=Math.round(x);y=Math.round(y);for(let j=0;j<h;j++)for(let i=0;i<w;i++)o.set(x+i,y+j,c,f)};
  o.disc=(cx,cy,r,c,f)=>{for(let y=Math.floor(cy-r-1);y<=cy+r+1;y++)for(let x=Math.floor(cx-r-1);x<=cx+r+1;x++){if(Math.hypot(x-cx,y-cy)<=r+.4)o.set(x,y,c,f)}};
  o.ring=(cx,cy,r,th,c,f)=>{for(let y=Math.floor(cy-r-1);y<=cy+r+1;y++)for(let x=Math.floor(cx-r-1);x<=cx+r+1;x++){const d=Math.hypot(x-cx,y-cy);if(d<=r+.4&&d>r-th+.4)o.set(x,y,c,f)}};
  o.ell=(cx,cy,rx,ry,c,f)=>{for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){const a=(x-cx)/(rx+.3),b=(y-cy)/(ry+.3);if(a*a+b*b<=1)o.set(x,y,c,f)}};
  o.line=(x0,y0,x1,y1,c,th,f)=>{th=th||1;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)*2,off=Math.floor((th-1)/2);
    for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=0;a<th;a++)for(let b=0;b<th;b++)o.set(x+a-off,y+b-off,c,f)}};
  o.poly=(pts,c,f)=>{let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;pts.forEach(p=>{y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0])});
    for(let y=Math.floor(y0);y<=Math.ceil(y1);y++)for(let x=Math.floor(x0);x<=Math.ceil(x1);x++){let ins=false;
      for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])ins=!ins}
      if(ins)o.set(x,y,c,f)}};
  o.outline=()=>{const add=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(fig[y*W+x])continue;
    const F=(a,b)=>!(a<0||b<0||a>=W||b>=H)&&fig[b*W+a]===1;
    if(F(x+1,y)||F(x-1,y)||F(x,y+1)||F(x,y-1))add.push([x,y])}
    add.forEach(([x,y])=>{g[y*W+x]=OUT;fig[y*W+x]=0})};
  o.url=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const ctx=c.getContext('2d');
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=g[y*W+x];if(v){ctx.fillStyle=v;ctx.fillRect(x,y,1,1)}}return c.toDataURL('image/png')};
  return o;
}
const dith=(x,y,t)=>t*16>BAYER[y&3][x&3];
function gradient(G,y0,y1,cols,x0,x1){x0=x0||0;x1=x1===undefined?W:x1;const n=cols.length;
  for(let y=y0;y<y1;y++){const t=(y-y0)/Math.max(1,y1-y0-1)*(n-1),i=Math.min(n-2,Math.floor(t)),f=t-i;
    for(let x=x0;x<x1;x++)G.set(x,y,dith(x,y,f)?cols[i+1]:cols[i])}}

/* ---------- drapeaux ---------- */
const FLAGC={};
function flagCells(nat){
  if(FLAGC[nat])return FLAGC[nat];
  const Wf=12,Hf=8,a=new Array(Wf*Hf).fill('#888');
  const fill=(x0,y0,x1,y1,c)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)a[y*Wf+x]=c};
  const cross=(bg,c,inner)=>{fill(0,0,Wf,Hf,bg);fill(3,0,6,Hf,c);fill(0,2,Wf,5,c);if(inner){fill(4,0,5,Hf,inner);fill(0,3,Wf,4,inner)}};
  switch(nat){
    case 'NOR':cross('#c8102e','#ffffff','#0b2a5b');break;
    case 'SWE':cross('#1662b5','#f6cf2a');break;
    case 'FIN':cross('#ffffff','#123e8a');break;
    case 'FRA':fill(0,0,4,Hf,'#1f4fbf');fill(4,0,8,Hf,'#fff');fill(8,0,Wf,Hf,'#e1262d');break;
    case 'ITA':fill(0,0,4,Hf,'#1d8f4a');fill(4,0,8,Hf,'#fff');fill(8,0,Wf,Hf,'#e1262d');break;
    case 'GER':fill(0,0,Wf,3,'#1b1b1f');fill(0,3,Wf,5,'#d22a2a');fill(0,5,Wf,Hf,'#f2c230');break;
    case 'AUT':fill(0,0,Wf,Hf,'#d42e3a');fill(0,3,Wf,5,'#fff');break;
    case 'SLO':fill(0,0,Wf,3,'#fff');fill(0,3,Wf,5,'#2a5bc4');fill(0,5,Wf,Hf,'#d42e3a');a[2*Wf+2]='#2a5bc4';a[2*Wf+3]='#2a5bc4';break;
    case 'SUI':fill(0,0,Wf,Hf,'#d9232f');fill(5,1,7,7,'#fff');fill(3,3,9,5,'#fff');break;
    case 'CZE':fill(0,0,Wf,4,'#fff');fill(0,4,Wf,Hf,'#d7262e');for(let y=0;y<Hf;y++){const w=y<4?y+1:Hf-y;fill(0,y,w+1,y+1,'#1b4ea0')}break;
    case 'USA':for(let y=0;y<Hf;y++)fill(0,y,Wf,y+1,y%2?'#fff':'#c62b3a');fill(0,0,5,4,'#14285a');a[1*Wf+1]='#fff';a[1*Wf+3]='#fff';a[2*Wf+2]='#fff';break;
    case 'CAN':fill(0,0,3,Hf,'#d3202f');fill(3,0,9,Hf,'#fff');fill(9,0,Wf,Hf,'#d3202f');fill(5,2,7,6,'#d3202f');fill(4,3,8,5,'#d3202f');break;
  }
  return FLAGC[nat]=a;
}
function drawFlag(G,x,y,w,h,nat,wave,ph){
  const a=flagCells(nat);
  for(let i=0;i<w;i++){const dy=wave?Math.round(Math.sin(i*.5+(ph||0))*wave):0,sh=wave?Math.cos(i*.5+(ph||0)):0;
    for(let j=0;j<h;j++){let c=a[Math.floor(j*8/h)*12+Math.floor(i*12/w)];if(sh>.55)c=shade(c,-.14);G.set(x+i,y+j+dy,c)}}
}
function mast(G,x,yTop,yBot,nat,w,h,wave){
  G.rect(x,yTop,1,yBot-yTop+1,'#d5dde8');G.rect(x-1,yTop-1,3,1,YEL);
  drawFlag(G,x+1,yTop+1,w,h,nat,wave===undefined?.7:wave,0);
}

/* ---------- palettes ---------- */
const P0={t:'#6fa8dc',b:'#d6e9f7',m:'#6c86ad',a:'#3d6fb6'};
const NATP={
 NOR:{t:'#4f86c6',b:'#bcd7ee',m:'#5f7ea8',a:'#c8102e'},FRA:{t:'#3e78c9',b:'#c6defa',m:'#6384b8',a:'#1f4fbf'},
 GER:{t:'#8497ad',b:'#d5dde6',m:'#5d6b7c',a:'#d22a2a'},SWE:{t:'#4a8fd1',b:'#f2e3a0',m:'#5d86b0',a:'#f6cf2a'},
 FIN:{t:'#8fc2e8',b:'#e8f3fb',m:'#7a9fc0',a:'#123e8a'},ITA:{t:'#5fa2d6',b:'#f6d9c0',m:'#a88a98',a:'#1d8f4a'},
 AUT:{t:'#5a93cc',b:'#dbe9f5',m:'#6f89a8',a:'#d42e3a'},SUI:{t:'#4a8fd6',b:'#d8ecfa',m:'#7390b4',a:'#d9232f'},
 CZE:{t:'#5e8cc4',b:'#e6d8d0',m:'#7a8aa0',a:'#1b4ea0'},SLO:{t:'#4d9fc9',b:'#cfe9ea',m:'#4f7a74',a:'#2a5bc4'},
 USA:{t:'#3f7fd0',b:'#f0dcc8',m:'#a8806e',a:'#c62b3a'},CAN:{t:'#6aa4d4',b:'#e6eef5',m:'#6a7f9a',a:'#d3202f'}};
const GROUNDC=[SNOW,SNOW,SNOW,'#bfcbea','#ffe2cc'];

/* ---------- briques de décor ---------- */
function mtnFn(R,y0,amp){const p1=R()*6.28,p2=R()*6.28,f1=.17+R()*.08,f2=.38+R()*.15;
  return x=>y0-amp*Math.abs(Math.sin(x*f1+p1))-amp*.5*Math.abs(Math.sin(x*f2+p2))}
function peakFn(y0,list,slope){return x=>{let m=0;list.forEach(([px,h])=>{m=Math.max(m,h-Math.abs(x-px)*slope)});return y0-m}}
function ridge(G,fn,col,o){o=o||{};const sc=o.snow||'#f4f8fc',sl=o.snowLine===undefined?15:o.snowLine,dk=shade(col,-.22);
  for(let x=0;x<W;x++){const top=Math.round(fn(x)),sl2=fn(x+1)-fn(x-1);
    for(let y=Math.max(0,top);y<H;y++){let c=sl2>0?col:dk;
      if(top<sl){const d=Math.max(1,Math.round((sl-top)*.55)+1);if(y<top+d||(y===top+d&&dith(x,y,.5)))c=sl2>0?sc:'#d7e3f1'}
      G.set(x,y,c)}}}
function fir(G,x,by,h,col,snow){const dk=shade(col,-.25);
  for(let k=0;k<h;k++){const w=Math.floor(k*.55)+(k>0?0:0),y=by-h+k;for(let dx=-w;dx<=w;dx++)G.set(x+dx,y,(dx>0&&k%2)?dk:col);
    if(snow&&k%3===0)for(let dx=-w;dx<=Math.min(w,1);dx++)G.set(x+dx,y,snow)}
  G.set(x,by,WOODD);}
function firs(G,R,by,hmin,hmax,col,step,snow){for(let x=-1;x<W+2;x+=step+Math.floor(R()*2)){fir(G,x,by-Math.floor(R()*2),hmin+Math.floor(R()*(hmax-hmin+1)),col,snow===undefined?'#e8f0f8':snow)}}
function ground(G,R,y,ri){const gc=GROUNDC[ri],g2=shade(gc,-.07),g3=shade(gc,-.14);
  for(let j=y;j<H;j++)for(let x=0;x<W;x++){G.set(x,j,j===y&&x%5===0?g3:(j>y+2&&dith(x,j,.1+((j-y)%5)*.04)&&(x+j)%3===0?g2:gc))}
  for(let x=0;x<W;x++){const yy=y+3+Math.round(Math.sin(x*.22)*1.2);G.set(x,yy,g2);G.set(x,yy+3,g2)}}
function lake(G,y0,y1,c1,c2,R){for(let y=y0;y<y1;y++)for(let x=0;x<W;x++)G.set(x,y,dith(x,y,(y-y0)/(y1-y0))?c2:c1);
  for(let i=0;i<7;i++){const x=Math.floor(R()*W),y=y0+1+Math.floor(R()*(y1-y0-1));G.rect(x,y,2+Math.floor(R()*3),1,'#ffffff',0)}}
function targets(G,x,y,n){G.rect(x,y,n*3+1,4,DK);for(let i=0;i<n;i++)G.rect(x+1+i*3,y+1,2,2,i%2?'#f3f7fc':'#f3f7fc')}
function stand(G,R,x,y,w,h,col){G.rect(x,y,w,h,col);G.rect(x-1,y-1,w+2,1,shade(col,.25));
  const cs=['#d22a2a','#f2c230','#2a5bc4','#ffffff','#1d8f4a','#e8794a'];
  for(let j=y+1;j<y+h-1;j+=2)for(let i=x+1;i<x+w-1;i+=2)G.set(i,j,cs[Math.floor(R()*cs.length)])}
function house(G,x,y,w,h,wall,roof,o){o=o||{};const rh=o.rh||Math.ceil(w/3),sn=o.snow||'#f4f8fc';
  G.rect(x,y,w,h,wall);G.rect(x,y,w,1,shade(wall,.15));
  for(let k=0;k<rh;k++){const ins=Math.floor((rh-1-k)*(w/2+1)/rh),xx=x-1+ins,ww=w+2-ins*2;
    if(k===rh-1)G.rect(xx,y-rh+k,ww,1,roof);else{G.rect(xx,y-rh+k,ww,1,sn);G.set(xx,y-rh+k,roof);G.set(xx+ww-1,y-rh+k,roof)}}
  if(!o.nowin)for(let wx=x+2;wx<x+w-2;wx+=4)G.rect(wx,y+2,2,2,o.win||'#ffe08a');
  if(!o.nodoor)G.rect(x+Math.floor(w/2)-1,y+h-3,2,3,WOODD)}
function flame(G,cx,by,h,w){G.poly([[cx,by-h],[cx+w,by-h*.45],[cx+w*.6,by],[cx-w*.6,by],[cx-w,by-h*.45]],'#e8452a');
  G.poly([[cx,by-h*.8],[cx+w*.6,by-h*.4],[cx+w*.35,by],[cx-w*.35,by],[cx-w*.6,by-h*.4]],'#ff9a2a');
  G.poly([[cx,by-h*.45],[cx+w*.3,by-h*.2],[cx+w*.2,by],[cx-w*.2,by],[cx-w*.3,by-h*.2]],'#ffe08a')}
function sparkle(G,x,y,c,big){G.set(x,y,c);if(big){G.set(x-1,y,c);G.set(x+1,y,c);G.set(x,y-1,c);G.set(x,y+1,c)}}
function skier(G,x,y,o){const s=o.s||1,d=o.d||1,suit=o.suit||RED,hat=o.hat||suit,pants=o.pants||'#2b3140',ski=o.ski||STEELD;
  const Rr=(a,b,w,h,c)=>G.rect(d>0?x+a*s:x-(a+w)*s+s,y+b*s,w*s,h*s,c);
  const px=(a,b)=>x+d*a*s+(d<0?s-1:0);
  if(o.pole!==false){G.line(px(5,-7),y-7*s,px(-3,0),y,STEEL);}
  Rr(-5,0,11,1,ski);Rr(6,-1,1,1,ski);
  Rr(-2,-4,2,4,shade(pants,.1));Rr(0,-4,3,4,pants);Rr(-1,-5,4,1,pants);
  Rr(0,-9,4,5,suit);Rr(0,-9,1,5,shade(suit,-.2));
  Rr(1,-8,2,2,'#f3f7fc');
  Rr(3,-12,3,3,SKIN);Rr(2,-13,4,2,hat);Rr(5,-11,1,1,DK);
  Rr(3,-8,3,1,suit);Rr(5,-8,1,1,'#f3f7fc');
  if(o.rifle){const a=px(-2,0);G.line(px(-1,-10),y-10*s,px(4,-4),y-4*s,WOODD,Math.max(1,s>1?2:1));}}
function tiny(G,x,y,col,d){G.rect(x-1,y,5,1,DK,0);G.rect(x,y-2,2,2,'#2b3140',0);G.rect(x,y-5,2,3,col,0);G.rect(x,y-7,2,2,SKIN,0);G.set(x+1,y-7,hat0(col),0);G.set(x+2,y-4,col,0);G.set(x+3,y-3,STEEL,0)}
function hat0(c){return shade(c,-.3)}
function person(G,cx,by,o){const f=o.female,suit=o.suit,hair=o.hair;
  G.rect(cx-4,by,9,1,STEELD);
  G.rect(cx-2,by-6,2,6,'#2b3140');G.rect(cx,by-6,2,6,'#2b3140');
  if(f){G.rect(cx-2,by-13,5,7,suit);G.rect(cx-3,by-8,7,2,suit);G.rect(cx-3,by-12,1,5,suit);G.rect(cx+3,by-12,1,5,suit);G.rect(cx-1,by-12,3,2,'#f3f7fc')}
  else{G.rect(cx-3,by-13,6,7,suit);G.rect(cx-4,by-12,1,6,suit);G.rect(cx+3,by-12,1,6,suit);G.rect(cx-1,by-12,3,2,'#f3f7fc')}
  G.rect(cx-2,by-17,4,4,SKIN);G.rect(cx-1,by-15,1,1,DK);G.rect(cx+1,by-15,1,1,DK);
  G.rect(cx-2,by-19,4,2,hair);
  if(f){G.rect(cx-3,by-18,1,4,hair);G.rect(cx+2,by-18,1,3,hair);G.rect(cx+3,by-17,1,5,hair);G.set(cx+3,by-12,'#d22a2a')}
  else G.rect(cx-3,by-18,1,2,hair)}

/* ---------- ciel / paysage ---------- */
function cloud(G,x,y,w,col){G.ell(x,y,w/2,1.6,col,0);G.ell(x-w/4,y-1,w/4,1.5,col,0);G.rect(x-w/2+1,y+1,w-2,1,col,0)}
function skyG(G,R,ri,p){
  let cols;
  if(ri===3)cols=['#120f33','#1b1640','#2b2a6a','#3b4a8a'];
  else if(ri===4)cols=['#4a3470','#9a4f8c','#e8794a','#ffd27a'];
  else cols=ri===2?[shade(p.t,-.14),p.t,p.b]:ri===1?[p.t,shade(p.t,.2),p.b]:[shade(p.t,.12),shade(p.b,-.03),p.b];
  gradient(G,0,29,cols);
  if(ri===3){
    for(let x=0;x<W;x++){const yc=6+Math.sin(x*.35+R()*.3)*2.5+Math.sin(x*.12)*2;
      for(let k=0;k<5;k++){const y=Math.round(yc+k);if((x+k)%3!==0||k<3)G.set(x,y,k<2?'#7dffc4':(k<4?'#5fd1b0':'#8b5fd6'))}}
    for(let i=0;i<10;i++)G.set(R()*W,R()*16,'#ffffff');
    G.set(33,3,'#fff');G.set(32,3,'#bfe6ff');G.set(34,3,'#bfe6ff');G.set(33,2,'#bfe6ff');G.set(33,4,'#bfe6ff');
  }
  if(ri===4){const cx=R()<.5?8:31,cy=15;
    for(let y=0;y<29;y++)for(let x=0;x<W;x++){const d=Math.hypot(x-cx,y-cy);if(d<9&&d>=5&&dith(x,y,(9-d)/9*.55))G.set(x,y,'#ffc07a');if(d<5)G.set(x,y,d<3.5?'#fff3c0':'#ffe08a')}
    for(let y=17;y<19;y++)for(let x=cx-9;x<=cx+9;x++)if(dith(x,y,.4))G.set(x,y,'#ffb36a')}
  if(ri>=1){const n=ri===1?1:ri===2?2:3,cc=ri===3?'#4a4590':ri===4?'#ffb08a':'#ffffff';
    for(let i=0;i<n;i++){cloud(G,Math.floor(4+R()*32),Math.floor(4+R()*10),8+Math.floor(R()*5),cc)}}
}
function land(G,R,ri,p,o){o=o||{};skyG(G,R,ri,p);
  const far=ri===3?'#2b3566':ri===4?'#9a4f5c':p.m;
  if(ri>=2&&!o.nofar2)ridge(G,mtnFn(R,22,6),shade(far,.2),{snowLine:16});
  ridge(G,o.fn||mtnFn(R,o.ry||26,o.amp||10),o.col||far,{snowLine:o.sl||17,snow:o.snow});
  if(o.mid)o.mid(G);
  if(!o.nofirs)firs(G,R,28,3,5,ri===3?'#142a2a':ri===4?'#3a2f4a':'#1f4a3a',3);
  ground(G,R,28,ri);
  if(o.post)o.post(G);
  if(ri>=2){ // guirlande de fanions
    const cs=['#d22a2a','#f2c230','#2a5bc4','#ffffff','#1d8f4a'];
    for(let x=0;x<W;x++){const y=25+Math.round(Math.sin(x*.4)*1.2);if(ri>=3||x%2===0)G.set(x,y,cs[(x>>1)%5]);if(ri>=3&&x%4===0)G.set(x,y+1,cs[(x>>1)%5])}}
  if(ri===4){for(let i=0;i<8;i++)G.set(2+R()*36,29+R()*6,'#fff0b0')}
}
function finish(G,R,ri,night){const n=[3,6,10,16,24][ri];
  for(let i=0;i<n;i++){const x=Math.floor(R()*W),y=Math.floor(R()*(H-3));
    G.set(x,y,ri===4?'#fff0b0':ri===3&&y<20?'#bfe6ff':'#ffffff');if(ri>=3&&i%5===0)sparkle(G,x,y,'#ffffff',true)}}
function glow(G,R,ri,tintO){
  const B=[['#dde9f5','#f3f7fc'],['#cfe9e6','#eef7f4'],['#9fbfe8','#dbe8f8'],['#2b2560','#5a46a0'],['#8a4a5c','#ffcf7a']][ri];
  const T=['#ffffff','#f4fffb','#eaf3ff','#b9a0f0','#fff1b0'][ri];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=y/(H-1);G.set(x,y,dith(x,y,t)?B[1]:B[0])}
  const cx=20,cy=17;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-cx)*.85,y-cy);const t=Math.max(0,1-d/21);if(t>0&&dith(x,y,t*.95))G.set(x,y,T)}
  if(ri>=3){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=Math.atan2(y-cy,x-cx),d=Math.hypot(x-cx,y-cy);if(d>9&&Math.floor((a+3.1416)*6/3.1416)%2===0&&dith(x,y,.28*(1-d/30)+.08))G.set(x,y,T)}}
  // collines de neige
  const sn=ri===3?'#c8c0f0':ri===4?'#ffe9d0':SNOW,sd=shade(sn,-.1);
  for(let x=0;x<W;x++){const y=31+Math.round(Math.sin(x*.18+1)*1.5);for(let j=y;j<H;j++)G.set(x,j,j===y?sd:sn)}
  G.ell(6,35,12,3,sn);G.ell(34,35,12,3,sn);
  if(ri>=1)for(let i=0;i<ri*2;i++){G.set(R()*W,R()*H*.8,'#fff')}
  finish(G,R,ri);
}
function night(G,R,stars){gradient(G,0,H,['#0a0a1f','#14183a','#241c4a']);for(let i=0;i<stars;i++)G.set(R()*W,R()*H,R()<.2?'#ffe08a':'#ffffff')}
function maple(G,x,y,c){const m=['....#....','...###...','.#.###.#.','.#######.','..#####..','.#######.','...###...','....#....','....#....'];
  m.forEach((r,j)=>{for(let i=0;i<9;i++)if(r[i]==='#')G.set(x+i,y+j,c)})}

/* ================= SITES ================= */
const SITE={
oberhof:{
 bg(G,R,ri,p){land(G,R,ri,p,{ry:24,amp:7,nofirs:true,post(G){
   for(let y=19;y<27;y++)for(let x=0;x<W;x++)if(dith(x,y,.15+(y-19)*.07))G.set(x,y,'#e6edf3');
   firs(G,R,30,5,8,'#16382d',3);targets(G,25,26,4);}})},
 fg(G){G.rect(3,22,22,11,'#cfd8e3');G.rect(2,20,24,2,'#3b4658');G.rect(2,19,24,1,'#f4f8fc');
   G.rect(5,24,18,4,'#5fa8d8');for(let i=0;i<6;i++)G.rect(6+i*3,24,1,4,'#cfd8e3');G.rect(4,29,4,4,WOODD);G.rect(18,29,4,4,'#3b4658');
   G.rect(10,16,6,3,'#3b4658');G.rect(10,15,6,1,'#f4f8fc');mast(G,29,6,33,'GER',9,6);}},
ostersund:{
 bg(G,R,ri,p){land(G,R,ri,p,{ry:21,amp:5,nofirs:true,mid(G){lake(G,21,29,'#bfe3f0','#e6f5fa',R);
    firs(G,R,22,2,4,'#1f4a3a',4);for(let x=2;x<W;x+=9)G.set(x,26,'#9fc8dc')},post(G){}});finish(G,R,ri)},
 fg(G){house(G,6,23,16,9,'#a8322a','#3b4658',{rh:5,win:'#ffe08a'});G.rect(6,23,1,9,'#f4f8fc');G.rect(21,23,1,9,'#f4f8fc');
   G.rect(24,20,2,12,WOODD);G.rect(23,19,4,2,'#3b4658');mast(G,31,10,33,'SWE',8,5);}},
hochfilzen:{
 bg(G,R,ri,p){land(G,R,ri,p,{fn:x=>20-1.8*Math.abs(Math.sin(x*.12+1))-3*Math.max(0,Math.sin(x*.07)),amp:3,col:'#7f9bb8',sl:12,nofirs:true,post(G){
   firs(G,R,30,3,5,'#1f4a3a',6);for(let x=0;x<W;x+=3)G.set(x,29,'#dbe8f5')}});
   for(let x=0;x<W;x++){G.set(x,24+Math.round(Math.sin(x*.3)*.7),'#dbe8f5')}finish(G,R,ri)},
 fg(G,R){G.rect(2,24,26,8,'#7a8ea6');G.rect(1,22,28,2,'#d42e3a');G.rect(1,21,28,1,'#f4f8fc');
   const cs=['#d42e3a','#f2c230','#2a5bc4','#ffffff','#1d8f4a'];
   for(let j=25;j<31;j+=2)for(let i=3;i<27;i+=2)G.set(i,j,cs[Math.floor(R()*5)]);
   for(let i=3;i<27;i+=6)G.rect(i,21,1,-4,'#d5dde8');
   mast(G,31,9,33,'AUT',8,5);}},
antholz:{
 bg(G,R,ri,p){land(G,R,ri,p,{fn:peakFn(30,[[6,19],[15,23],[26,17],[35,21]],2.4),col:'#c9a3a8',sl:17,snow:'#fff4f0',amp:0,nofirs:false});
   targets(G,24,26,5);finish(G,R,ri)},
 fg(G){G.rect(3,24,19,8,'#e8dcc8');G.rect(3,24,19,1,'#c0a888');house(G,3,24,19,8,'#e8dcc8','#7a3b2a',{rh:5,win:'#5fa8d8'});
   G.rect(22,12,6,20,'#d9c9b0');G.poly([[21,12],[25,5],[29,12]],'#7a3b2a');G.rect(24,15,2,2,'#5fa8d8');G.rect(24,21,2,2,'#5fa8d8');
   mast(G,32,8,33,'ITA',7,5);}},
grandbornand:{
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:7,post(G){
   house(G,3,22,7,5,'#a6713f','#6b3d22',{rh:3,nodoor:true,nowin:true});G.rect(5,23,2,2,'#ffe08a');
   house(G,29,23,8,5,'#a6713f','#6b3d22',{rh:3,nodoor:true,nowin:true});G.rect(31,24,2,2,'#ffe08a');G.rect(34,24,1,2,'#ffe08a');
   G.rect(14,26,1,2,WOODD);G.rect(24,26,1,2,WOODD);}});finish(G,R,ri)},
 fg(G){G.rect(8,19,24,14,'#c08a50');for(let j=19;j<33;j+=2)G.rect(8,j,24,1,'#a6713f');G.rect(8,19,24,1,'#6b3d22');
   for(let k=0;k<7;k++){const ins=6-k;G.rect(6+ins*2-ins+ (0),12+k,28-(6-k)*2,1,k===6?'#6b3d22':'#f4f8fc')}
   G.rect(6,18,28,1,'#6b3d22');
   G.rect(11,22,4,4,'#ffe08a');G.rect(25,22,4,4,'#ffe08a');G.rect(11,22,4,1,'#d22a2a');G.rect(25,22,4,1,'#d22a2a');
   G.rect(8,28,24,1,'#5e3b22');G.rect(18,25,4,8,WOODD);mast(G,32,9,33,'FRA',7,5);G.rect(10,18,20,1,'#5e3b22');}},
kontiolahti:{
 bg(G,R,ri,p){land(G,R,ri,p,{ry:24,amp:5,nofirs:true,post(G){
   for(let x=1;x<W;x+=3+Math.floor(R()*2)){const h=7+Math.floor(R()*4),by=30-Math.floor(R()*2);G.rect(x,by-h,1,h,'#f4f1ea');for(let j=by-h+1;j<by;j+=3)G.set(x,j,'#3a3a3a');
     G.ell(x,by-h-1,2,2,ri===4?'#c9a24a':'#c8d6e4',0);G.set(x-1,by-h,'#e4edf5')}}});finish(G,R,ri)},
 fg(G){house(G,5,24,20,8,'#2f5f8a','#e8eef5',{rh:4,win:'#ffe08a',snow:'#ffffff'});G.rect(5,24,20,1,'#f4f8fc');
   G.rect(26,17,3,15,'#d5dde8');G.rect(25,16,5,2,'#2f5f8a');G.rect(27,18,1,2,'#ffe08a');mast(G,33,9,33,'FIN',7,5);}},
novemesto:{
 bg(G,R,ri,p){land(G,R,ri,p,{fn:x=>23-3*Math.abs(Math.sin(x*.11+.5))-2.5*Math.abs(Math.sin(x*.27)),col:'#6f8aa4',sl:12,nofirs:false,post(G){targets(G,24,26,5)}});finish(G,R,ri)},
 fg(G){G.rect(3,16,4,17,'#d7262e');G.rect(30,16,4,17,'#d7262e');G.rect(3,13,31,4,'#f4f8fc');G.rect(3,13,31,1,'#d7262e');
   for(let x=5;x<32;x+=4){G.rect(x,14,2,2,'#1b4ea0')}G.rect(3,17,4,1,'#1b4ea0');G.rect(30,17,4,1,'#1b4ea0');
   mast(G,18,3,12,'CZE',8,5);G.rect(7,30,23,3,'#e8dcc8');G.rect(7,30,23,1,'#c9d8ea')}},
ruhpolding:{
 bg(G,R,ri,p){land(G,R,ri,p,{fn:peakFn(30,[[8,18],[22,25],[34,19]],1.6),col:'#7f94ae',sl:18,post(G){
    G.rect(30,21,3,6,'#f4f8fc');G.poly([[29,21],[31,15],[34,21]],'#2a5bc4');}});finish(G,R,ri)},
 fg(G){G.rect(5,22,22,10,'#f4efe4');G.rect(5,22,22,1,'#e0d6c0');
   for(let x=5;x<27;x+=4){G.rect(x,23,1,9,WOOD)}G.rect(5,26,22,1,WOOD);
   for(let k=0;k<6;k++){G.rect(2+k,16+k,28-k*2,1,k===5?'#6b3d22':'#f4f8fc')}
   G.rect(8,28,3,3,'#2a5bc4');G.rect(21,28,3,3,'#2a5bc4');G.rect(14,27,4,5,WOODD);
   G.rect(8,24,3,2,'#ffe08a');G.rect(21,24,3,2,'#ffe08a');
   G.rect(27,8,1,24,'#d5dde8');
   G.set(28,9,'#2a5bc4');G.set(28,10,'#fff');G.set(29,9,'#fff');G.set(29,10,'#2a5bc4');G.set(30,9,'#2a5bc4');G.set(30,10,'#fff');G.set(31,9,'#fff');G.set(31,10,'#2a5bc4')
   drawFlag(G,28,12,9,6,'GER',.7,0)}},
holmenkollen:{
 bg(G,R,ri,p){land(G,R,ri,p,{fn:mtnFn(R,26,6),post(G){for(let x=0;x<W;x++){G.set(x,24,'#5f86b4')}
   targets(G,3,26,5)}});finish(G,R,ri)},
 fg(G){G.poly([[2,10],[7,8],[34,26],[34,28],[2,28]],'#d5dde8');G.poly([[3,13],[7,11],[32,28],[3,28]],'#9fb0c4');
   G.line(3,10,33,27,'#f4f8fc',2);G.line(7,13,22,28,STEELD);G.line(11,15,13,28,STEELD);G.line(16,18,17,28,STEELD);G.line(21,22,22,28,STEELD);G.line(5,12,5,28,STEELD);
   G.rect(1,3,8,9,'#f4f8fc');G.rect(1,3,8,2,'#d22a2a');G.rect(3,6,4,3,'#2a5bc4');G.rect(0,12,10,1,'#8a96a8');
   G.rect(32,26,6,7,'#c9d8ea');G.rect(32,26,6,1,'#d22a2a');
   }},
pokljuka:{
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:5,nofirs:true,col:'#3f6e68',sl:12,post(G){
   firs(G,R,26,6,9,'#1a4a3a',3);firs(G,R,30,8,12,'#13382d',4);}});finish(G,R,ri)},
 fg(G){G.rect(5,22,24,10,'#8a5a34');for(let j=22;j<32;j+=2)G.rect(5,j,24,1,'#6b3d22');
   for(let k=0;k<5;k++)G.rect(3+k,17+k,28-k*2,1,k===4?'#3b2a1c':'#f4f8fc');
   G.rect(8,25,4,4,'#ffe08a');G.rect(22,25,4,4,'#ffe08a');G.rect(8,25,4,1,'#5e3b22');G.rect(15,26,4,6,WOODD);
   G.rect(26,10,1,10,'#d5dde8');mast(G,31,10,33,'SLO',8,5);}},
lenzerheide:{
 bg(G,R,ri,p){land(G,R,ri,p,{fn:peakFn(24,[[10,16],[22,12],[34,15]],1.5),col:'#7a8fb4',sl:15,nofirs:true,mid(G){lake(G,24,29,'#5fa8d8','#a8d4ee',R);
     for(let x=0;x<W;x+=1){if(dith(x,25,.5))G.set(x,24,'#fff')}},post(G){firs(G,R,30,4,6,'#1f4a3a',5)}});finish(G,R,ri)},
 fg(G){G.line(0,6,39,2,'#3b4658');G.rect(14,4,10,7,'#d9232f');G.rect(14,4,10,1,'#f4f8fc');G.rect(16,6,6,3,'#bfe3f0');G.rect(18,2,2,3,'#3b4658');
   G.rect(14,10,10,1,'#8a1c25');
   house(G,6,24,18,8,'#b68a5a','#6b3d22',{rh:5});mast(G,31,15,33,'SUI',7,7);}},
soldierhollow:{
 bg(G,R,ri,p){land(G,R,ri,p,{fn:x=>(x>9&&x<31?18:30-(x<10?x*1.2:(39-x)*1.2)),col:'#b0826a',sl:5,nofirs:true,post(G){
   for(let x=10;x<31;x++)G.set(x,18,'#f4f8fc');for(let j=19;j<28;j+=3)for(let x=0;x<W;x++)if((x+j)%7===0)G.set(x,j,'#8a5a44');
   firs(G,R,30,3,5,'#3a5a3a',6);targets(G,24,26,4)}});finish(G,R,ri)},
 fg(G){G.rect(4,23,20,9,'#a6713f');for(let j=23;j<32;j+=2)G.rect(4,j,20,1,'#8a5a34');
   for(let k=0;k<4;k++)G.rect(2+k,19+k,24-k*2,1,k===3?'#5e3b22':'#f4f8fc');G.rect(7,26,3,3,'#ffe08a');G.rect(17,26,3,3,'#ffe08a');G.rect(12,27,3,5,WOODD);
   G.rect(26,26,2,6,WOODD);G.rect(25,24,4,2,'#d42e3a');mast(G,32,8,33,'USA',9,6);}}
};

/* ================= PAYS ================= */
function paysFg(G,nat){const w=24,h=16;G.rect(6,3,1,31,'#d5dde8');G.rect(5,2,3,2,YEL);drawFlag(G,7,5,w,h,nat,1.3,0.4);
  G.ell(7,34,6,1.5,SNOW,0)}
const PAYS={
NOR:{pal:'NOR',mid:(G,R,ri)=>{ // fjord
  G.rect(0,16,W,13,'#2f5f9a');for(let y=16;y<29;y++)for(let x=0;x<W;x++)if(dith(x,y,.2+(y-16)*.02))G.set(x,y,'#4f86c6');
  ridge(G,x=>x<14?12+(14-x)*.9-(x<6?4:0):(x>25?12+(x-25)*.9:30),'#5f7ea8',{snowLine:18});
  ridge(G,x=>x<8?18+(8-x):(x>31?18+(x-31):30),'#3f5a82',{snowLine:12})},
  post:(G)=>{house(G,28,25,7,4,'#b3282d','#3b4658',{rh:2,nowin:true,nodoor:true});G.rect(30,26,1,2,'#fff');G.rect(32,26,1,2,'#ffe08a')}},
FRA:{pal:'FRA',post:(G)=>{ // Eiffel + Mont Blanc
  G.poly([[27,28],[33,10],[39,28]],'#4a3f3a');G.poly([[31,28],[33,22],[35,28]],'#c6defa');
  G.rect(29,22,8,1,'#8a7a6a');G.rect(31,17,4,1,'#8a7a6a');G.set(33,9,'#4a3f3a');G.set(33,8,'#4a3f3a')},mid:(G,R)=>{ridge(G,peakFn(30,[[8,20],[17,15]],1.6),'#6a86b0',{snowLine:20})}},
GER:{pal:'GER',mid:(G)=>{G.ell(11,28,12,7,'#6b7f94');G.rect(8,13,4,12,'#e8e2d6');G.rect(15,16,3,9,'#e8e2d6');G.rect(4,18,3,8,'#e8e2d6');G.rect(8,22,10,4,'#e8e2d6');
   G.poly([[7,13],[10,5],[13,13]],'#3d6fb6');G.poly([[14,16],[16.5,10],[19,16]],'#3d6fb6');G.poly([[3,18],[5.5,12],[8,18]],'#3d6fb6');
   G.rect(9,16,2,2,'#5f8ac0');G.rect(5,21,1,2,'#5f8ac0');G.rect(16,19,1,2,'#5f8ac0');G.rect(12,23,3,3,'#8a96a8')}},
SWE:{pal:'SWE',post:(G)=>{house(G,4,24,10,5,'#a8322a','#3b4658',{rh:3,nowin:true,nodoor:true});G.rect(4,24,1,5,'#fff');G.rect(13,24,1,5,'#fff');G.rect(6,25,2,2,'#fff');G.rect(10,25,2,2,'#fff');
   G.rect(8,27,2,2,'#fff');G.rect(27,26,1,3,'#f4f1ea');G.rect(26,24,3,2,'#c8d6e4');G.rect(33,25,1,4,'#f4f1ea');G.rect(32,23,3,2,'#c8d6e4')}},
ITA:{pal:'ITA',mid:(G,R)=>{ridge(G,peakFn(30,[[5,17],[13,20],[34,18]],2.2),'#c9a3a8',{snowLine:15,snow:'#fff4f0'})},
  post:(G)=>{for(let r=0;r<14;r++){const o=Math.round(r*.13);G.rect(28-o+1,28-r,5,1,'#f0e6d2');if(r%3===1){G.set(28-o+2,28-r,'#b8a88a');G.set(28-o+4,28-r,'#b8a88a')}}
   G.rect(27-2,13,6,1,'#d8cdb8');G.rect(30,26,1,1,'#fff');
   for(const x of [6,10]){G.rect(x,18,2,10,'#1f4a2a');G.rect(x,16,2,2,'#2a6a3a')}}},
AUT:{pal:'AUT',mid:(G)=>{ridge(G,peakFn(30,[[7,20],[28,22],[36,17]],1.5),'#6f89a8',{snowLine:18})},
  post:(G)=>{G.rect(7,20,6,8,'#f4efe4');G.rect(8,22,1,2,'#6b3d22');G.rect(11,22,1,2,'#6b3d22');G.ell(10,18,3,3,'#2f7d52');G.rect(10,13,1,3,'#2f7d52');G.set(10,12,YEL);
   G.rect(16,26,10,2,'#e8dcc8');house(G,28,24,7,4,'#a6713f','#6b3d22',{rh:3,nowin:true,nodoor:true})}},
FIN:{pal:'FIN',mid:(G,R)=>{lake(G,22,29,'#9fc8e8','#e6f3fb',R);firs(G,R,23,2,4,'#1f4a3a',4)},
  post:(G)=>{G.rect(24,23,8,5,'#6b3d22');G.rect(24,23,8,1,'#f4f8fc');G.rect(26,25,2,3,'#ffe08a');G.rect(30,19,1,4,'#5b6b82');
   G.ell(31,17,2,1.5,'#d6dde6');G.ell(33,14,2,1.5,'#e6ebf0');G.set(35,11,'#f1f4f8')}},
SUI:{pal:'SUI',mid:(G)=>{ridge(G,x=>30-Math.max(0,22-Math.abs(x-27)*(x<27?2:1.5)),'#7a8fb0',{snowLine:22,snow:'#fff'});},
  post:(G)=>{house(G,4,23,10,5,'#b68a5a','#6b3d22',{rh:4,nowin:true,nodoor:true});G.rect(6,25,2,2,'#ffe08a');G.rect(10,25,2,2,'#ffe08a');G.rect(4,28,11,1,'#8a5a34')}},
CZE:{pal:'CZE',mid:(G)=>{G.rect(0,24,W,5,'#7a8aa0');
   G.rect(8,12,5,14,'#6a6070');G.rect(18,12,5,14,'#6a6070');G.rect(13,20,5,6,'#6a6070');
   G.poly([[7,12],[10.5,2],[14,12]],'#2b3140');G.poly([[17,12],[20.5,2],[24,12]],'#2b3140');
   G.rect(9,15,1,2,'#ffe08a');G.rect(11,15,1,2,'#ffe08a');G.rect(19,15,1,2,'#ffe08a');G.rect(21,15,1,2,'#ffe08a');
   G.rect(5,19,2,7,'#6a6070');G.poly([[4,19],[6,14],[8,19]],'#2b3140');G.rect(25,19,2,7,'#6a6070');G.poly([[24,19],[26,14],[28,19]],'#2b3140')}},
SLO:{pal:'SLO',mid:(G,R)=>{ridge(G,peakFn(25,[[8,16],[15,21],[22,14]],1.9),'#6f8aa4',{snowLine:17});lake(G,23,29,'#4f9fb0','#a8d8d8',R);
   G.ell(28,25,5,2,'#e8f0f8');G.rect(27,19,2,5,'#e8e2d6');G.poly([[26,19],[28,13],[30,19]],'#c8452e')}},
USA:{pal:'USA',mid:(G)=>{ridge(G,mtnFn(()=>0.4,26,6),'#a8806e',{snowLine:12})},
  post:(G)=>{G.rect(8,24,22,4,'#f4f8fc');for(let x=9;x<30;x+=2)G.rect(x,24,1,4,'#c9d8ea');G.rect(11,22,16,2,'#e0e8f0');
   G.rect(14,16,10,6,'#f4f8fc');for(let x=15;x<24;x+=2)G.rect(x,17,1,4,'#c9d8ea');G.ell(19,15,5,4,'#f4f8fc');G.rect(18,10,2,3,'#f4f8fc');G.rect(19,6,1,5,'#d5dde8');G.set(20,6,'#c62b3a');G.set(20,7,'#c62b3a')}},
CAN:{pal:'CAN',mid:(G)=>{ridge(G,peakFn(30,[[6,17],[16,21],[32,19]],1.4),'#6a7f9a',{snowLine:17});maple(G,28,7,'#d3202f')},
  post:(G)=>{lake(G,26,29,'#8fb8d8','#d6e8f4',()=>0.3)}}
};

/* ================= ÉVÉNEMENTS ================= */
const EV={
jo:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:8,post(G){stand(G,R,2,23,36,4,'#4a3a5a')}});finish(G,R,ri)},
 fg(G,R){
   const rc=[['#2a6ed0',10,7],['#141823',20,7],['#d22a2a',30,7],['#f2c230',15,11.5],['#1d9f5a',25,11.5]];
   rc.forEach(([c,x,y])=>{G.ring(x,y,4.6,1.8,c,0)});
   G.rect(14,30,12,4,'#8a96a8');G.rect(16,26,8,4,'#c9d2dd');G.rect(11,22,18,3,'#f2c230');G.rect(12,25,16,1,'#b8902a');G.rect(17,24,6,3,'#f2c230');
   flame(G,20,22,9,5)}},
mondiaux:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:7,post(G){stand(G,R,0,24,40,4,'#2b3566');for(let x=3;x<W;x+=9){G.rect(x,16,1,9,'#d5dde8');G.rect(x-1,15,3,2,'#ffe08a')}}});finish(G,R,ri)},
 fg(G){G.disc(20,13,10,'#2f7fd0');
   const land_=(pts)=>G.poly(pts,'#3da05a');
   land_([[12,8],[17,5],[20,8],[18,13],[14,15],[11,12]]);land_([[22,13],[28,11],[30,16],[26,21],[23,19]]);land_([[14,18],[18,17],[17,22],[15,21]]);
   G.rect(13,5,5,1,'#8fd0f0');G.ring(20,13,10,1,'#8fd0f0',0);
   for(let i=0;i<8;i++){G.set(12+i,7+Math.round(i*.3),'#ffffff')}
   G.rect(5,28,10,5,'#c9d2dd');G.rect(15,25,10,8,'#f2c230');G.rect(25,29,10,4,'#c98a4a');
   G.rect(5,28,10,1,'#fff');G.rect(15,25,10,1,'#fff7c0');G.rect(25,29,10,1,'#e8b27a');G.rect(19,27,2,4,'#b8902a');
   G.rect(8,30,1,2,'#8a96a8');G.rect(29,31,1,1,'#7a4a24')}},
masstart:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:8,post(G){stand(G,R,0,22,40,4,'#4a5b78')}});finish(G,R,ri)},
 fg(G,R){const cs=['#d22a2a','#2a5bc4','#f2c230','#1d8f4a','#ffffff','#e8794a','#8a5ad6','#2fb4c4','#1b1b1f','#d93a8a'];
   for(let r=0;r<3;r++)for(let i=0;i<10;i++)tiny(G,1+i*4,17+r*7,cs[(i*3+r*4+Math.floor(R()*3))%10],1);
   G.rect(0,33,40,2,'#d22a2a');G.rect(0,33,40,1,'#ff6a5a');G.rect(0,3,40,3,'#f4f8fc');for(let i=0;i<20;i++){G.rect(i*2,3,1,1,DK);G.rect(i*2+1,4,1,1,DK)}G.rect(0,6,40,1,'#d22a2a')}},
individuel:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:8,post(G){targets(G,22,26,5)}});finish(G,R,ri)},
 fg(G){G.disc(14,17,10,'#f2c230');G.disc(14,17,8,'#f4f8fc');G.rect(12,4,5,3,'#b8902a');G.rect(13,6,3,2,'#f2c230');G.rect(22,8,3,2,'#b8902a');
   for(let i=0;i<12;i++){const a=i*Math.PI/6;G.set(14+Math.sin(a)*7,17-Math.cos(a)*7,i%3?STEEL:DK)}
   G.line(14,17,14,11,DK,1);G.line(14,17,19,19,RED,1);G.set(14,17,DK);
   G.disc(28,24,8,DK);G.disc(28,24,6,'#f3f7fc');G.disc(28,24,4,DK);G.disc(28,24,2,RED);G.set(28,24,'#ffe08a');
   G.rect(27,32,2,2,'#5b6b82')}},
sprint:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:8});for(let i=0;i<4;i++)G.rect(2+i*3,30+i,8-i,1,'#c9d8ea');finish(G,R,ri)},
 fg(G){G.poly([[14,2],[4,17],[10,17],[6,30],[20,12],[13,12],[18,2]],'#f2c230');G.poly([[13,5],[8,15],[13,15],[10,24],[16,12],[11,12],[15,5]],'#ffe98a');
   skier(G,27,31,{s:2,suit:RED,hat:'#2a5bc4'});G.line(0,22,5,22,'#fff',1,0);G.line(0,27,4,27,'#fff',1,0)}},
poursuite:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:8});G.rect(0,31,40,1,'#c9d8ea');G.rect(0,34,40,1,'#c9d8ea');finish(G,R,ri)},
 fg(G){skier(G,14,24,{s:1,suit:'#2a5bc4',hat:'#f2c230'});skier(G,32,33,{s:1,suit:RED,hat:'#f4f8fc'});G.line(0,14,5,14,'#fff',1,0);G.line(1,18,4,18,'#fff',1,0);
   G.line(1,27,10,27,'#fff',1,0);G.line(0,31,5,31,'#fff',1,0)}},
relaismixte:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:8,post(G){stand(G,R,0,24,40,4,'#4a5b78')}});finish(G,R,ri)},
 fg(G){person(G,5,33,{suit:'#2a5bc4',hair:'#5a3420'});person(G,15,33,{female:true,suit:RED,hair:'#d8a64a'});person(G,25,33,{suit:'#2a5bc4',hair:'#2a1c16'});person(G,35,33,{female:true,suit:RED,hair:'#9a5b2e'});
   G.rect(2,3,36,1,'#d5dde8');G.rect(3,2,4,3,'#2a5bc4');G.rect(13,2,4,3,RED);G.rect(23,2,4,3,'#2a5bc4');G.rect(33,2,4,3,RED)}},
penalite:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:8,post(G){targets(G,2,26,4)}});finish(G,R,ri)},
 fg(G){G.ell(20,24,17,9,RED);G.ell(20,24,15,7,null);G.ell(20,24,17,9,RED);G.ell(20,24,15,7,null);
   for(let i=0;i<24;i++){const a=i/24*6.283;G.set(20+Math.cos(a)*16.3,24+Math.sin(a)*8.3,i%2?'#f4f8fc':RED)}
   G.rect(18,27,1,0,'#fff');skier(G,16,16,{s:1,suit:'#2a5bc4',hat:'#f4f8fc',d:1});
   G.rect(2,5,6,5,YEL);G.rect(2,5,6,1,'#b8902a')}},
relais:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:8});finish(G,R,ri)},
 fg(G){G.rect(0,28,40,1,YEL,0);G.rect(0,34,40,1,YEL,0);
   skier(G,11,31,{s:1,suit:'#2a5bc4',hat:'#2a5bc4',pole:false});skier(G,26,31,{s:1,suit:RED,hat:RED,pole:false});
   G.rect(16,15,5,2,'#2a5bc4');G.rect(19,15,5,2,RED);sparkle(G,20,15,'#ffe08a',true);sparkle(G,20,15,'#ffffff',false);G.set(20,13,YEL);G.set(20,17,YEL);G.set(18,13,YEL);G.set(22,17,YEL);
   G.rect(2,6,8,3,'#2a5bc4');G.rect(30,6,8,3,RED)}},
nuit:{pal:P0,
 bg(G,R){night(G,R,26);ridge(G,mtnFn(R,26,8),'#1b2548',{snowLine:14,snow:'#7a8fc0'});firs(G,R,28,3,5,'#0e1f22',3,'#6a7fb0');
   for(let y=28;y<H;y++)for(let x=0;x<W;x++)G.set(x,y,(y===28&&x%5===0)?'#7a8fc0':'#a8bbe0');
   for(const bx of [9,31]){for(let y=4;y<29;y++)for(let x=0;x<W;x++){const d=Math.abs(x-bx)-(y-4)*.45;if(d<0&&dith(x,y,.3-(y-4)*.008))G.set(x,y,'#ffe9a0')}}
   for(let x=3;x<W;x+=3)G.set(x,26+(x%2),'#ffe08a')},
 fg(G){for(const bx of [9,31]){G.rect(bx,10,2,23,'#5b6b82');G.rect(bx-4,3,10,7,'#2b3140');for(let j=0;j<2;j++)for(let i=0;i<4;i++)G.rect(bx-3+i*2+(i>1?0:0),4+j*3,2,2,'#fff7c0')}
   G.rect(14,26,12,6,'#3b4658');G.rect(14,26,12,1,'#d5dde8');for(let i=0;i<4;i++)G.rect(15+i*3,28,2,2,'#ffe08a')}}
};

/* ================= ÉQUIPEMENT ================= */
const GEAR={
carabine:{fg(G){G.line(5,29,34,10,'#3a3f4c',3);G.line(5,28,34,9,'#6b7384',1);
   G.poly([[3,24],[16,20],[18,26],[10,32],[3,32]],'#8a5a34');G.poly([[5,25],[14,22],[14,24],[6,27]],'#b07a48');
   G.rect(15,18,9,3,'#3a3f4c');G.rect(14,17,11,1,'#6b7384');G.rect(22,16,1,2,'#6b7384');G.rect(17,15,7,3,'#2b3140');G.rect(17,15,7,1,'#8a96a8');G.rect(25,15,2,3,'#3a3f4c');G.set(25,17,'#5fa8d8');
   G.rect(30,10,1,5,'#3a3f4c');G.rect(34,7,3,2,'#3a3f4c');G.line(9,31,12,24,'#d22a2a');G.rect(16,26,2,3,'#2b3140')}},
skis:{fg(G){G.line(3,6,36,31,'#2a5bc4',3);G.line(36,6,3,31,'#d22a2a',3);G.line(3,5,36,30,'#8fb8f0',1);G.line(36,5,3,30,'#ff9a8a',1);
   G.rect(2,3,3,2,'#2a5bc4');G.rect(35,3,3,2,'#d22a2a');G.rect(2,3,2,1,'#2a5bc4');
   G.rect(17,16,5,5,'#2b3140');G.rect(18,17,3,3,'#f2c230');G.rect(30,26,6,3,'#2a5bc4',1)
   G.rect(35,27,3,4,'#2a5bc4');G.rect(2,27,3,4,'#d22a2a')}},
lunettes:{fg(G){G.rect(2,15,36,3,'#2b3140');G.rect(1,14,3,6,'#d22a2a');G.rect(36,14,3,6,'#d22a2a');
   G.disc(11,19,8,'#2b3140');G.disc(29,19,8,'#2b3140');G.disc(11,19,6,'#ff9a2a');G.disc(29,19,6,'#ff9a2a');
   G.disc(11,21,4,'#ffc860');G.disc(29,21,4,'#ffc860');G.line(7,14,11,12,'#fff',1,0);
   G.rect(8,15,3,1,'#fff',0);G.rect(26,15,3,1,'#fff',0);G.set(8,17,'#fff',0);G.set(26,17,'#fff',0);G.rect(17,17,6,3,'#2b3140');G.rect(18,20,4,2,'#2b3140')}},
fart:{fg(G){G.rect(7,12,26,20,'#2a5bc4');G.rect(7,12,26,2,'#5f8ae0');G.ell(20,32,13,2,'#1c3f8a');G.rect(5,6,30,7,'#8a96a8');G.rect(5,6,30,2,'#d5dde8');G.rect(5,11,30,2,'#5b6b82');
   for(let x=7;x<35;x+=3)G.rect(x,8,1,3,'#6b7a90');
   G.disc(20,22,6,'#f4f8fc');G.line(20,16,20,28,'#2a5bc4');G.line(14,22,26,22,'#2a5bc4');G.line(16,18,24,26,'#2a5bc4');G.line(24,18,16,26,'#2a5bc4');G.set(20,22,'#f4f8fc');
   G.rect(9,16,2,12,'#8fb8f0',0)}},
cible:{fg(G){G.rect(18,27,4,7,'#5b6b82');G.rect(12,32,16,2,'#3b4658');G.disc(20,15,13,DK);G.ring(20,15,10,1,'#f4f8fc');G.ring(20,15,7,1,'#f4f8fc');G.disc(20,15,4,'#f4f8fc');G.disc(20,15,2,DK);
   G.rect(12,6,4,1,'#fff');G.rect(11,7,1,3,'#fff');G.set(20,15,'#fff');G.ring(20,15,13,1,'#5b6b82',0);G.rect(8,24,2,2,'#f4f8fc')}},
dossard:{fg(G){G.rect(5,4,30,30,YEL);G.rect(15,4,10,7,null);G.rect(5,4,10,1,'#ffe46a');G.rect(25,4,10,1,'#ffe46a');
   G.rect(5,4,2,30,'#ffe46a');G.rect(33,4,2,30,'#d9a81a');G.rect(5,32,30,2,'#d9a81a');G.rect(15,11,10,1,'#d9a81a');G.rect(15,4,1,7,'#d9a81a');G.rect(24,4,1,7,'#d9a81a');
   const dg=['010','110','010','010','111'];dg.forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='1')G.rect(13+i*5,15+j*3.6,5,4,'#141823')});
   G.rect(1,22,4,1,'#d5dde8');G.rect(35,22,4,1,'#d5dde8');G.rect(1,28,4,1,'#d5dde8');G.rect(35,28,4,1,'#d5dde8')}},
globe:{fg(G){G.rect(14,28,12,3,'#d9a81a');G.rect(10,31,20,3,'#8a5a1a');G.rect(10,31,20,1,'#f2c230');G.rect(16,26,8,2,'#f2c230');G.rect(18,23,4,4,'#d9a81a');
   G.disc(20,13,11,'#bfeaf8');G.disc(21,15,9,'#8fd0ee');G.disc(22,17,6,'#6fb8e0',0);
   G.ring(20,13,11,1,'#6fb0d8',0);G.ell(20,13,11,4,null,0);G.ring(20,13,11,1,'#6fb0d8',0);
   G.rect(12,8,2,4,'#f4fcff',0);G.rect(13,6,4,2,'#f4fcff',0);G.rect(17,5,4,1,'#f4fcff',0);G.rect(13,12,1,1,'#f4fcff',0);
   G.poly([[20,9],[21.5,12.5],[25,13],[21.5,14],[20,17.5],[18.5,14],[15,13],[18.5,12.5]],'#ffffff',0);
   sparkle(G,27,8,'#ffffff',true);G.rect(17,32,6,1,'#141823')}},
balleor:{fg(G){G.poly([[20,2],[24,6],[26,11],[26,31],[14,31],[14,11],[16,6]],'#f2c230');G.rect(14,31,12,1,'#b8902a');
   G.rect(14,26,12,2,'#d9a81a');G.rect(14,11,12,1,'#d9a81a');G.rect(16,14,2,15,'#fff3a8');G.rect(22,13,3,18,'#d9a81a');
   G.rect(18,7,2,4,'#fff7d0');G.rect(14,32,12,2,'#8a5a1a');G.rect(15,34,10,1,'#d9a81a')
   sparkle(G,10,8,'#ffe98a',true);sparkle(G,31,15,'#fff',true);sparkle(G,9,26,'#fff',false);sparkle(G,32,28,'#ffe98a',true)}}
};

/* ================= SURPRISES ================= */
const SUR={
bonhomme:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:7});finish(G,R,ri)},
 fg(G){G.disc(20,28,6.5,'#f4f8fc');G.disc(20,19,5,'#f4f8fc');G.disc(20,11,4.2,'#f4f8fc');G.disc(22,29,4,'#dbe8f5',0);
   G.rect(14,29,12,1,'#dbe8f5',0);
   G.rect(14,19,12,5,YEL);G.rect(14,19,12,1,'#ffe46a');const dg=['010','110','010','010','111'];dg.forEach((r,j)=>{for(let i=0;i<3;i++)if(r[i]==='1')G.set(17+i*2+1,19+j,DK)});
   G.rect(16,3,8,6,'#2b3140');G.rect(14,8,12,2,'#2b3140');G.rect(16,7,8,1,RED);
   G.set(18,11,DK);G.set(22,11,DK);G.rect(19,12,5,1,'#e8794a');G.rect(19,13,2,1,'#e8794a');
   for(const [x,y] of [[18,14],[19,15],[21,15],[22,14]])G.set(x,y,DK);
   G.line(14,20,7,15,WOODD);G.line(26,20,33,16,WOODD);G.line(7,15,5,13,WOODD);G.line(7,15,9,13,WOODD);G.line(33,16,35,14,WOODD);
   G.rect(16,15,8,2,RED);G.rect(23,16,2,4,RED);
   for(let y=26;y<=30;y+=2)G.set(20,y,DK)}},
marmotte:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:26,amp:8,post(G){G.ell(7,28,4,2,'#8a96a8');G.ell(33,28,5,2,'#8a96a8');G.rect(4,26,3,1,'#c9d2dd')}});finish(G,R,ri)},
 fg(G){G.ell(20,25,9,10,'#9a6a40');G.ell(20,28,6,6,'#d9b58a');
   G.disc(20,14,7,'#9a6a40');G.rect(12,9,3,3,'#9a6a40');G.rect(25,9,3,3,'#9a6a40');G.set(13,10,'#5e3b22');G.set(26,10,'#5e3b22');
   G.ell(20,17,4,3,'#d9b58a');G.set(19,16,DK);G.set(20,16,DK);G.rect(19,18,2,2,'#fff');G.line(20,18,20,19,'#c9a070',1);
   G.rect(15,12,2,2,DK);G.rect(23,12,2,2,DK);G.set(15,12,'#fff');G.set(23,12,'#fff');
   G.ell(11,24,3,4,'#7a5030');G.ell(29,24,3,4,'#7a5030');G.rect(10,27,3,2,'#d9b58a');G.rect(28,27,3,2,'#d9b58a');
   G.ell(14,33,4,1.5,'#5e3b22');G.ell(26,33,4,1.5,'#5e3b22');G.ell(32,31,3,2.5,'#c9a070');G.rect(31,28,2,2,'#c9a070');G.set(32,31,YEL);G.set(33,30,YEL);
   G.rect(30,26,1,1,'#fff',0)}},
coach:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:8,post(G){targets(G,2,26,4);stand(G,R,26,23,13,4,'#4a5b78')}});finish(G,R,ri)},
 fg(G){G.rect(9,22,22,12,'#2a5bc4');G.rect(9,22,22,2,'#5f8ae0');G.rect(18,22,4,12,'#f4f8fc');G.rect(19,24,2,10,'#d5dde8');
   G.rect(5,24,5,9,'#2a5bc4');G.rect(30,22,5,5,'#2a5bc4');G.line(32,22,38,16,'#2a5bc4',3);G.rect(37,13,3,3,SKIN);
   G.rect(5,32,5,2,SKIN);G.rect(13,10,14,13,SKIN);G.rect(14,21,12,3,'#c9906a',0);
   G.rect(12,5,16,6,RED);G.rect(10,10,20,2,RED);G.rect(12,5,16,1,'#ff6a5a');G.rect(17,6,6,3,'#f4f8fc');
   G.rect(15,13,3,2,DK);G.rect(22,13,3,2,DK);G.set(15,13,'#fff');G.set(22,13,'#fff');G.rect(13,12,5,1,'#5a3420');G.rect(22,12,5,1,'#5a3420');
   G.rect(14,16,12,2,'#5a3420');G.rect(19,15,2,2,'#c9906a');G.rect(18,19,4,2,DK);G.rect(19,20,2,1,'#e8452a');
   G.rect(24,19,5,2,YEL);G.rect(28,18,3,3,'#d9a81a');G.set(29,19,DK);G.line(21,20,24,20,'#8a96a8')}},
cadeau:{pal:P0,
 bg(G,R,ri,p){glow(G,R,ri);const cs=['#d22a2a','#f2c230','#2a5bc4','#1d8f4a','#ffffff'];for(let i=0;i<16;i++)G.rect(R()*W,R()*30,1,2,cs[i%5])},
 fg(G){G.rect(7,18,26,15,'#d22a2a');G.rect(7,18,26,2,'#ff6a5a');G.rect(7,31,26,2,'#9a1a1a');G.rect(5,14,30,6,'#e8392a');G.rect(5,14,30,1,'#ff8a7a');G.rect(5,19,30,1,'#9a1a1a');
   G.rect(18,14,4,19,YEL);G.rect(18,14,1,19,'#ffe98a');G.rect(7,25,26,3,YEL);G.rect(7,25,26,1,'#ffe98a');
   G.ell(13,10,6,4,YEL);G.ell(27,10,6,4,YEL);G.ell(13,10,3,2,'#d22a2a');G.ell(27,10,3,2,'#d22a2a');G.rect(18,10,4,5,'#d9a81a');G.rect(19,11,2,2,'#ffe98a');
   G.line(20,10,16,4,YEL);G.line(20,10,24,4,YEL);sparkle(G,6,6,'#fff',true);sparkle(G,34,5,'#ffe98a',true);sparkle(G,3,22,'#fff',false)}},
chat:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{ry:25,amp:7,post(G){G.rect(32,20,1,8,WOODD);G.rect(31,19,3,2,'#d5dde8')}});finish(G,R,ri)},
 fg(G){G.ell(20,27,10,8,'#f4f8fc');G.ell(23,31,7,3,'#dbe8f5',0);G.line(31,30,36,24,'#f4f8fc',3);G.line(36,24,35,18,'#f4f8fc',3);G.rect(34,18,3,2,'#8a96a8');
   G.rect(13,30,5,4,'#f4f8fc');G.rect(22,30,5,4,'#f4f8fc');G.rect(14,33,3,1,'#dbe8f5');
   G.disc(18,15,8,'#f4f8fc');G.poly([[10,12],[11,3],[16,8]],'#f4f8fc');G.poly([[26,12],[25,3],[20,8]],'#f4f8fc');G.poly([[12,10],[12,5],[15,8]],'#f6a8b8',0);G.poly([[24,10],[24,5],[21,8]],'#f6a8b8',0);
   G.rect(12,14,3,3,'#3fa0e8');G.rect(21,14,3,3,'#3fa0e8');G.rect(13,14,1,3,DK);G.rect(22,14,1,3,DK);G.set(12,14,'#fff');G.set(21,14,'#fff');
   G.rect(17,18,2,1,'#f06a8a');G.set(16,19,DK);G.set(19,19,DK);G.set(17,20,DK);G.set(18,20,DK);
   G.rect(8,17,3,1,'#8a96a8');G.rect(25,17,3,1,'#8a96a8');G.rect(8,19,3,1,'#8a96a8');G.rect(25,19,3,1,'#8a96a8');
   G.rect(12,22,12,2,RED);G.rect(21,23,3,4,RED)}},
jackpot:{pal:P0,
 bg(G,R,ri){gradient(G,0,H,['#3a0a2a','#7a1a3a','#d9822a']);
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=Math.atan2(y-26,x-20);if(Math.floor((a+3.1416)*8/3.1416)%2===0&&dith(x,y,.35))G.set(x,y,'#ffc060')}
   for(let i=0;i<[8,12,16,22,30][ri];i++){G.set(R()*W,R()*30,i%2?'#fff0b0':'#ffd27a')}},
 fg(G,R){G.rect(8,24,24,10,'#8a5a34');G.rect(8,24,24,2,'#b07a48');G.rect(6,22,28,3,'#6b3d22');G.rect(8,28,24,1,'#f2c230');G.rect(18,26,4,5,'#f2c230');G.rect(19,27,2,2,DK);
   G.rect(8,24,2,10,'#f2c230');G.rect(30,24,2,10,'#f2c230');
   const coin=(x,y)=>{G.rect(x,y,4,4,YEL);G.rect(x+1,y+1,2,2,'#ffe98a');G.set(x+3,y+3,'#b8902a')};
   [[6,17],[10,10],[15,13],[24,5],[29,12],[32,18],[20,14],[22,20],[13,19],[28,22]].forEach(([x,y])=>coin(x,y));
   const cart=(x,y)=>{G.rect(x,y,2,4,'#d9a81a');G.rect(x,y,2,1,'#c9d2dd');G.rect(x,y+1,1,2,'#ffe98a')};
   cart(18,4);cart(10,4);cart(34,8);cart(4,10);cart(26,16);
   sparkle(G,8,3,'#fff',true);sparkle(G,32,3,'#fff',true)}},
yeti:{pal:P0,
 bg(G,R,ri,p){land(G,R,ri,p,{fn:peakFn(30,[[8,18],[30,22]],1.5),amp:0,ry:26,col:'#6f89aa',sl:15});finish(G,R,ri)},
 fg(G,R){const fur='#e8f0fa',fd='#b8c8e0';
   G.ell(20,26,11,9,fur);G.ell(20,16,9,8,fur);
   for(let i=0;i<14;i++){const a=i/14*6.283;if(i%2===0){G.set(20+Math.cos(a)*11,26+Math.sin(a)*9.6,fur);}}
   [[8,24],[7,28],[9,31],[31,31],[33,28],[32,24],[11,17],[29,17],[20,7],[14,9],[26,9]].forEach(([x,y])=>{G.rect(x,y,2,2,fur)});
   G.rect(5,22,6,9,fur);G.rect(29,14,6,3,fur);G.rect(33,9,4,7,fur);G.rect(33,6,4,3,fur);
   G.rect(5,29,6,2,fd);G.rect(11,31,6,3,fd);G.rect(23,31,6,3,fd);G.rect(11,20,3,10,fd,0);G.rect(26,24,3,6,fd,0);
   G.ell(20,17,6,5,'#8fb8e8');G.ell(20,17,5,4,'#bcd8f6');
   G.rect(15,14,3,3,'#fff');G.rect(22,14,3,3,'#fff');G.rect(16,15,2,2,DK);G.rect(23,15,2,2,DK);
   G.rect(13,12,5,1,fd);G.rect(22,12,5,1,fd);G.rect(15,20,10,1,DK);G.rect(14,19,1,1,DK);G.rect(25,19,1,1,DK);G.rect(17,21,6,1,'#f06a8a');G.rect(18,19,1,1,'#fff');G.rect(21,19,1,1,'#fff');
   G.rect(34,15,2,1,'#8fb8e8',0);G.rect(36,5,1,1,fur);}},
mystere:{pal:P0,
 bg(G,R,ri){gradient(G,0,H,['#0a0a1f','#1c1050','#3a1a6a']);
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-20)*.8,y-16);if(d<17&&dith(x,y,(17-d)/17*.7))G.set(x,y,'#4a2a8a')}
   for(let i=0;i<34;i++){G.set(R()*W,R()*H,R()<.25?'#ffe08a':(R()<.5?'#bfa8ff':'#ffffff'))}
   for(let i=0;i<4;i++)sparkle(G,Math.floor(R()*W),Math.floor(R()*H),'#fff',true)},
 fg(G){const gl=['01110','10001','00001','00010','00100','00000','00100'];
   gl.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='1')G.rect(5+i*6,3+j*4.4,6,5,j<4?'#ffe08a':'#ffe08a')});
   G.rect(5,3,30,1,'#ffe08a',0);G.rect(11,3,6,1,'#fff7c0');G.rect(5+24,3+4,6,5,'#ffe08a');
   G.rect(17,24,6,5,'#ffe08a');G.rect(17,32,6,4,'#ffe08a');G.rect(18,25,2,2,'#fff7c0')}}
};

/* ---------- assemblage ---------- */
function gearBG(G,R,ri){glow(G,R,ri)}
function render(card){
  const ri=RI[card.rar]===undefined?0:RI[card.rar],key=card.key,type=card.type;
  const Rb=mulberry(hash(key+'|bg')),Rf=mulberry(hash(key+'|fg'));
  const bg=mk(0),fg=mk(1);
  if(type==='site'){const s=SITE[key]||SITE.oberhof,p=NATP[card.nat]||P0;s.bg(bg,Rb,ri,p);s.fg(fg,Rf,ri,p)}
  else if(type==='pays'){const d=PAYS[key]||PAYS.NOR,p=NATP[key]||P0;
    land(bg,Rb,ri,p,{mid:d.mid?(G)=>d.mid(G,Rb,ri):null,post:d.post?(G)=>d.post(G,Rb,ri):null,ry:25,amp:7});finish(bg,Rb,ri);paysFg(fg,key)}
  else if(type==='event'){const e=EV[key]||EV.sprint;e.bg(bg,Rb,ri,e.pal||P0);e.fg(fg,Rf,ri)}
  else if(type==='gear'){const e=GEAR[key]||GEAR.carabine;gearBG(bg,Rb,ri);e.fg(fg,Rf,ri)}
  else{const e=SUR[key]||SUR.bonhomme;e.bg(bg,Rb,ri,e.pal||P0);e.fg(fg,Rf,ri)}
  fg.outline();
  return {bg:bg.url(),fg:fg.url()};
}
window.CardArt={render};
})();
