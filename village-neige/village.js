/* Le village des projets : scène 2.5D (projection isométrique 2:1) dessinée au canvas, dans le style « dessin animé »
   des lutins de Neige d'accueil. Tout est du dessin vectoriel : dégradés, ombres douces, personnages ronds. */
(function(){
"use strict";
var W=1600,H=3100,TW=44,TH=22,ZS=26,OX=690,OY=140;
var cv=document.getElementById("c"),ctx=cv.getContext("2d");
var DPR=Math.max(1,Math.min(window.devicePixelRatio||1,Math.sqrt(1.0e7/(1600*3100))));var VY0=0,VY1=3100;cv.width=W*DPR;cv.height=H*DPR;
var OFF=[0,0],CUR=[0,0,20,18];
/* étalement : le village est décalé vers le bas (et un peu vers les côtés) selon la profondeur ; chaque bâtiment se décale d'un bloc */
function OFFAT(x,y){var s=x+y,d=x-y,t=.36*Math.max(0,s-12),l=.1*d;return[t+l,t-l]}
function at(x,y){var o=OFFAT(x,y);CUR=[o[0],o[1],x,y]}
function K(y){return .88+.2*Math.min(1,Math.max(0,(y-200)/1000))} // perspective : plus petit au loin, plus grand devant
function P(x,y,z){z=z||0;x+=OFF[0];y+=OFF[1];return[OX+(x-y)*TW/2,OY+(x+y)*TH/2-z*ZS]}
function rnd(a,b){return a+Math.random()*(b-a)}
function rng(s){return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function hex(c){return[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}
function mix(a,b,t){var x=hex(a),y=hex(b);return"#"+[0,1,2].map(function(i){return("0"+Math.round(x[i]+(y[i]-x[i])*t).toString(16)).slice(-2)}).join("")}
function rgba(c,a){var x=hex(c);return"rgba("+x[0]+","+x[1]+","+x[2]+","+a+")"}
function lin(g,x0,y0,x1,y1,stops){var l=g.createLinearGradient(x0,y0,x1,y1);stops.forEach(function(s,i){l.addColorStop(s[0],s[1])});return l}

/* ---------- saisons : palette, ciel, habitants (comme les thèmes de l'appli) ---------- */
var SEASONS={
 hiver:{label:"Hiver",night:.62,sky:["#0d1740","#1d2d6b","#4a5fa6","#7e8ec8"],stars:1,moon:1,aurora:1,
  ground:["#eaf3fc","#cfe0f2","#b6cde6"],ice:1,water:["#bfe3f7","#8cc3e6"],snow:1,tree:["#2f6f58","#1f5443","#103a30"],pine:1,
  mnt:["#6d7fb5","#4d5f99","#38487f"],cap:"#ffffff",wall:["#e8d4b8","#d9b48a","#cfa27a"],roof:["#c44b4b","#3f6fb0","#3b8b5a","#8a5aa8"],
  hat:0,coats:["#d94a4a","#2f8f5a","#3a78d0","#e08a2f","#8a5ac8"],hats:["#d94a4a","#2f8f5a","#3a78d0"],flake:"snow",name:"lutins"},
 automne:{label:"Automne",night:.45,sky:["#241a46","#4a2b63","#a14d5e","#f0a35a"],stars:.7,moon:0,aurora:0,
  ground:["#d9a05c","#c4833f","#a8672c"],ice:0,water:["#6fa6c4","#3f7fa0"],snow:0,tree:["#e07a2f","#c4502a","#8f3a1f"],pine:0,
  mnt:["#7a5a7a","#5b3f63","#44304f"],cap:"#f3e6df",wall:["#ead3b0","#d8b283","#c99c6d"],roof:["#a8452e","#6b4a8a","#2f6f58","#c4802f"],
  hat:1,coats:["#e08a2f","#8a5ac8","#2f8f5a","#c4502a","#d94a8a"],hats:["#4b2a6b","#6b3a8b","#3a2a5a"],flake:"leaf",name:"sorciers"},
 printemps:{label:"Printemps",night:0,sky:["#8fd0f5","#b9e4fa","#e2f4fb","#fdf1e6"],stars:0,moon:0,aurora:0,
  ground:["#a8dc79","#8cc95f","#6fb04a"],ice:0,water:["#8fd6f2","#4fb2dc"],snow:0,tree:["#f4a8c4","#7fcf6a","#4fae52"],pine:0,
  mnt:["#9fb6dc","#7f97c4","#6a82b0"],cap:"#ffffff",wall:["#f6e6d0","#ecd0aa","#dcb98d"],roof:["#c44b4b","#3f8fb0","#e08a2f","#8a5aa8"],
  hat:3,coats:["#f7a9c4","#8fd0f5","#ffd966","#b5e08a","#c9a8f0"],hats:["#ffffff","#fbeaf2","#ffffff"],flake:"petal",name:"lapins"},
 ete:{label:"Été",night:0,sky:["#3f9fe6","#6fbdf0","#a9dcf7","#f3f1d8"],stars:0,moon:0,aurora:0,
  ground:["#8fd05a","#6cba45","#4f9c35"],ice:0,water:["#6fd0f0","#2fa0d6"],snow:0,tree:["#4fb04a","#2f8f3f","#1f6f33"],pine:0,
  mnt:["#8aa8d8","#6a8cc4","#566fa8"],cap:"#ffffff",wall:["#f8ecd2","#f0d4a0","#e0b97a"],roof:["#d9453a","#2f7fb0","#e0a02f","#3b8b5a"],
  hat:2,coats:["#ffd24a","#ff7a59","#3fc0d8","#8fd05a","#f06aa8"],hats:["#e8c66a","#e8c66a","#d9b050"],flake:"fly",name:"vacanciers"}
};
function autoSeason(){var m=new Date().getMonth()+1;return m>=12||m<=2?"hiver":m<=5?"printemps":m<=8?"ete":"automne"}
var q=new URLSearchParams(location.search),SEAS=SEASONS[q.get("saison")]?q.get("saison"):autoSeason(),T=SEASONS[SEAS];
var NIGHT=q.get("nuit")!==null?+q.get("nuit"):T.night;

/* ---------- le plan : bâtiments cliquables ---------- */
var SPOTS=[ // pin : point (monde) au-dessus duquel flotte l'étiquette
 {id:"garage",c:[6.5,21],name:"Le garage",sub:"208 GT Racing",page:"garage.html",pin:[6.5,21,2.6]},
 {id:"sport",c:[12.5,28],name:"La salle de sport",sub:"Ligne de Tir",page:"sport.html",pin:[11.5,28,3.6]},
 {id:"port",c:[33,24.5],name:"Le petit port",sub:"Cap sur Le Havre",page:"port.html",pin:[37.6,22.6,3]},
 {id:"remontee",c:[31.7,6.5],name:"La remontée mécanique",sub:"Ski Empire Idle",page:"remontee.html",pin:[31.5,6.5,3.2]},
 {id:"chateau",c:[5,8],name:"Le château",sub:"Chroniques de Val-Clair",page:"chateau.html",pin:[5.5,9,6.4]},
 {id:"mediatheque",c:[26.5,12],name:"La médiathèque",sub:"Tout télécharger",page:"mediatheque.html",pin:[26.5,12,3.6],soft:1},
 {id:"atelier",c:[13,14],name:"L'atelier des lutins",sub:"Neige d'accueil",page:"atelier.html",pin:[12.5,15,2.8]}
];
var LIST=[]; // objets dessinés, triés par profondeur
var LIGHTS=[]; // lumières additives (fenêtres, lampadaires), recalculées à chaque image
var HITS={}; // zone cliquable de chaque spot (écran)
function add(depth,fn,tag){var o=[CUR[0],CUR[1]],a;OFF=o;a=P(CUR[2],CUR[3],0);OFF=[0,0];
  LIST.push({d:depth+o[0]+o[1],tag:tag,fn:function(){if(a[1]+120<VY0||a[1]-480>VY1)return;OFF=o;var k=K(a[1]);ctx.save();ctx.translate(a[0],a[1]);ctx.scale(k,k);ctx.translate(-a[0],-a[1]);fn();ctx.restore();OFF=[0,0]}})}

/* ---------- primitives 2.5D ---------- */
function path(pts){ctx.beginPath();pts.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.closePath()}
function shadowFoot(x0,y0,w,d,a){var o=.7;path([P(x0-o,y0+o),P(x0+w-o,y0+o),P(x0+w-o,y0+d+o),P(x0-o,y0+d+o)]);ctx.fillStyle="rgba(10,20,50,"+(a||.22)+")";ctx.fill()}
var FU=32; // unités locales d'une face : 1/32 de tuile
function faceY(Y,fn){ctx.save();ctx.transform(TW/2/FU,TH/2/FU,0,-ZS/FU,OX-(Y+OFF[1])*TW/2+OFF[0]*TW/2,OY+(Y+OFF[1])*TH/2+OFF[0]*TH/2);fn();ctx.restore()} // u = x, v = z
function faceX(X,fn){ctx.save();ctx.transform(-TW/2/FU,TH/2/FU,0,-ZS/FU,OX+(X+OFF[0])*TW/2-OFF[1]*TW/2,OY+(X+OFF[0])*TH/2+OFF[1]*TH/2);fn();ctx.restore()} // u = y, v = z
function box(x0,y0,w,d,h,c,z0){z0=z0||0;var x1=x0+w,y1=y0+d,top=z0+h;
  var L=[P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,top),P(x0,y1,top)],R=[P(x1,y1,z0),P(x1,y0,z0),P(x1,y0,top),P(x1,y1,top)],Tp=[P(x0,y0,top),P(x1,y0,top),P(x1,y1,top),P(x0,y1,top)];
  path(L);ctx.fillStyle=lin(ctx,0,L[2][1],0,L[0][1],[[0,c.l],[1,mix(c.l,"#10204a",.18)]]);ctx.fill();
  path(R);ctx.fillStyle=lin(ctx,0,R[2][1],0,R[0][1],[[0,c.r],[1,mix(c.r,"#10204a",.22)]]);ctx.fill();
  if(c.top){path(Tp);ctx.fillStyle=c.top;ctx.fill()}}
function gable(x0,y0,w,d,h,rh,axis,c,snow,ov){ov=ov||.25;var x1=x0+w,y1=y0+d,xm=x0+w/2,ym=y0+d/2,sn=snow?"#f6faff":null;
  function slope(a,b,cc,b2,a2){ // a,b : points de l'égout ; a2,b2 : points du faîte
    path([a,b,b2,a2]);ctx.fillStyle=cc;ctx.fill();
    if(sn){var t=.62;var s1=[a2[0]+(a[0]-a2[0])*t,a2[1]+(a[1]-a2[1])*t],s2=[b2[0]+(b[0]-b2[0])*t,b2[1]+(b[1]-b2[1])*t];
      ctx.beginPath();ctx.moveTo(a2[0],a2[1]);ctx.lineTo(b2[0],b2[1]);
      var n=6;for(var i=0;i<=n;i++){var u=i/n,px=s2[0]+(s1[0]-s2[0])*u,py=s2[1]+(s1[1]-s2[1])*u+Math.sin(u*9+a[0])*1.8+3;ctx.lineTo(px,py)}
      ctx.closePath();ctx.fillStyle=lin(ctx,0,a2[1],0,a2[1]+24,[[0,"#ffffff"],[1,"#d9e8f7"]]);ctx.fill()}}
  if(axis==="x"){ // faîte parallèle à x : pente sud visible + pignon est
    var A=P(x0-ov,y1+ov,h),B=P(x1+ov,y1+ov,h),B2=P(x1+ov,ym,h+rh),A2=P(x0-ov,ym,h+rh);
    path([P(x1,y0,h),P(x1,y1,h),P(x1,ym,h+rh)]);ctx.fillStyle=c.gable||c.r;ctx.fill();
    slope(A,B,c.slope,B2,A2)}
  else{ // faîte parallèle à y : pente est visible + pignon sud
    var A=P(x1+ov,y0-ov,h),B=P(x1+ov,y1+ov,h),B2=P(xm,y1+ov,h+rh),A2=P(xm,y0-ov,h+rh);
    path([P(x0,y1,h),P(x1,y1,h),P(xm,y1,h+rh)]);ctx.fillStyle=c.gable||c.l;ctx.fill();
    slope(A,B,c.slope2||c.slope,B2,A2)}}
function glass(u,v,w,h,lit,flick){ // fenêtre dans le repère d'une face (unités 1/32 de tuile)
  ctx.fillStyle="#3a2f2a";ctx.fillRect(u-2,v-2,w+4,h+4);
  var on=NIGHT>.05||lit==="always";
  ctx.fillStyle=on?lin(ctx,0,v+h,0,v,[[0,"#ffcf6b"],[1,"#ffe9a8"]]):lin(ctx,0,v+h,0,v,[[0,"#cfe9fb"],[1,"#eaf6ff"]]);ctx.fillRect(u,v,w,h);
  ctx.fillStyle="#3a2f2a";ctx.fillRect(u+w/2-.7,v,1.4,h);ctx.fillRect(u,v+h/2-.7,w,1.4)}
function glow(x,y,r,col,a){LIGHTS.push([x,y,r,col,a])}
function ball(x,y,r,l,d){var g=ctx.createRadialGradient(x-r*.35,y-r*.4,0,x-r*.35,y-r*.4,r*1.45);g.addColorStop(0,l);g.addColorStop(1,d);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,6.3);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.55)";ctx.beginPath();ctx.arc(x-r*.38,y-r*.42,r*.2,0,6.3);ctx.fill()}
function cyl(cx,cy,r,h,c1,c2){ // tour ronde, (cx,cy) = centre du pied à l'écran
  var rx=r*TW/2*1.4142,ry=r*TH/2*1.4142,hh=h*ZS;
  var g=lin(ctx,cx-rx,0,cx+rx,0,[[0,c1],[.55,c2],[1,mix(c2,"#10204a",.35)]]);
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(cx-rx,cy);ctx.lineTo(cx-rx,cy-hh);ctx.ellipse(cx,cy-hh,rx,ry,0,Math.PI,0,true);ctx.lineTo(cx+rx,cy);ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI);ctx.closePath();ctx.fill();
  return{rx:rx,ry:ry,top:cy-hh}}
function cone(cx,cy,rx,ry,h,col,snow){ // toit conique posé sur une ellipse (cx,cy)
  ctx.fillStyle=lin(ctx,cx-rx,0,cx+rx,0,[[0,mix(col,"#ffffff",.15)],[.6,col],[1,mix(col,"#10204a",.3)]]);
  ctx.beginPath();ctx.moveTo(cx-rx*1.12,cy);ctx.lineTo(cx,cy-h);ctx.lineTo(cx+rx*1.12,cy);ctx.ellipse(cx,cy,rx*1.12,ry*1.12,0,0,Math.PI);ctx.closePath();ctx.fill();
  if(snow){ctx.fillStyle="#f6faff";ctx.beginPath();ctx.moveTo(cx-rx*.42,cy-h*.62);ctx.lineTo(cx,cy-h);ctx.lineTo(cx+rx*.42,cy-h*.62);ctx.quadraticCurveTo(cx+rx*.2,cy-h*.5,cx,cy-h*.6);ctx.quadraticCurveTo(cx-rx*.2,cy-h*.5,cx-rx*.42,cy-h*.62);ctx.fill()}}
function smoke(x,y,t,n){for(var i=0;i<(n||4);i++){var k=((t*.4+i/(n||4))%1);ctx.fillStyle="rgba(235,240,250,"+(.55*(1-k))+")";ctx.beginPath();ctx.arc(x+Math.sin(k*5+i)*4+k*10,y-k*34,3+k*6,0,6.3);ctx.fill()}}

/* ---------- arbres ---------- */
function pine(x,y,s,sn){s=s||1;ctx.fillStyle="rgba(10,20,50,.2)";ctx.beginPath();ctx.ellipse(x-4*s,y+1,14*s,5*s,0,0,6.3);ctx.fill();
  ctx.fillStyle="#6b4a2b";ctx.fillRect(x-2*s,y-8*s,4*s,9*s);
  for(var i=0;i<3;i++){var w=(16-i*3.6)*s,yy=y-8*s-i*11*s;
    ctx.fillStyle=lin(ctx,x-w,0,x+w,0,[[0,T.tree[0]],[.5,T.tree[1]],[1,T.tree[2]]]);
    ctx.beginPath();ctx.moveTo(x-w,yy);ctx.lineTo(x,yy-17*s);ctx.lineTo(x+w,yy);ctx.quadraticCurveTo(x,yy+4*s,x-w,yy);ctx.fill();
    if(T.snow){ctx.fillStyle="#f6faff";ctx.beginPath();ctx.moveTo(x-w*.62,yy-6.5*s);ctx.lineTo(x,yy-17*s);ctx.lineTo(x+w*.62,yy-6.5*s);ctx.quadraticCurveTo(x+w*.3,yy-3*s,x,yy-6*s);ctx.quadraticCurveTo(x-w*.3,yy-3*s,x-w*.62,yy-6.5*s);ctx.fill()}}}
function round(x,y,s,seed){s=s||1;ctx.fillStyle="rgba(10,20,50,.2)";ctx.beginPath();ctx.ellipse(x-4*s,y+1,15*s,5*s,0,0,6.3);ctx.fill();
  ctx.fillStyle="#6b4a2b";ctx.fillRect(x-2.2*s,y-14*s,4.4*s,15*s);
  var c=T.tree,pick=c[(seed|0)%c.length];
  ball(x,y-28*s,15*s,mix(pick,"#ffffff",.28),mix(pick,"#10204a",.25));ball(x-9*s,y-21*s,10*s,mix(pick,"#ffffff",.2),mix(pick,"#10204a",.3));ball(x+9*s,y-22*s,10*s,mix(pick,"#ffffff",.15),mix(pick,"#10204a",.28));
  if(T.snow){ctx.fillStyle="rgba(255,255,255,.9)";ctx.beginPath();ctx.ellipse(x,y-40*s,9*s,3.5*s,0,0,6.3);ctx.fill()}}
var LK={cx:850,cy:1990,rx:1050,ry:900};
function lakeInside(sx,sy,m){var dx=(sx-LK.cx)/LK.rx,dy=(sy-LK.cy)/LK.ry;return Math.hypot(dx,dy)<lakeShape(Math.atan2(dy,dx))*(m||1)}
function lakePoly(k,n){var pts=[];for(var i=0;i<n;i++){var a=i/n*6.2832,r=lakeShape(a);pts.push([LK.cx+Math.cos(a)*(LK.rx*r+k),LK.cy+Math.sin(a)*(LK.ry*r+k)])}return pts}
function islandPoly(cx,cy,rx,ry,seed){var pts=[],n=40;for(var i=0;i<n;i++){var a=i/n*6.2832,r=1+.16*Math.sin(3*a+seed)+.1*Math.sin(5*a+seed*2)+.05*Math.sin(8*a);pts.push([cx+Math.cos(a)*rx*r,cy+Math.sin(a)*ry*r])}return pts}
function inLakeOld(x,y){var o=OFFAT(33,24.5),a=OFFAT(x,y);var dx=(x+a[0]-(39+o[0]))/9.6,dy=(y+a[1]-(25.5+o[1]))/6.8;return Math.hypot(dx,dy)<lakeShape(Math.atan2(dy,dx))*1.12}
function tree(x,y,s,seed){at(x,y);OFF=OFFAT(x,y);var pp=P(x,y);OFF=[0,0];if(lakeInside(pp[0],pp[1],1.06))return;add(x+y,function(){var p=P(x,y);(T.pine||(seed|0)%3===0?pine:round)(p[0],p[1],s,seed)})}

/* ---------- bâtiments ---------- */
function wallC(i){var w=T.wall[i%3];return{l:w,r:mix(w,"#2a2f66",.28),top:mix(w,"#ffffff",.3)}}
function roofC(i){var r=T.roof[i%T.roof.length];return{slope:r,slope2:mix(r,"#10204a",.18),l:mix(r,"#2a2f66",.1),r:mix(r,"#2a2f66",.25),gable:mix("#e8d4b8","#2a2f66",.2)}}
function sign(u,v,w,h,txt,bg,fg,size){ctx.fillStyle="rgba(0,0,0,.25)";ctx.fillRect(u+1.5,v-1.5,w,h);ctx.fillStyle=bg;ctx.fillRect(u,v,w,h);ctx.strokeStyle=fg;ctx.lineWidth=1;ctx.strokeRect(u+1.5,v+1.5,w-3,h-3);
  ctx.save();ctx.translate(u+w/2,v+h/2);ctx.scale(1,-1);ctx.fillStyle=fg;ctx.font="700 "+(size||8)+"px Trebuchet MS,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(txt,0,.5);ctx.restore()}
// dans le repère d'une face, l'axe v monte : on retourne le texte avec scale(1,-1) (voir sign)
function house(x,y,w,d,wi,ri,axis,id){
  var c=wallC(wi),rf=roofC(ri),cx=x+w/2,cy=y+d/2,h=1.7,rh=1.3;at(cx,cy);
  add(cx+cy,function(){shadowFoot(x,y,w,d);box(x,y,w,d,h,c);
    faceY(y+d,function(){glass((x+.55)*FU,.7*FU,.55*FU,.6*FU);glass((x+w-1.1)*FU,.7*FU,.55*FU,.6*FU);
      var dx=(x+w/2-.3)*FU;ctx.fillStyle="#6b3f24";ctx.fillRect(dx,0,.6*FU,1.15*FU);ctx.fillStyle="#f2c14e";ctx.fillRect(dx+.45*FU,.5*FU,2,2)});
    faceX(x+w,function(){glass((y+d/2-.3)*FU,.7*FU,.6*FU,.6*FU)});
    gable(x,y,w,d,h,rh,axis||"x",rf,T.snow);
    var ch=P(x+w*.7,y+d*.35,h+rh*.8);ctx.fillStyle="#8a4a3a";ctx.fillRect(ch[0]-3,ch[1]-12,7,13);if(T.snow){ctx.fillStyle="#fff";ctx.fillRect(ch[0]-4,ch[1]-14,9,3)}
    if(NIGHT>.05||T.snow)smoke(ch[0]+1,ch[1]-14,performance.now()/1000+x,3);
    var a=P(x+w*.25,y+d,h*.55),b=P(x+w*.75,y+d,h*.55);glow(a[0],a[1],26,"#ffbf5a",.55);glow(b[0],b[1],26,"#ffbf5a",.55)})}
function fence(x0,y0,x1,y1){var n=Math.round(Math.hypot(x1-x0,y1-y0)*2);for(var i=0;i<=n;i++){var x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;(function(x,y){add(x+y+.01,function(){var p=P(x,y);ctx.fillStyle="#8a5a33";ctx.fillRect(p[0]-1.5,p[1]-9,3,10);if(T.snow){ctx.fillStyle="#fff";ctx.fillRect(p[0]-2.2,p[1]-11,4.4,3)}})})(x,y)}}
function lamp(x,y){at(x,y);add(x+y+.05,function(){var p=P(x,y);ctx.fillStyle="#2c2f45";ctx.fillRect(p[0]-1.4,p[1]-30,2.8,31);ctx.fillRect(p[0]-5,p[1]-33,10,4);
  ctx.fillStyle=NIGHT>.05?"#ffe39a":"#fff1c8";ctx.beginPath();ctx.ellipse(p[0],p[1]-29,3.2,4,0,0,6.3);ctx.fill();if(T.snow){ctx.fillStyle="#fff";ctx.fillRect(p[0]-5.5,p[1]-36,11,3)}
  glow(p[0],p[1]-28,30,"#ffcf6b",.55)})}

function buildAll(){
 LIST.length=0;
 /* --- château (Val-Clair) sur sa butte --- */
 (function(){at(5,8);var X0=1,Y0=4,X1=9,Y1=12,th=.9,wh=3.1,stone=T.snow?{l:"#cfc7c6",r:"#9b93a8",top:"#f1ecf0"}:{l:"#d3c3a4",r:"#a8977f",top:"#ece0c8"};
  function wallBox(x,y,w,d,key){add(key,function(){box(x,y,w,d,wh,stone);merlons(x,y,w,d,wh,stone)})}
  function merlons(x,y,w,d,h,c){ // créneaux sur les deux arêtes avant du dessus
    var n=Math.round(Math.max(w,d)*2.2);for(var i=0;i<n;i++){var t=(i+.5)/n,px,py;
      if(w>d){px=x+w*t;py=y+d}else{px=x+w;py=y+d*t}var p=P(px,py,h);ctx.fillStyle=stone.l;ctx.fillRect(p[0]-3,p[1]-6,5,7);ctx.fillStyle=stone.top;ctx.fillRect(p[0]-3,p[1]-7,5,2)}}
  function tower(cx,cy,r,h,roof,key){add(key,function(){var p=P(cx,cy),b=cyl(p[0],p[1],r,h,"#e0d5bd","#b3a58a");
    var rx=b.rx,ry=b.ry;ctx.fillStyle="#8a7d68";ctx.beginPath();ctx.ellipse(p[0],b.top,rx,ry,0,0,6.3);ctx.fill();
    cone(p[0],b.top,rx,ry,2.3*ZS,roof,T.snow);ctx.fillStyle="#4a3828";ctx.fillRect(p[0]-1,b.top-2.3*ZS-12,2,14);
    ctx.fillStyle="#e84a4a";ctx.beginPath();ctx.moveTo(p[0]+1,b.top-2.3*ZS-12);ctx.lineTo(p[0]+13,b.top-2.3*ZS-8);ctx.lineTo(p[0]+1,b.top-2.3*ZS-4);ctx.fill();
    // meurtrière éclairée
    ctx.fillStyle=NIGHT>.05?"#ffd98a":"#3a2f2a";ctx.fillRect(p[0]-2,b.top+ZS*1.2,4,12);glow(p[0],b.top+ZS*1.5,22,"#ffbf5a",.5)})}
  var roofT="#4a5fa6";
  add((X0+X1)/2+Y0+.5,function(){shadowFoot(X0,Y0,X1-X0,Y1-Y0,.18)});
  wallBox(X0+.8,Y0,X1-X0-1.6,th,(X0+X1)/2+Y0+th/2);          // mur nord-est (au fond)
  wallBox(X0,Y0+.8,th,Y1-Y0-1.6,X0+th/2+(Y0+Y1)/2);          // mur nord-ouest
  tower(X0,Y0,1.25,4.2,roofT,X0+Y0);
  tower(X1,Y0,1.25,4.2,roofT,X1+Y0+.2);tower(X0,Y1,1.25,4.2,roofT,X0+Y1+.2);
  // donjon
  add(5+8.4,function(){var kx=3.6,ky=5.6,kw=3.2,kd=3.2,kh=5.4;box(kx,ky,kw,kd,kh,{l:"#d9ccb0",r:"#a8977f",top:"#ece0c8"});
    faceY(ky+kd,function(){glass((kx+.55)*FU,2.6*FU,.55*FU,.9*FU);glass((kx+2.1)*FU,2.6*FU,.55*FU,.9*FU);glass((kx+1.3)*FU,4.0*FU,.6*FU,.9*FU)});
    faceX(kx+kw,function(){glass((ky+.7)*FU,2.6*FU,.6*FU,.9*FU);glass((ky+1.9)*FU,3.9*FU,.6*FU,.9*FU)});
    gable(kx,ky,kw,kd,kh,2.2,"x",{slope:roofT,gable:"#c9bda0",r:"#a8977f"},T.snow,.35);
    var f=P(kx+kw/2,ky+kd/2,kh+2.2);ctx.fillStyle="#4a3828";ctx.fillRect(f[0],f[1]-16,2,18);ctx.fillStyle="#ffd23f";ctx.beginPath();ctx.moveTo(f[0]+2,f[1]-16);ctx.lineTo(f[0]+15,f[1]-12);ctx.lineTo(f[0]+2,f[1]-8);ctx.fill();
    var a=P(kx+1.2,ky+kd,3),b=P(kx+kw-.4,ky,3.6);glow(a[0],a[1],40,"#ffbf5a",.55);glow(b[0],b[1],40,"#ffbf5a",.45)});
  wallBox(X1-th,Y0+.8,th,Y1-Y0-1.6,X1-th/2+(Y0+Y1)/2+1.5);   // mur est (devant)
  add((X0+X1)/2+Y1-th/2+1.5,function(){ // mur sud avec la porte
    box(X0+.8,Y1-th,X1-X0-1.6,th,wh,stone);merlons(X0+.8,Y1-th,X1-X0-1.6,th,wh,stone);
    faceY(Y1,function(){var gx=5*FU;ctx.fillStyle="#3a2c22";ctx.beginPath();ctx.moveTo(gx-18,0);ctx.lineTo(gx-18,34);ctx.arc(gx,34,18,Math.PI,0);ctx.lineTo(gx+18,0);ctx.fill();
      ctx.fillStyle=NIGHT>.05?"#ffcf7a":"#6b4a2b";ctx.beginPath();ctx.moveTo(gx-13,0);ctx.lineTo(gx-13,32);ctx.arc(gx,32,13,Math.PI,0);ctx.lineTo(gx+13,0);ctx.fill();
      ctx.strokeStyle="#2c2018";ctx.lineWidth=1.4;for(var i=-9;i<=9;i+=6){ctx.beginPath();ctx.moveTo(gx+i,0);ctx.lineTo(gx+i,40);ctx.stroke()}
      [[-26],[26]].forEach(function(t){ctx.fillStyle="#5a4030";ctx.fillRect(gx+t[0]-1,22,2,8);ctx.fillStyle="#ffb02e";ctx.beginPath();ctx.ellipse(gx+t[0],33,3,5,0,0,6.3);ctx.fill()})});
    var g=P(5,Y1,1.2);glow(g[0],g[1],70,"#ffb050",.7);
    faceY(Y1,function(){glass(2.2*FU,1.7*FU,.5*FU,.8*FU);glass(8*FU,1.7*FU,.5*FU,.8*FU)})});
  tower(X1,Y1,1.25,4.2,roofT,X1+Y1+1.6);
 })();
 /* --- église --- */
 (function(){at(17.5,5.5);var x=16,y=2,w=3,d=7,h=2.4,cx=x+w/2,cy=y+d/2;
  add(cx+cy,function(){shadowFoot(x,y,w,d);box(x,y,w,d,h,{l:"#efe6d6",r:"#b9aebd",top:"#fff"});
    faceX(x+w,function(){[0,1,2].forEach(function(i){var u=(y+1+i*1.9)*FU;ctx.fillStyle="#3a2f2a";ctx.beginPath();ctx.moveTo(u-1,26);ctx.lineTo(u-1,48);ctx.arc(u+4,48,5,Math.PI,0);ctx.lineTo(u+9,26);ctx.fill();
      ctx.fillStyle=NIGHT>.05?"#ffd98a":"#9fd0f0";ctx.beginPath();ctx.moveTo(u,28);ctx.lineTo(u,48);ctx.arc(u+4,48,4,Math.PI,0);ctx.lineTo(u+8,28);ctx.fill()})});
    gable(x,y,w,d,h,1.5,"y",{slope:"#6b5a8a",slope2:"#5a4a78",gable:"#efe6d6",l:"#efe6d6"},T.snow,.3);
    var g=P(x+w,y+d/2,1.6);glow(g[0],g[1],60,"#ffbf5a",.5)});
  var tx=16.3,ty=9,tw=2.4,td=2.4,th=4.6;
  add(tx+tw/2+ty+td/2+.2,function(){shadowFoot(tx,ty,tw,td,.2);box(tx,ty,tw,td,th,{l:"#f3ead9",r:"#b9aebd",top:"#fff"});
    faceY(ty+td,function(){var gx=(tx+tw/2)*FU;ctx.fillStyle="#3a2418";ctx.beginPath();ctx.moveTo(gx-11,0);ctx.lineTo(gx-11,26);ctx.arc(gx,26,11,Math.PI,0);ctx.lineTo(gx+11,0);ctx.fill();
      ctx.fillStyle=NIGHT>.05?"#ffcf7a":"#6b4a2b";ctx.beginPath();ctx.moveTo(gx-8,0);ctx.lineTo(gx-8,25);ctx.arc(gx,25,8,Math.PI,0);ctx.lineTo(gx+8,0);ctx.fill();
      ctx.fillStyle="#3a2f2a";ctx.beginPath();ctx.arc(gx,88,9,0,6.3);ctx.fill();ctx.fillStyle="#fdf6e0";ctx.beginPath();ctx.arc(gx,88,7.4,0,6.3);ctx.fill();ctx.strokeStyle="#3a2f2a";ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(gx,88);ctx.lineTo(gx,82);ctx.moveTo(gx,88);ctx.lineTo(gx+4,90);ctx.stroke();
      ctx.fillStyle="#3a2f2a";ctx.fillRect(gx-5,112,10,24);ctx.fillStyle=NIGHT>.05?"#ffd98a":"#9fd0f0";ctx.fillRect(gx-3.5,114,7,20)});
    var b=P(tx+tw/2,ty+td/2,th),rx=tw*TW/2*.7,ry=tw*TH/2*.7;cone(b[0],b[1]+8,rx*1.2,ry*1.2,4.3*ZS,"#6b5a8a",T.snow);
    var t=P(tx+tw/2,ty+td/2,th+3.4);ctx.fillStyle="#ffd23f";ctx.fillRect(t[0]-1,t[1]-16,2.4,17);ctx.fillRect(t[0]-5,t[1]-11,10,2.4);
    var g=P(tx+tw/2,ty+td,.7);glow(g[0],g[1],44,"#ffbf5a",.6)})
 })();
 /* --- médiathèque rétro --- */
 (function(){at(26.5,12);var x=24,y=10,w=5,d=4,h=2.7,cx=x+w/2,cy=y+d/2;
  add(cx+cy,function(){shadowFoot(x,y,w,d);box(x,y,w,d,h,{l:"#2fb5ad",r:"#1c7f86",top:"#7fe0d6"});
    // bandeau rétro rose/jaune
    faceY(y+d,function(){ctx.fillStyle="#ff4fa3";ctx.fillRect(x*FU,2.05*FU,w*FU,.28*FU);ctx.fillStyle="#ffd23f";ctx.fillRect(x*FU,1.78*FU,w*FU,.2*FU);
      // grande vitrine à écrans cathodiques
      for(var i=0;i<3;i++){var u=(x+.45+i*1.45)*FU;ctx.fillStyle="#2a2038";ctx.fillRect(u-2,.4*FU-2,1.25*FU+4,.95*FU+4);
        var f=Math.floor(performance.now()/260+i)%3;ctx.fillStyle=["#7ff0ff","#ff7ad0","#fff08a"][f];ctx.fillRect(u,.4*FU,1.25*FU,.95*FU);
        ctx.fillStyle="rgba(255,255,255,.25)";ctx.fillRect(u,.4*FU,1.25*FU,.28*FU);for(var k=0;k<5;k++){ctx.fillStyle="rgba(0,0,0,.12)";ctx.fillRect(u,.4*FU+k*5,1.25*FU,1.2)}}
      // porte vitrée
      var dx=(x+w-1.1)*FU;ctx.fillStyle="#2a2038";ctx.fillRect(dx-2,0,.8*FU+4,1.3*FU);ctx.fillStyle="#bff3ff";ctx.fillRect(dx,0,.8*FU,1.26*FU);
      // enseigne néon
      var on=(Math.floor(performance.now()/90)%37)!==0;ctx.font="800 19px Trebuchet MS,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.save();ctx.translate((x+w/2)*FU,2.38*FU);ctx.scale(1,-1);ctx.shadowColor="#ff4fa3";ctx.shadowBlur=on?10:0;ctx.fillStyle=on?"#ffe0f0":"#8a5a78";ctx.fillText("MÉDIATHÈQUE",0,0);ctx.shadowBlur=0;ctx.restore();});
    faceX(x+w,function(){ // cassettes et disquettes géantes sur le pignon
      for(var i=0;i<2;i++){var u=(y+.7+i*1.8)*FU;ctx.fillStyle="#ffd23f";ctx.fillRect(u,.6*FU,1.2*FU,.8*FU);ctx.fillStyle="#2a2038";ctx.fillRect(u+4,.95*FU,1.2*FU-8,.34*FU);ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(u+13,.95*FU+5,4,0,6.3);ctx.arc(u+26,.95*FU+5,4,0,6.3);ctx.fill()}});
    // toit plat + auvent rayé + antenne parabolique
    var Tp=[P(x-.15,y-.15,h),P(x+w+.15,y-.15,h),P(x+w+.15,y+d+.15,h),P(x-.15,y+d+.15,h)];path(Tp);ctx.fillStyle=T.snow?"#eaf4ff":"#7fe0d6";ctx.fill();
    var a=P(x+1,y+1,h);ctx.strokeStyle="#c9d4e6";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0],a[1]-20);ctx.stroke();ctx.fillStyle="#e8eefc";ctx.beginPath();ctx.ellipse(a[0]+3,a[1]-22,9,5,-.5,0,6.3);ctx.fill();
    var g=P(x+w/2,y+d,.8);glow(g[0],g[1],110,"#ff6fb8",.45);glow(g[0]-30,g[1]-6,70,"#7ff0ff",.5);
    var aw=3;for(var i=0;i<10;i++){var t0=x+i*w/10,t1=x+(i+1)*w/10;path([P(t0,y+d+.9,1.55),P(t1,y+d+.9,1.55),P(t1,y+d,1.95),P(t0,y+d,1.95)]);ctx.fillStyle=i%2?"#ffffff":"#ff4fa3";ctx.fill()}
    })
 })();
 /* --- atelier des lutins (Neige d'accueil) --- */
 (function(){at(13,14);var x=11,y=12,w=4,d=4,h=2,cx=x+w/2,cy=y+d/2;
  add(cx+cy,function(){shadowFoot(x,y,w,d);box(x,y,w,d,h,{l:"#e9c9a0",r:"#b88e6a",top:"#f4dcc0"});
    faceY(y+d,function(){var gx=(x+w/2)*FU;ctx.fillStyle="#2a6a42";ctx.beginPath();ctx.moveTo(gx-13,0);ctx.lineTo(gx-13,38);ctx.arc(gx,38,13,Math.PI,0);ctx.lineTo(gx+13,0);ctx.fill();ctx.fillStyle="#d94a4a";ctx.fillRect(gx-1,0,2,52);
      glass((x+.5)*FU,.8*FU,.7*FU,.7*FU,"always");glass((x+w-1.2)*FU,.8*FU,.7*FU,.7*FU,"always");sign((x+w/2-.9)*FU,1.62*FU,1.8*FU,.34*FU,"ATELIER","#2a6a42","#ffe9a8",8)});
    faceX(x+w,function(){glass((y+1)*FU,.8*FU,.7*FU,.7*FU,"always");glass((y+2.4)*FU,.8*FU,.7*FU,.7*FU,"always")});
    gable(x,y,w,d,h,1.6,"x",{slope:"#d94a4a",gable:"#e9c9a0",r:"#b88e6a"},true,.3);
    var ch=P(x+w*.2,y+d*.3,h+1.1);ctx.fillStyle="#8a4a3a";ctx.fillRect(ch[0]-4,ch[1]-17,9,18);ctx.fillStyle="#fff";ctx.fillRect(ch[0]-5,ch[1]-20,11,4);smoke(ch[0],ch[1]-20,performance.now()/1000,5);
    var g=P(x+w/2,y+d,.9);glow(g[0],g[1],80,"#ffbf5a",.55);
    // cadeaux empilés devant
    [[x+w+.3,y+d-.6,"#d94a4a"],[x+w+.9,y+d-.3,"#3a78d0"],[x+w+.35,y+d+.2,"#2f8f5a"]].forEach(function(gf){var p=P(gf[0],gf[1]);ctx.fillStyle=gf[2];ctx.fillRect(p[0]-6,p[1]-9,12,10);ctx.fillStyle="#ffd23f";ctx.fillRect(p[0]-1,p[1]-9,2,10);ctx.fillRect(p[0]-6,p[1]-5,12,2)})})
 })();
 /* --- garage (208 GT Racing) --- */
 (function(){at(6.5,21);var x=4,y=19,w=5,d=4,h=2.1,cx=x+w/2,cy=y+d/2;
  add(cx+cy,function(){shadowFoot(x,y,w,d);box(x,y,w,d,h,{l:"#9fb3c8",r:"#6f86a2",top:"#dfe8f1"});
    faceY(y+d,function(){var u=(x+1)*FU;ctx.fillStyle="#2a3140";ctx.fillRect(u-3,0,3*FU+6,1.62*FU);ctx.fillStyle="#c9d3df";ctx.fillRect(u,0,3*FU,1.55*FU);
      for(var i=0;i<8;i++){ctx.fillStyle="rgba(60,80,110,.28)";ctx.fillRect(u,i*6.2,3*FU,1.3)}
      ctx.fillStyle="#ffd23f";ctx.fillRect(u,1.55*FU-3,3*FU,3);
      sign((x+1.1)*FU,1.7*FU,2.8*FU,.36*FU,"GARAGE · 208 GT","#d9453a","#ffffff",8);
      glass((x+.3)*FU,.7*FU,.4*FU,.6*FU);glass((x+w-.7)*FU,.7*FU,.4*FU,.6*FU)});
    faceX(x+w,function(){glass((y+.8)*FU,.8*FU,.7*FU,.7*FU);glass((y+2.4)*FU,.8*FU,.7*FU,.7*FU)});
    gable(x,y,w,d,h,.9,"x",{slope:"#5a6f8c",gable:"#9fb3c8",r:"#6f86a2"},T.snow,.25);
    var g=P(x+2.5,y+d,.8);glow(g[0],g[1],70,"#ffe3a0",.5)});
  // la 208 devant le garage
  add(x+w/2+y+d+1.1,function(){var Y=y+d+1.15;faceY(Y,function(){var u=(x+2.3)*FU,ex=0;
    ctx.fillStyle="rgba(10,20,50,.25)";ctx.beginPath();ctx.ellipse(u+28,-1,36,3,0,0,6.3);ctx.fill();
    ctx.fillStyle=lin(ctx,0,26,0,6,[[0,"#c9302c"],[1,"#ef5a50"]]);ctx.beginPath();ctx.moveTo(u,7);ctx.quadraticCurveTo(u-2,15,u+5,16);ctx.lineTo(u+16,18);ctx.quadraticCurveTo(u+24,27,u+36,26);ctx.lineTo(u+48,17);ctx.quadraticCurveTo(u+62,15,u+60,7);ctx.lineTo(u,7);ctx.fill();
    ctx.fillStyle="#bfe6ff";ctx.beginPath();ctx.moveTo(u+19,18);ctx.quadraticCurveTo(u+25,24,u+34,24);ctx.lineTo(u+44,18);ctx.fill();ctx.fillStyle="#2a3140";ctx.fillRect(u+30,18,1.2,6);
    [14,48].forEach(function(wx){ctx.fillStyle="#1d1d27";ctx.beginPath();ctx.arc(u+wx,8,6.2,0,6.3);ctx.fill();ctx.fillStyle="#c9d3df";ctx.beginPath();ctx.arc(u+wx,8,3,0,6.3);ctx.fill()});
    ctx.fillStyle="#fff7c0";ctx.fillRect(u+58,10,3,3);if(NIGHT>.05){var p=P(x+4.9,Y,.45);glow(p[0],p[1],36,"#fff2b0",.8)}});
   // pile de pneus
   var t=P(x+w+.6,y+d+.6);for(var i=0;i<3;i++){ctx.fillStyle="#242431";ctx.beginPath();ctx.ellipse(t[0],t[1]-4-i*5,8,4,0,0,6.3);ctx.fill();ctx.fillStyle="#3a3a4a";ctx.beginPath();ctx.ellipse(t[0],t[1]-5-i*5,8,4,0,0,6.3);ctx.fill();ctx.fillStyle="#242431";ctx.beginPath();ctx.ellipse(t[0],t[1]-5-i*5,3.4,1.7,0,0,6.3);ctx.fill()}})
 })();
 /* --- salle de sport (Ligne de Tir) --- */
 (function(){at(12.5,28);var x=10,y=26,w=5,d=4,h=2.3,cx=x+w/2,cy=y+d/2;
  add(cx+cy,function(){shadowFoot(x,y,w,d);box(x,y,w,d,h,{l:"#f2a14a",r:"#c4772e",top:"#ffd9a0"});
    faceY(y+d,function(){var t=performance.now()/700;
      for(var i=0;i<2;i++){var u=(x+.5+i*2.3)*FU;ctx.fillStyle="#2a2038";ctx.fillRect(u-2,.5*FU-2,1.7*FU+4,1.1*FU+4);ctx.fillStyle="#ffe7b0";ctx.fillRect(u,.5*FU,1.7*FU,1.1*FU);
        // silhouette qui soulève une haltère
        var lift=Math.max(0,Math.sin(t+i*2))*8;ctx.fillStyle="#6a4aa0";ctx.fillRect(u+17,.5*FU+2,7,11);ctx.beginPath();ctx.arc(u+20.5,.5*FU+17,4,0,6.3);ctx.fill();
        ctx.fillStyle="#222";ctx.fillRect(u+9,.5*FU+20+lift,26,2);ctx.fillRect(u+8,.5*FU+17+lift,3,8);ctx.fillRect(u+33,.5*FU+17+lift,3,8);ctx.fillStyle="#6a4aa0";ctx.fillRect(u+17,.5*FU+11+lift/3,2,10)}
      sign((x+.9)*FU,1.8*FU,3.2*FU,.4*FU,"SALLE DE SPORT","#2f4fa0","#ffffff",8)});
    faceX(x+w,function(){var gx=(y+d/2-.5)*FU;ctx.fillStyle="#3a2418";ctx.fillRect(gx-2,0,1.0*FU+4,1.4*FU);ctx.fillStyle="#bfe6ff";ctx.fillRect(gx,0,1.0*FU,1.36*FU);glass((y+.5)*FU,.8*FU,.7*FU,.7*FU);glass((y+3)*FU,.8*FU,.7*FU,.7*FU)});
    var Tp=[P(x-.12,y-.12,h),P(x+w+.12,y-.12,h),P(x+w+.12,y+d+.12,h),P(x-.12,y+d+.12,h)];path(Tp);ctx.fillStyle=T.snow?"#f0f7ff":"#ffd9a0";ctx.fill();
    // grande haltère-enseigne sur le toit
    var b=P(x+w/2,y+d/2,h+.15);ctx.fillStyle="#2a2f45";ctx.fillRect(b[0]-24,b[1]-10,48,5);[[-26,0],[-31,3],[26,0],[31,3]].forEach(function(p,i){ctx.fillStyle=i%2?"#d9453a":"#3a4a8a";ctx.fillRect(b[0]+p[0]-(i%2?3:4),b[1]-16+p[1]*.2,i%2?6:8,i%2?16:20-p[1]*.2*0)});
    var g=P(x+w,y+d/2,1);glow(g[0],g[1],70,"#ffd080",.5);var h2=P(x+1.5,y+d,1.2);glow(h2[0],h2[1],70,"#ffe0a0",.5)})
 })();
 /* --- remontée mécanique : gare de départ --- */
 (function(){at(31.7,6.5);var x=30,y=5,w=3.4,d=3,h=1.9,cx=x+w/2,cy=y+d/2;
  add(cx+cy,function(){shadowFoot(x,y,w,d);box(x,y,w,d,h,{l:"#b5733a",r:"#8a5228",top:"#e0b07a"});
    faceY(y+d,function(){for(var i=0;i<9;i++){ctx.fillStyle="rgba(60,30,10,.22)";ctx.fillRect(x*FU,i*7,w*FU,1)}
      glass((x+.5)*FU,.8*FU,.6*FU,.6*FU);ctx.fillStyle="#3a2418";ctx.fillRect((x+w-1.3)*FU,0,.9*FU,1.3*FU);ctx.fillStyle="#ffd980";ctx.fillRect((x+w-1.22)*FU,0,.74*FU,1.24*FU);
      sign((x+.6)*FU,1.45*FU,2*FU,.34*FU,"TÉLÉCABINE","#2e7a3c","#fff7e0",8)});
    gable(x,y,w,d,h,1.1,"y",{slope:"#c8341f",slope2:"#a82a18",gable:"#b5733a",l:"#b5733a"},T.snow,.3);
    var g=P(x+w,y+d/2,.9);glow(g[0],g[1],50,"#ffcf7a",.5)})
 })();
 /* --- maisons --- */
 house(22,4,3,3,0,0,"x");house(25.2,6.2,2.8,2.8,1,1,"y");house(1,15,3,3,2,2,"x");house(7,14.8,2.6,2.6,1,3,"y");
 house(0.4,19.6,2.8,2.8,0,1,"y");house(12.4,20.4,3,3,2,0,"x");house(22.6,20.4,3,3,1,2,"y");house(34,10.4,3,3,0,3,"x");house(3.6,25.8,3,3,1,0,"y");house(6.4,30.2,2.8,2.8,2,3,"x");house(37.6,14.2,3,3,2,1,"y");house(39.5,9.5,2.8,2.8,1,2,"x");
 
 /* --- place : fontaine ou sapin de Noël --- */
 (function(){at(20,18);
  add(38.02,function(){var c=P(20,18);
   if(SEAS==="hiver"){ // sapin de Noël lumineux
     ctx.fillStyle="rgba(10,20,50,.22)";ctx.beginPath();ctx.ellipse(c[0]-8,c[1]+2,34,11,0,0,6.3);ctx.fill();ctx.fillStyle="#6b4a2b";ctx.fillRect(c[0]-5,c[1]-14,10,16);
     for(var i=0;i<4;i++){var w=(40-i*8),yy=c[1]-12-i*21;ctx.fillStyle=lin(ctx,c[0]-w,0,c[0]+w,0,[[0,"#2f7a58"],[.5,"#1f5f44"],[1,"#154a36"]]);ctx.beginPath();ctx.moveTo(c[0]-w,yy);ctx.lineTo(c[0],yy-30);ctx.lineTo(c[0]+w,yy);ctx.quadraticCurveTo(c[0],yy+9,c[0]-w,yy);ctx.fill();
       ctx.fillStyle="#f6faff";ctx.beginPath();ctx.moveTo(c[0]-w*.6,yy-12);ctx.lineTo(c[0],yy-30);ctx.lineTo(c[0]+w*.6,yy-12);ctx.quadraticCurveTo(c[0]+w*.3,yy-6,c[0],yy-11);ctx.quadraticCurveTo(c[0]-w*.3,yy-6,c[0]-w*.6,yy-12);ctx.fill();
       for(var k=0;k<5;k++){var tt=performance.now()/500+i*2+k,lx=c[0]+(k-2)*w*.34,ly=yy-4-Math.abs(k-2)*3-(i%2)*2;var col=["#ff5a5a","#ffd23f","#5ac8ff","#7aff9a","#ff7ad0"][(k+i)%5];ctx.fillStyle=col;ctx.beginPath();ctx.arc(lx,ly,2.4,0,6.3);ctx.fill();glow(lx,ly,13,col,.5+.4*Math.sin(tt))}}
     ctx.fillStyle="#ffd23f";(function(cx,cy,r){ctx.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;ctx.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}ctx.closePath();ctx.fill()})(c[0],c[1]-12-3*21-34,9);glow(c[0],c[1]-12-3*21-34,42,"#ffe08a",.9);
   }else{ // fontaine
     ctx.fillStyle="#cfc7bb";ctx.beginPath();ctx.ellipse(c[0],c[1]-2,36,18,0,0,6.3);ctx.fill();ctx.fillStyle="#9fd6f0";ctx.beginPath();ctx.ellipse(c[0],c[1]-5,30,14,0,0,6.3);ctx.fill();
     ctx.fillStyle="#cfc7bb";ctx.fillRect(c[0]-5,c[1]-34,10,30);ctx.beginPath();ctx.ellipse(c[0],c[1]-34,16,7,0,0,6.3);ctx.fill();ctx.fillStyle="#9fd6f0";ctx.beginPath();ctx.ellipse(c[0],c[1]-36,12,5,0,0,6.3);ctx.fill();
     var t=performance.now()/400;ctx.strokeStyle="rgba(200,235,255,.9)";ctx.lineWidth=2;for(var k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(c[0],c[1]-40);ctx.quadraticCurveTo(c[0]+k*10,c[1]-62+Math.sin(t+k)*3,c[0]+k*14,c[1]-20);ctx.stroke()}}})
 })();
 /* --- port : cabane, phare, ponton, bateau --- */
 at(33,24.5);
 add(28.8+27.2,function(){ // cabane du port
   var x=26.8,y=25.2,w=2,d=2,h=1.3;shadowFoot(x,y,w,d);box(x,y,w,d,h,{l:"#8fb5d8",r:"#5f88b0",top:"#cfe6f6"});
   faceY(y+d,function(){glass((x+.3)*FU,.5*FU,.45*FU,.5*FU);ctx.fillStyle="#5a3a22";ctx.fillRect((x+1.1)*FU,0,.6*FU,1.0*FU)});
   gable(x,y,w,d,h,.9,"x",{slope:"#d9453a",gable:"#8fb5d8",r:"#5f88b0"},T.snow,.25);var g=P(x+.5,y+d,.7);glow(g[0],g[1],40,"#ffbf5a",.5)});
 add(28+29.4,function(){ // phare
   var p=P(28,29.4),b=cyl(p[0],p[1],.7,2.7,"#ffffff","#e8e8f0");ctx.save();ctx.beginPath();ctx.moveTo(p[0]-b.rx,p[1]);ctx.lineTo(p[0]-b.rx,p[1]-2.7*ZS);ctx.lineTo(p[0]+b.rx,p[1]-2.7*ZS);ctx.lineTo(p[0]+b.rx,p[1]);ctx.clip();
   ctx.fillStyle="#d9453a";for(var i=0;i<3;i++)ctx.fillRect(p[0]-b.rx,p[1]-i*1.2*ZS-.5*ZS,b.rx*2,.55*ZS);ctx.restore();
   var tp=p[1]-2.7*ZS;ctx.fillStyle="#2a2f45";ctx.beginPath();ctx.ellipse(p[0],tp,b.rx+3,b.ry+1.5,0,0,6.3);ctx.fill();ctx.fillStyle="#ffe58a";ctx.fillRect(p[0]-6,tp-14,12,13);ctx.fillStyle="#2a2f45";ctx.fillRect(p[0]-7,tp-17,14,4);
   var a=performance.now()/1400;glow(p[0],tp-8,60,"#fff2a0",.5+.4*Math.sin(a*2))});
 add(31+22.8,function(){ // ponton en planches
   var pts=[P(28.6,22),P(38.6,22),P(38.6,23.2),P(28.6,23.2)];var up=pts.map(function(p){return[p[0],p[1]-5]});
   path(up.concat(pts.slice().reverse().slice(0,0)));ctx.fillStyle="#9a6a3a";ctx.fill();
   path([pts[3],pts[2],up[2],up[3]]);ctx.fillStyle="#6b4424";ctx.fill();path([pts[2],pts[1],up[1],up[2]]);ctx.fillStyle="#563619";ctx.fill();
   ctx.strokeStyle="rgba(60,36,16,.35)";ctx.lineWidth=1;for(var i=0;i<=20;i++){var u=28.6+i*.5,a=P(u,22,.19),b=P(u,23.2,.19);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
   if(T.snow){var a2=P(28.7,22.1,.2),b2=P(38.5,22.1,.2),c2=P(38.5,23.1,.2),d2=P(28.7,23.1,.2);path([a2,b2,c2,d2]);ctx.fillStyle="rgba(255,255,255,.8)";ctx.fill()}
   [[28.8,22.1],[38.4,22.1],[38.4,23.1],[28.8,23.1]].forEach(function(p){var q=P(p[0],p[1],.2);ctx.fillStyle="#3a2418";ctx.fillRect(q[0]-1.8,q[1]-9,3.6,9)})});
 function boat(bx,by,sc,hull,sail2,ph){var o0=OFFAT(33,24.5);CUR=[o0[0],o0[1],bx,by];add(bx+by,function(){ // voilier
   var b=P(bx,by),t=performance.now()/900+ph,bob=Math.sin(t)*1.6,rock=Math.sin(t*.8)*.05;ctx.save();ctx.translate(b[0],b[1]+bob);ctx.scale(sc,sc);if(!T.ice)ctx.rotate(rock);
   ctx.fillStyle="rgba(10,30,60,.25)";ctx.beginPath();ctx.ellipse(0,2,30,6,0,0,6.3);ctx.fill();
   ctx.fillStyle="#f6faff";ctx.beginPath();ctx.moveTo(-2,-8);ctx.lineTo(-2,-62);ctx.lineTo(-30,-14);ctx.closePath();ctx.fill();ctx.fillStyle=sail2;ctx.beginPath();ctx.moveTo(2,-8);ctx.lineTo(2,-54);ctx.lineTo(24,-12);ctx.closePath();ctx.fill();
   ctx.strokeStyle="#5a3a22";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(0,-66);ctx.stroke();ctx.fillStyle="#d9453a";ctx.beginPath();ctx.moveTo(0,-66);ctx.lineTo(10,-63);ctx.lineTo(0,-60);ctx.fill();
   ctx.fillStyle=hull;ctx.beginPath();ctx.moveTo(-26,-6);ctx.lineTo(28,-6);ctx.lineTo(20,5);ctx.lineTo(-18,5);ctx.closePath();ctx.fill();ctx.fillStyle="#d9453a";ctx.fillRect(-26,-6,54,3);ctx.restore()})}
 function w2(sx,sy){var a=(sx-690)/22,b=(sy-140)/11,o=OFFAT(33,24.5);return[(a+b)/2-o[0],(b-a)/2-o[1]]}
 [[1000,1250,1,"#1d4f8a","#ffd23f",0],[1180,1330,.7,"#8a5aa8","#ffd23f",6],[760,1300,.8,"#2f6f58","#ffffff",4],[560,1560,.9,"#8a2a2a","#7ff0ff",2],[1130,1620,1.1,"#1d4f8a","#ffffff",1],[1400,1780,.9,"#d9453a","#ffd23f",3],[300,1900,1,"#2f6f58","#ffd23f",5],[640,2020,.8,"#8a5aa8","#7ff0ff",7],[1050,2060,1.2,"#8a2a2a","#ffffff",2],[1380,2260,1,"#1d4f8a","#7ff0ff",4],[520,2330,1.1,"#d9453a","#ffd23f",6],[1000,2420,.9,"#2f6f58","#ffffff",1],[700,2650,1,"#1d4f8a","#ffd23f",8],[1100,2620,1.1,"#8a2a2a","#7ff0ff",3],[460,2700,.9,"#8a5aa8","#ffffff",5]].forEach(function(b){var w=w2(b[0],b[1]);boat(w[0],w[1],b[2],b[3],b[4],b[5])});
 /* --- parc : bancs, feu de camp, bonhommes de neige, balançoire --- */
 (function(){
  at(21,29);
  function bench(x,y,ax){add(x+y,function(){var p=P(x,y);ctx.fillStyle="rgba(10,20,50,.2)";ctx.beginPath();ctx.ellipse(p[0]-3,p[1]+1,15,5,0,0,6.3);ctx.fill();ctx.fillStyle="#7a4a28";ctx.fillRect(p[0]-12,p[1]-9,24,4);ctx.fillRect(p[0]-12,p[1]-15,24,3);ctx.fillRect(p[0]-11,p[1]-6,3,7);ctx.fillRect(p[0]+8,p[1]-6,3,7);
    if(T.snow){ctx.fillStyle="#fff";ctx.fillRect(p[0]-12,p[1]-17,24,3);ctx.fillRect(p[0]-12,p[1]-11,24,2)}})}
  bench(17.5,26.6);bench(25,27.5);bench(21,31);
  add(21.2+28,function(){var p=P(21.2,28.2);ctx.fillStyle="rgba(10,20,50,.2)";ctx.beginPath();ctx.ellipse(p[0],p[1]+1,16,6,0,0,6.3);ctx.fill();
    ctx.fillStyle="#5a3a22";for(var i=0;i<5;i++){var a=i*1.25;ctx.save();ctx.translate(p[0]+Math.cos(a)*7,p[1]-2+Math.sin(a)*3);ctx.rotate(a);ctx.fillRect(-6,-1.5,12,3);ctx.restore()}
    var t=performance.now()/160;for(var k=0;k<4;k++){var fx=p[0]+Math.sin(t+k*1.7)*3,fy=p[1]-6-k*5-Math.abs(Math.sin(t*.8+k))*3;ctx.fillStyle=["#ffb02e","#ff7a3c","#ffd86b","#ff5a3c"][k];ctx.beginPath();ctx.ellipse(fx,fy,6-k*1.1,8-k*1.2,0,0,6.3);ctx.fill()}glow(p[0],p[1]-10,70,"#ff9a3c",.9)});
  if(T.snow)[[18.6,29.8,1],[27.3,29,.8]].forEach(function(s){add(s[0]+s[1],function(){var p=P(s[0],s[1]);ball(p[0],p[1]-8*s[2],9*s[2],"#ffffff","#bcd2ea");ball(p[0],p[1]-22*s[2],6.5*s[2],"#ffffff","#bcd2ea");ctx.fillStyle="#e8863a";ctx.beginPath();ctx.moveTo(p[0],p[1]-22*s[2]);ctx.lineTo(p[0]+8*s[2],p[1]-20*s[2]);ctx.lineTo(p[0],p[1]-19*s[2]);ctx.fill();ctx.fillStyle="#222";ctx.fillRect(p[0]-3*s[2],p[1]-25*s[2],1.8,1.8);ctx.fillRect(p[0]+1*s[2],p[1]-25*s[2],1.8,1.8);ctx.fillStyle="#d9453a";ctx.fillRect(p[0]-7*s[2],p[1]-17*s[2],14*s[2],3)})});
  else [[18.6,29.8],[27.3,29]].forEach(function(s,i){add(s[0]+s[1],function(){var p=P(s[0],s[1]);for(var k=0;k<7;k++){var a=k*.9+i,fx=p[0]+Math.cos(a)*10,fy=p[1]+Math.sin(a)*4;ctx.strokeStyle="#3f9a3f";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(fx,fy-6);ctx.stroke();ctx.fillStyle=["#ff6f91","#ffd23f","#fff","#9a7aff"][k%4];ctx.beginPath();ctx.arc(fx,fy-7,2.6,0,6.3);ctx.fill()}})});
  add(24+30.5,function(){var p=P(24.4,30.6);ctx.fillStyle="#5a3a22";ctx.fillRect(p[0]-20,p[1]-34,3,34);ctx.fillRect(p[0]+17,p[1]-34,3,34);ctx.fillRect(p[0]-20,p[1]-36,40,3);
    var a=Math.sin(performance.now()/700)*.35;ctx.save();ctx.translate(p[0],p[1]-34);ctx.rotate(a);ctx.strokeStyle="#9a9aa8";ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(-5,22);ctx.moveTo(5,0);ctx.lineTo(5,22);ctx.stroke();ctx.fillStyle="#d94a4a";ctx.fillRect(-8,22,16,3);ctx.restore()});
  lamp(17,25.4);lamp(23,25.4);lamp(20,20.4);lamp(24.4,16.6);lamp(15.6,16.6);lamp(26,16.4);lamp(8,24.8);lamp(12.8,18.8);
 })();
 /* --- forêts et haies --- */
 var R=rng(7),spots=[[2,23,1.1],[7.5,26.5,1],[1,29,1],[35,13,1],[40,12.6,1.1],[41,17,1.2],[24,32,1.3],[30,31,1.2],[15.4,32.6,1.2],[8,33.4,1.2],[4,34,1.2],[12,31.5,1],[0,11,1],[2,2,1],[0,8,1],[3.5,14.5,1],[10,3,1.2],[12,6,1],[14,2,1.1],[13,9,1],[20,2,1.1],[22,9,.9],[27,3,1.2],[28.5,3,1],[29,9.5,.9],[34,4,1.1],[36,7,1],[38,3,1.2],[37.5,9,1],[34,16,1.2],[37.4,14.2,1],[28,16.2,.9],[30,13.4,1],[5.5,17.2,.9],[10.5,17,.9],[8,28,1.1],[6,30,1],[3,27,1.2],[1,24,1],[0,29,1.1],[10,32,1.1],[14,31.5,1],[26.5,31,1],[29,29,1],[38,28,1.2],[39,22,1],[14,29,1],[1,31,1.1],[3,32.5,1.3],[7,31.5,1.2],[12.5,33,1.2],[40,27,1.2],[31,10.5,.9],[16,22,.7],[19,22.6,.5],[22.4,19.5,.6]];
 spots.forEach(function(s,i){tree(s[0],s[1],s[2],i)});
 // rochers
 [[10.4,20.5],[26.5,8.4],[30,12.6]].forEach(function(r){at(r[0],r[1]);add(r[0]+r[1],function(){var p=P(r[0],r[1]);ctx.fillStyle="rgba(10,20,50,.2)";ctx.beginPath();ctx.ellipse(p[0]-3,p[1]+1,10,4,0,0,6.3);ctx.fill();ball(p[0],p[1]-5,8,"#c9cfdc","#7e86a0");if(T.snow){ctx.fillStyle="#fff";ctx.beginPath();ctx.ellipse(p[0],p[1]-11,6,2.6,0,0,6.3);ctx.fill()}})});
 lakeLife();
 buildHits();
}
function lakeLife(){
 function sitem(sx,sy,fn){LIST.push({d:(sy-140)/11,fn:function(){if(sy+60<VY0||sy-300>VY1)return;fn()}})}
 var R3=rng(99);
 // arbres sur les îles
 [[830,2260,230,120,9],[1260,2720,160,84,6],[330,2540,140,70,5]].forEach(function(is,k){for(var i=0;i<is[4];i++){var a=R3()*6.28,rr=R3()*.55,x=is[0]+Math.cos(a)*is[2]*rr,y=is[1]+Math.sin(a)*is[3]*rr+8,sz=.9+R3()*.4,sd=i+k;(function(x,y,sz,sd){sitem(x,y,function(){(T.pine||sd%3===0?pine:round)(x,y,sz,sd)})})(x,y,sz,sd)}});
 // phare sur la grande île
 sitem(900,2275,function(){var px=900,py=2275,b=cyl(px,py,.9,4.2,"#ffffff","#e8e8f0");ctx.save();ctx.beginPath();ctx.moveTo(px-b.rx,py);ctx.lineTo(px-b.rx,py-4.2*ZS);ctx.lineTo(px+b.rx,py-4.2*ZS);ctx.lineTo(px+b.rx,py);ctx.clip();ctx.fillStyle="#d9453a";for(var i=0;i<3;i++)ctx.fillRect(px-b.rx,py-i*1.4*ZS-.6*ZS,b.rx*2,.7*ZS);ctx.restore();
  var tp=py-4.2*ZS;ctx.fillStyle="#2a2f45";ctx.beginPath();ctx.ellipse(px,tp,b.rx+4,b.ry+2,0,0,6.3);ctx.fill();ctx.fillStyle="#ffe58a";ctx.fillRect(px-8,tp-18,16,17);ctx.fillStyle="#2a2f45";ctx.fillRect(px-9,tp-22,18,5);glow(px,tp-10,90,"#fff2a0",.55+.4*Math.sin(performance.now()/700))});
 // arbres de rive, hors du lac
 for(var n=0,t=0;n<2600&&t<170;n++){var x=R3()*W,y=1120+R3()*(H-1160);if(lakeInside(x,y,1.09))continue;if(y<1500&&x>420&&x<1250)continue;var sz=1+R3()*.5,sd=t;(function(x,y,sz,sd){sitem(x,y,function(){(T.pine||sd%3===0?pine:round)(x,y,sz,sd)})})(x,y,sz,sd);t++}
}
function buildHits(){
 function bb(x0,y0,x1,y1,hz,cx,cy){OFF=OFFAT(cx,cy);var ps=[P(x0,y1,0),P(x1,y1,0),P(x1,y0,0),P(x0,y0,0),P(x0,y0,hz),P(x1,y0,hz),P(x1,y1,hz),P(x0,y1,hz)];OFF=[0,0];var xs=ps.map(function(p){return p[0]}),ys=ps.map(function(p){return p[1]});return{x0:Math.min.apply(0,xs),x1:Math.max.apply(0,xs),y0:Math.min.apply(0,ys),y1:Math.max.apply(0,ys)}}
 HITS.garage=bb(4,19,9,25.6,3.2,6.5,21);HITS.sport=bb(10,26,16.2,30,4,12.5,28);HITS.port=bb(26.6,21.4,41,32,3.5,33,24.5);HITS.remontee=bb(30,5,33.6,8,3.4,31.7,6.5);
 HITS.chateau=bb(1,4,9.8,12.6,8.6,5,8);HITS.mediatheque=bb(24,10,29,14.9,3.9,26.5,12);HITS.atelier=bb(11,12,15,17,4,13,14);
 OFF=OFFAT(31.7,6.5);LB=P(31.9,6.4,3.1);OFF=[0,0]}

/* ---------- réseau de chemins ---------- */
var N={C:[20,18],pN:[20,14.4],pE:[23.6,18],pS:[20,21.6],pW:[16.4,18],cN:[20,12.6],churchD:[17.5,12.6],
 atS:[13,18],atD:[13,17.1],w18:[10.2,18],cg:[5,18],castleD:[5,13.5],w24:[10.2,24.6],garD:[6.5,24.6],h6D:[13.6,24.6],S1:[20,24.6],
 eR:[26.5,18],medD:[26.5,15.3],lA:[32.5,15.3],liftD:[32.5,9.2],eB:[26.5,24.6],pierB:[28.6,22.6],pierE:[38.2,22.6],
 parkN:[20,26.8],parkW:[18.4,27.5],gymD:[16.2,28],parkE:[24.4,27.4],B1:[17.5,26.9],B2:[25,27.9],B3:[21,31.4],fa:[19.4,29],fb:[23,29],fc:[21.2,30.4],
 i1:[36,25.6],i2:[43,24.4],i3:[42,28.8],i4:[36.4,28.8]};
var PORTC=[33,24.5],PARKC=[21,29];
var OWN={castleD:[5,8],churchD:[17.5,5.5],atD:[13,14],medD:[26.5,12],garD:[6.5,21],gymD:[12.5,28],h6D:[13.9,21.9],liftD:[31.7,6.5],pierB:PORTC,pierE:PORTC,i1:PORTC,i2:PORTC,i3:PORTC,i4:PORTC,B1:PARKC,B2:PARKC,B3:PARKC,fa:PARKC,fb:PARKC,fc:PARKC};
Object.keys(N).forEach(function(k){var o=OFFAT.apply(0,OWN[k]||N[k]);N[k]=[N[k][0]+o[0],N[k][1]+o[1]]});
var E=[["C","pN"],["C","pE"],["C","pS"],["C","pW"],["pN","pE"],["pE","pS"],["pS","pW"],["pW","pN"],["pN","cN"],["cN","churchD"],["pW","atS"],["atS","atD"],["atS","w18"],["w18","cg"],["cg","castleD"],
 ["w18","w24"],["w24","garD"],["w24","h6D"],["h6D","S1"],["S1","pS"],["S1","eB"],["pE","eR"],["eR","eB"],["eR","medD"],["medD","lA"],["lA","liftD"],["eB","pierB"],["pierB","pierE"],
 ["S1","parkN"],["parkN","parkW"],["parkW","gymD"],["parkW","B1"],["parkN","parkE"],["parkE","B2"],["parkN","fa"],["fa","fc"],["fc","fb"],["fb","parkE"],["fc","B3"],
 ["pierE","i1"],["i1","i2"],["i2","i3"],["i3","i4"],["i4","i1"]];
var ADJ={};E.forEach(function(e){(ADJ[e[0]]=ADJ[e[0]]||[]).push(e[1]);(ADJ[e[1]]=ADJ[e[1]]||[]).push(e[0])});
function dist(a,b){return Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1])}
function route(a,b){var d={},pv={},todo=Object.keys(N);todo.forEach(function(k){d[k]=1e9});d[a]=0;
  while(todo.length){todo.sort(function(x,y){return d[x]-d[y]});var u=todo.shift();if(u===b)break;(ADJ[u]||[]).forEach(function(v){var nd=d[u]+dist(u,v);if(nd<d[v]){d[v]=nd;pv[v]=u}})}
  var p=[],c=b;while(c){p.unshift(c);c=pv[c]}return p[0]===a?p:[a,b]}
// destinations et ce qu'on y fait
var DEST={B1:"sit",B2:"sit",B3:"sit",fa:"fire",fb:"fire",fc:"fire",pierE:"fish",medD:"enter",garD:"enter",atD:"enter",churchD:"enter",castleD:"enter",gymD:"enter",h6D:"enter",liftD:"ride",C:"gather",pN:"look",pE:"gather",pW:"gather",parkN:"gather",eR:"gather",S1:"gather"};
var DKEYS=Object.keys(DEST);

/* ---------- ciel, montagnes, terrain (calques fixes) ---------- */
var sky=document.createElement("canvas"),land=document.createElement("canvas"),scene=document.createElement("canvas");
[sky,land,scene].forEach(function(c){c.width=W*DPR;c.height=H*DPR});
var mctx=ctx,sctx=scene.getContext("2d");
function drawSky(){var c=sky.getContext("2d");ctx=c;c.setTransform(DPR,0,0,DPR,0,0);
  c.fillStyle=lin(c,0,0,0,420,[[0,T.sky[0]],[.45,T.sky[1]],[.8,T.sky[2]],[1,T.sky[3]]]);c.fillRect(0,0,W,H);
  var r=rng(11);if(T.stars)for(var i=0;i<150;i++){c.fillStyle="rgba(255,255,255,"+(.3+r()*.6)*T.stars+")";var sz=r()<.1?2.2:1.2;c.fillRect(r()*W,r()*330,sz,sz)}
  if(T.moon){var g=c.createRadialGradient(250,120,0,250,120,150);g.addColorStop(0,"rgba(255,244,214,.55)");g.addColorStop(1,"rgba(255,244,214,0)");c.fillStyle=g;c.fillRect(60,0,400,300);ball(250,120,34,"#fffbe8","#f0e2b8");c.fillStyle="rgba(200,185,150,.35)";[[-9,-5,6],[8,9,4],[10,-10,3]].forEach(function(p){c.beginPath();c.arc(250+p[0],120+p[1],p[2],0,6.3);c.fill()})}
  else if(NIGHT<.3){var sx=1150,sy=120,g2=c.createRadialGradient(sx,sy,0,sx,sy,170);g2.addColorStop(0,"rgba(255,246,200,.85)");g2.addColorStop(1,"rgba(255,246,200,0)");c.fillStyle=g2;c.fillRect(sx-200,0,400,320);ball(sx,sy,38,"#fffbe0","#ffe58a")}
  else{var sx=1180,sy=190,g3=c.createRadialGradient(sx,sy,0,sx,sy,200);g3.addColorStop(0,"rgba(255,200,120,.8)");g3.addColorStop(1,"rgba(255,160,100,0)");c.fillStyle=g3;c.fillRect(sx-220,0,440,400);ball(sx,sy,42,"#ffe9b0","#ff9a5a")}
  ctx=mctx}
function ridge(c,pts,base,fills,capCol,capDepth){ // montagne : crête en dents de scie + calotte de neige
  c.beginPath();c.moveTo(pts[0][0],base);pts.forEach(function(p){c.lineTo(p[0],p[1])});c.lineTo(pts[pts.length-1][0],base);c.closePath();
  c.fillStyle=lin(c,0,Math.min.apply(0,pts.map(function(p){return p[1]})),0,base,[[0,fills[0]],[.6,fills[1]],[1,fills[2]]]);c.fill();
  c.save();c.clip();var top=Math.min.apply(0,pts.map(function(p){return p[1]}));
  pts.forEach(function(p,i){if(p[1]>top+capDepth*2.6)return;c.fillStyle=capCol;c.beginPath();c.moveTo(p[0]-capDepth*1.7,p[1]+capDepth*1.55);
    for(var k=0;k<=6;k++){var u=k/6;c.lineTo(p[0]-capDepth*1.7+u*capDepth*3.4,p[1]+capDepth*1.1+Math.sin(k*1.9+i)*capDepth*.28+(u>.5?capDepth*.18:0))}
    c.lineTo(p[0]+capDepth*1.7,p[1]+capDepth*1.55);c.lineTo(p[0],p[1]-1);c.closePath();c.fill()});
  // faces ombrées
  pts.forEach(function(p){c.fillStyle="rgba(20,30,80,.18)";c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+120,base);c.lineTo(p[0]+10,base);c.closePath();c.fill()});c.restore()}
function lakeShape(a){return 1+.12*Math.sin(2*a+1)+.09*Math.sin(3*a+.5)+.05*Math.sin(5*a+2)+.03*Math.sin(9*a)+.04*Math.sin(13*a+1)} // contour naturel : lobes et baies
function worldPoly(cx,cy,rx,ry,n,wob,seed,src,shape){var r=rng(seed||3),pts=[],o=src?OFFAT(src[0],src[1]):[0,0];for(var i=0;i<n;i++){var a=i/n*6.2832,k=(shape?shape(a):1)*(1+(wob?(r()-.5)*wob:0));OFF=o;pts.push(P(cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k));OFF=[0,0]}return pts}
function drawLand(){var c=land.getContext("2d");ctx=c;c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,W,H);
  // montagnes
  ridge(c,[[-40,210],[120,120],[260,200],[400,90],[560,200],[700,150],[860,215],[980,150],[1100,230]],330,[mix(T.mnt[0],"#ffffff",.15),T.mnt[0],T.mnt[1]],T.cap,16);
  ridge(c,[[780,300],[960,200],[1100,150],[1240,95],[1360,40],[1470,100],[1560,70],[1680,160]],340,[T.mnt[0],T.mnt[1],T.mnt[2]],T.cap,24);
  ridge(c,[[-80,300],[60,210],[200,255],[340,190],[520,275],[700,290]],340,[T.mnt[1],T.mnt[2],mix(T.mnt[2],"#10204a",.25)],T.cap,14);
  // forêt de fond au pied des montagnes
  var r=rng(5);for(var i=0;i<70;i++){var x=r()*W,y=265+r()*46,s=.55+r()*.4;ctx=c;(T.pine?pine:round)(x,y,s,i)}
  // sol
  var gy=300;c.fillStyle=lin(c,0,gy,0,H,[[0,T.ground[0]],[.5,T.ground[1]],[1,T.ground[2]]]);
  c.beginPath();c.moveTo(0,H);c.lineTo(0,300);c.bezierCurveTo(260,262,420,330,700,296);c.bezierCurveTo(960,262,1200,340,1600,290);c.lineTo(1600,H);c.closePath();c.fill();
  // vallonnements
  c.fillStyle="rgba(255,255,255,"+(T.snow?.35:.12)+")";[[300,420,520,34],[1000,380,640,30],[1380,520,420,40],[200,720,520,46],[800,840,700,40],[1300,900,520,44],[300,1050,640,50],[900,1180,760,46],[1400,1300,500,40],[200,1300,600,44]].forEach(function(e){c.beginPath();c.ellipse(e[0],e[1],e[2]/2,e[3],0,0,6.3);c.fill()});
  c.fillStyle="rgba(30,50,110,.08)";[[640,640,360,24],[1180,650,300,30],[420,560,300,20],[700,980,420,28],[1250,1100,360,30],[420,1200,420,28]].forEach(function(e){c.beginPath();c.ellipse(e[0],e[1],e[2]/2,e[3],0,0,6.3);c.fill()});
  // butte du château
  var plat=worldPoly(5,8.4,7.6,7.2,36,.12,9,[5,8]),down=plat.map(function(p){return[p[0],p[1]+22]});
  path(down);c.fillStyle=lin(c,0,down[0][1]-160,0,down[0][1],[[0,"#8d8aa2"],[1,"#58557a"]]);c.fill();
  // paroi de la butte
  c.fillStyle=lin(c,0,0,0,640,[[0,"#a49fb8"],[1,"#6c6890"]]);c.beginPath();for(var i=0;i<plat.length;i++){c.lineTo(plat[i][0],plat[i][1])}for(var i=plat.length-1;i>=0;i--){c.lineTo(down[i][0],down[i][1])}c.closePath();c.fill();
  path(plat);c.fillStyle=lin(c,0,100,0,420,[[0,mix(T.ground[0],"#ffffff",.25)],[1,T.ground[0]]]);c.fill();
  // lac
  var lake=lakePoly(0,160),rim=lakePoly(26,160),lx0=-50,lx1=W+50,ly0=Math.min.apply(0,lake.map(function(p){return p[1]})),ly1=Math.max.apply(0,lake.map(function(p){return p[1]}));
  path(rim);c.fillStyle=T.snow?"#e8f1fa":"#d8c597";c.fill();path(lakePoly(14,160));c.fillStyle=T.snow?"#c8d9ee":"#bfa874";c.fill();
  path(lake);c.fillStyle=lin(c,0,ly0,0,ly1,[[0,T.water[0]],[.55,T.water[1]],[1,mix(T.water[1],"#10204a",.45)]]);c.fill();
  c.save();path(lake);c.clip();
  // profondeur : plus sombre vers le bas, reflets des montagnes et du ciel
  c.fillStyle=lin(c,0,ly0,0,ly0+260,[[0,"rgba(255,255,255,.28)"],[1,"rgba(255,255,255,0)"]]);c.fillRect(0,ly0,W,260);
  var r2=rng(21);c.strokeStyle="rgba(255,255,255,"+(T.ice?.5:.28)+")";c.lineWidth=1.6;
  for(var i=0;i<520;i++){var x=r2()*W,y=ly0+r2()*(ly1-ly0),l=14+r2()*46;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y+(T.ice?-l*.3:0));c.stroke()}
  if(T.ice){ // glace : plaques claires, longues fissures, bulles
    for(var i=0;i<26;i++){c.fillStyle="rgba(255,255,255,"+(.07+r2()*.1)+")";c.beginPath();c.ellipse(r2()*W,ly0+r2()*(ly1-ly0),80+r2()*220,14+r2()*34,r2()*.3-.15,0,6.3);c.fill()}
    c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=1.3;for(var i=0;i<22;i++){var x=r2()*W,y=ly0+120+r2()*(ly1-ly0-240);c.beginPath();c.moveTo(x,y);for(var k=0;k<7;k++){x+=(r2()-.2)*60;y+=(r2()-.5)*38;c.lineTo(x,y)}c.stroke()}}
  else{for(var i=0;i<40;i++){c.fillStyle="rgba(255,255,255,.1)";c.beginPath();c.ellipse(r2()*W,ly0+r2()*(ly1-ly0),60+r2()*180,6+r2()*12,0,0,6.3);c.fill()}}
  c.restore();
  // îles
  [[830,2260,230,120,1],[1260,2720,160,84,3.2],[330,2540,140,70,2]].forEach(function(is){var pl=islandPoly(is[0],is[1],is[2],is[3],is[4]);
    path(pl.map(function(q){return[q[0],q[1]+16]}));c.fillStyle=T.snow?"#8fa6c6":"#8a7a4e";c.fill();
    path(pl);c.fillStyle=T.snow?"#f3f8fe":lin(c,0,is[1]-is[3],0,is[1]+is[3],[[0,mix(T.ground[0],"#ffffff",.15)],[1,T.ground[1]]]);c.fill();
    path(islandPoly(is[0],is[1]+4,is[2]*.8,is[3]*.72,is[4]));c.fillStyle=T.snow?"#ffffff":T.ground[0];c.fill()});
  // chemins
  function ribbon(a,b,hw,col){var ym=P((N[a][0]+N[b][0])/2,(N[a][1]+N[b][1])/2)[1];hw*=K(ym);var pa=N[a],pb=N[b],dx=pb[0]-pa[0],dy=pb[1]-pa[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*hw,ny=dx/l*hw;
    path([P(pa[0]+nx,pa[1]+ny),P(pb[0]+nx,pb[1]+ny),P(pb[0]-nx,pb[1]-ny),P(pa[0]-nx,pa[1]-ny)]);c.fillStyle=col;c.fill()}
  function node(k,hw,col){var p=N[k];hw*=K(P(p[0],p[1])[1]);path(worldPoly(p[0],p[1],hw,hw,12));c.fillStyle=col;c.fill()}
  var edge=T.snow?"#a9c1de":"#a8884f",fill=T.snow?"#f7fbff":"#ecd9a6";
  var skip=function(e){return e[0][0]==="i"||e[1][0]==="i"};
  E.forEach(function(e){if(!skip(e))ribbon(e[0],e[1],.62,edge)});Object.keys(N).forEach(function(k){if(k[0]!=="i")node(k,.62,edge)});
  E.forEach(function(e){if(!skip(e))ribbon(e[0],e[1],.5,fill)});Object.keys(N).forEach(function(k){if(k[0]!=="i")node(k,.5,fill)});
  // place ronde pavée
  var pl=worldPoly(20,18,4.5,4.5,32,0,3,[20,18]);path(pl);c.fillStyle=edge;c.fill();pl=worldPoly(20,18,4.2,4.2,32,0,3,[20,18]);path(pl);c.fillStyle=T.snow?"#eef5fc":"#e4d2a2";c.fill();
  c.save();path(pl);c.clip();c.strokeStyle="rgba(100,120,160,.18)";c.lineWidth=1;OFF=OFFAT(20,18);for(var u=14;u<=26;u+=.9){var a=P(u,13),b=P(u,23);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();a=P(14,u);b=P(26,u);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}OFF=[0,0];c.restore();
  // parc : pelouse
  var pk=worldPoly(21.6,29.2,6.2,3.2,28,.1,6,PARKC);path(pk);c.fillStyle=T.snow?"rgba(255,255,255,.55)":"rgba(255,255,255,.12)";c.fill();
  // traces de neige / herbe aux abords des bâtiments
  var r3=rng(33);for(var i=0;i<700;i++){var x=r3()*W,y=320+r3()*(H-320);c.fillStyle=T.snow?"rgba(255,255,255,.5)":"rgba(255,255,255,.12)";c.fillRect(x,y,2,1.3)}
  if(!T.snow){var r4=rng(77);for(var i=0;i<320;i++){var x=r4()*W,y=330+r4()*(H-340);c.strokeStyle=T.ground[2];c.lineWidth=1.3;c.beginPath();c.moveTo(x,y);c.lineTo(x-2,y-5);c.moveTo(x,y);c.lineTo(x+2,y-5);c.stroke();
    if(i%4===0){c.fillStyle=["#fff","#ffd23f","#ff7aa8","#9a7aff"][i%4+((i>>2)%3)];c.beginPath();c.arc(x,y-7,2,0,6.3);c.fill()}}}
  ctx=mctx}

/* ---------- les habitants (lutins en hiver, sorciers à l'automne, lapins au printemps, vacanciers l'été) ---------- */
var SKIN="#f7d2b6";
function bubbleDraw(x,y,kind,a){ // x,y : au-dessus de la tête
  ctx.globalAlpha=a;var w=kind>=7?24:15,h=13,bx=x-w/2,by=y-h-5;
  ctx.fillStyle="rgba(0,0,0,.2)";rr(bx+1,by+1.5,w,h,5);ctx.fillStyle="#fff";rr(bx,by,w,h,5);ctx.beginPath();ctx.moveTo(x-2.5,by+h-.5);ctx.lineTo(x,by+h+4.5);ctx.lineTo(x+3,by+h-.5);ctx.fill();
  var cx=x,cy=by+h/2;ctx.fillStyle="#d9453a";
  if(kind===0){ctx.beginPath();ctx.moveTo(cx,cy+4);ctx.bezierCurveTo(cx-8,cy-1,cx-4,cy-6,cx,cy-2);ctx.bezierCurveTo(cx+4,cy-6,cx+8,cy-1,cx,cy+4);ctx.fill()}
  else if(kind===1){ctx.fillStyle="#3a78d0";ctx.beginPath();ctx.ellipse(cx-1.5,cy+3,2.6,1.9,-.4,0,6.3);ctx.fill();ctx.fillRect(cx+.4,cy-5,1.4,8);ctx.fillRect(cx+.4,cy-5,4,1.6)}
  else if(kind===2){ctx.fillStyle="#f2b21e";ctx.beginPath();for(var i=0;i<10;i++){var a2=-1.57+i*.628,r=i%2?2.2:5;ctx.lineTo(cx+Math.cos(a2)*r,cy+Math.sin(a2)*r)}ctx.fill()}
  else if(kind===3){ctx.fillStyle="#2f8f5a";ctx.fillRect(cx-4,cy-3,8,7);ctx.fillStyle="#d9453a";ctx.fillRect(cx-.8,cy-3,1.6,7);ctx.fillRect(cx-4,cy-.6,8,1.6)}
  else if(kind===4){ctx.strokeStyle="#6fb0e8";ctx.lineWidth=1.3;for(var i=0;i<3;i++){var a3=i*1.047;ctx.beginPath();ctx.moveTo(cx-Math.cos(a3)*5,cy-Math.sin(a3)*5);ctx.lineTo(cx+Math.cos(a3)*5,cy+Math.sin(a3)*5);ctx.stroke()}}
  else{ctx.fillStyle="#3a3a55";ctx.font="800 10px Trebuchet MS,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(["","","","","","!","?","Zzz","haha"][kind],cx,cy+.5)}
  ctx.globalAlpha=1}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();ctx.fill()}
function elf(x,y,s,e,t){ // pieds en (x,y)
  var d=e.dir,hat=e.hat,coat=e.coat,walk=e.walk,sit=e.sit,sq=1;
  var legH=sit?0:5*s*(e.crouch?.55:1),hip=y-legH;
  if(!sit){ctx.fillStyle="rgba(10,20,50,.22)";ctx.beginPath();ctx.ellipse(x,y,6*s,1.5*s,0,0,6.3);ctx.fill()}
  var boot="#5a3a28",leg=mix(coat,"#203018",.55);
  if(sit){var sw=Math.sin(t*3)*1.2*s;ctx.strokeStyle=leg;ctx.lineWidth=2.3*s;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(x-2*s,y);ctx.lineTo(x-2.4*s+sw,y+5*s);ctx.moveTo(x+2*s,y);ctx.lineTo(x+2.4*s-sw,y+5*s);ctx.stroke();ctx.fillStyle=boot;ctx.beginPath();ctx.ellipse(x-2.4*s+sw,y+5.6*s,2.2*s,1.1*s,0,0,6.3);ctx.ellipse(x+2.4*s-sw,y+5.6*s,2.2*s,1.1*s,0,0,6.3);ctx.fill()}
  else{var a=walk>=0?Math.sin(walk)*2.2*s:0;ctx.strokeStyle=leg;ctx.lineWidth=2.3*s;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(x-1.8*s,hip);ctx.lineTo(x-1.8*s+a,y-1*s);ctx.moveTo(x+1.8*s,hip);ctx.lineTo(x+1.8*s-a,y-1*s);ctx.stroke();
    ctx.fillStyle=boot;ctx.beginPath();ctx.ellipse(x-1.8*s+a+d*.7*s,y-.8*s,1.9*s,1.1*s,0,0,6.3);ctx.ellipse(x+1.8*s-a+d*.7*s,y-.8*s,1.9*s,1.1*s,0,0,6.3);ctx.fill()}
  var bB=hip+.6*s,bT=bB-7.6*s;
  ctx.fillStyle=lin(ctx,0,bT,0,bB,[[0,mix(coat,"#ffffff",.15)],[1,mix(coat,"#000000",.2)]]);rr(x-4.4*s,bT,8.8*s,bB-bT,2.6*s);
  ctx.fillStyle="#2a2020";ctx.fillRect(x-4.4*s,bB-3.1*s,8.8*s,1.1*s);ctx.fillStyle="#f2c14e";ctx.fillRect(x-.9*s,bB-3.3*s,1.8*s,1.5*s);ctx.fillStyle="#fff";rr(x-4.6*s,bB-.9*s,9.2*s,1.5*s,.7*s);
  // bras
  var sh=bT+1.8*s;function arm(side,lift){var ang=(20+lift*140)*Math.PI/180,hx=x+side*(4*s+Math.sin(ang)*4.6*s),hy=sh+Math.cos(ang)*4.6*s;
    ctx.strokeStyle=mix(coat,"#000000",.12);ctx.lineWidth=2.2*s;ctx.beginPath();ctx.moveTo(x+side*3.6*s,sh);ctx.lineTo(hx,hy);ctx.stroke();ctx.fillStyle=e.hats[0];ctx.beginPath();ctx.arc(hx,hy,1.35*s,0,6.3);ctx.fill();
    if(e.cup&&side===d){ctx.fillStyle="#e84a5f";ctx.fillRect(hx-1.8*s+d*.6*s,hy-2*s,3.6*s,3.2*s);ctx.fillStyle="#fff";ctx.fillRect(hx-1.6*s+d*.6*s,hy-2.4*s,3.2*s,.8*s)}
    if(e.rod&&side===d){ctx.strokeStyle="#7a4a28";ctx.lineWidth=.9*s;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+d*13*s,hy-12*s);ctx.stroke();ctx.strokeStyle="rgba(255,255,255,.7)";ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(hx+d*13*s,hy-12*s);ctx.lineTo(hx+d*14*s,hy+14*s);ctx.stroke()}}
  arm(-1,e.armL);arm(1,e.armR);
  // tête
  var hy=bT-3.6*s;ctx.fillStyle=SKIN;ctx.beginPath();ctx.arc(x-4.1*s,hy+.3*s,1.3*s,0,6.3);ctx.arc(x+4.1*s,hy+.3*s,1.3*s,0,6.3);ctx.fill();
  ball(x,hy,4.2*s,"#ffe6d2",SKIN);ctx.fillStyle="rgba(255,128,140,.6)";ctx.beginPath();ctx.arc(x-2.4*s+d*.6*s,hy+1.2*s,1*s,0,6.3);ctx.arc(x+2.4*s+d*.6*s,hy+1.2*s,1*s,0,6.3);ctx.fill();
  var ex=d*.8*s;ctx.fillStyle="#2b2440";
  if(e.eyes){ctx.strokeStyle="#2b2440";ctx.lineWidth=.55*s;ctx.beginPath();ctx.arc(x-1.5*s+ex,hy-.4*s,.8*s,.35,2.8);ctx.stroke();ctx.beginPath();ctx.arc(x+1.5*s+ex,hy-.4*s,.8*s,.35,2.8);ctx.stroke()}
  else{ctx.beginPath();ctx.arc(x-1.5*s+ex,hy-.2*s,.6*s,0,6.3);ctx.arc(x+1.5*s+ex,hy-.2*s,.6*s,0,6.3);ctx.fill();ctx.strokeStyle="#2b2440";ctx.lineWidth=.5*s;ctx.beginPath();ctx.arc(x+ex,hy+1*s,1.1*s,.5,2.6);ctx.stroke()}
  ctx.fillStyle="#f2a48a";ctx.beginPath();ctx.arc(x+d*1.4*s+ex*.3,hy+.6*s,.75*s,0,6.3);ctx.fill();
  // coiffe selon la saison
  ctx.save();ctx.translate(x,hy-2.6*s);ctx.scale(s,s);var h0=e.hats[0],H1=e.hats[1];
  if(hat===1){ctx.fillStyle="#4b2a6b";ctx.beginPath();ctx.ellipse(0,0,6.5,1.4,0,0,6.3);ctx.fill();ctx.beginPath();ctx.moveTo(-3.8,0);ctx.quadraticCurveTo(-1,-6,-d*3,-10);ctx.quadraticCurveTo(1.5,-5,3.8,0);ctx.fill();ctx.fillStyle="#f29a2e";ctx.fillRect(-3.6,-1.8,7.2,1.2)}
  else if(hat===2){ctx.fillStyle="#e8c66a";ctx.beginPath();ctx.ellipse(0,0,6.8,1.4,0,0,6.3);ctx.fill();ctx.beginPath();ctx.ellipse(0,-2,3.6,2.7,0,0,6.3);ctx.fill();ctx.fillStyle="#d9534f";ctx.fillRect(-3.5,-1.6,7,1);ctx.fillStyle="#1e1e28";rr(-3.2+d*.8,2,2.8,1.4,.6);rr(.4+d*.8,2,2.8,1.4,.6)}
  else if(hat===3){ctx.fillStyle="#fff";ctx.beginPath();ctx.ellipse(-2,-4.5,1.3,5,-.15,0,6.3);ctx.ellipse(2,-4.5,1.3,5,.15,0,6.3);ctx.fill();ctx.fillStyle="#f7a9c4";ctx.beginPath();ctx.ellipse(-2,-4.2,.6,3.5,-.15,0,6.3);ctx.ellipse(2,-4.2,.6,3.5,.15,0,6.3);ctx.fill();ctx.fillStyle="#e88aae";rr(-4,-.7,8,1.4,.6)}
  else{ctx.fillStyle=h0;ctx.beginPath();ctx.moveTo(-4.5,.6);ctx.bezierCurveTo(-3.5,-5,-d*2,-8,-d*6.5,-6.5);ctx.bezierCurveTo(-d,-5.5,2.5,-4,4.5,.6);ctx.fill();ctx.fillStyle="#fff";rr(-4.9,-.6,9.8,1.9,.9);ball(-d*6.6,-6.5,1.4,"#ffffff","#cfe0f2")}
  ctx.restore()}

var ELVES=[],BUBBLE_T=0;
function makeElf(i,start){var e={id:i,coat:T.coats[i%T.coats.length],hats:[T.hats[i%T.hats.length],"#ffffff"],hat:T.hat,dir:1,walk:0,x:0,y:0,state:"idle",tt:rnd(1,4),path:[],armL:0,armR:0,sit:false,cup:false,rod:false,eyes:false,bub:-1,bubT:0,cool:rnd(3,12),hide:0,z:0,jump:0};
  e.node=start;e.x=N[start][0]+rnd(-.2,.2);e.y=N[start][1]+rnd(-.2,.2);return e}
function populate(){ELVES.length=0;var starts=["C","pN","pE","pS","pW","S1","eR","parkN","atS","w18","fa","B2","h6D","lA","cN","medD","parkE"];for(var i=0;i<22;i++)ELVES.push(makeElf(i,starts[i%starts.length]))}
function pickDest(e){var k=DKEYS[Math.floor(Math.random()*DKEYS.length)];
  if(DEST[k]==="fish"&&T.ice&&Math.random()<.5)return"i1";if(k===e.node)return pickDest(e);return k}
function setPath(e,to){e.path=route(e.node,to).slice(1);e.dest=to;e.state=e.path.length?"walk":"idle"}
function arrive(e){var a=DEST[e.dest]||"gather";e.walkEnd=true;e.walk=-1;
  if(e.dest==="i1"){e.state="skate";e.tt=rnd(10,18);e.ang=rnd(0,6);return}
  if(a==="sit"){e.state="sit";e.tt=rnd(8,16);e.sit=true;e.dir=Math.random()<.5?1:-1;e.cup=Math.random()<.5}
  else if(a==="fire"){e.state="sit";e.sit=true;e.cup=true;e.tt=rnd(9,18);e.dir=N[e.dest][0]<21.2?1:-1}
  else if(a==="fish"){e.state="fish";e.rod=true;e.dir=1;e.tt=rnd(10,18);e.sit=false}
  else if(a==="enter"){e.state="enter";e.tt=.9}
  else if(a==="ride"){e.state="enter";e.ride=true;e.tt=.9}
  else if(a==="look"){e.state="idle";e.tt=rnd(3,6);e.armR=1;e.bub=Math.random()<.5?2:5;e.bubT=2.5}
  else{e.state="idle";e.tt=rnd(2.5,6);if(Math.random()<.35){e.armR=1;e.bub=Math.random()<.6?0:1;e.bubT=2.4}}}
function updateElves(dt,t){
  ELVES.forEach(function(e){e.tt-=dt;e.cool-=dt;e.bubT-=dt;if(e.bubT<=0)e.bub=-1;e.jump=Math.max(0,e.jump-dt*3);
    if(e.state==="walk"){var n=e.path[0],tx=N[n][0],ty=N[n][1],dx=tx-e.x,dy=ty-e.y,l=Math.hypot(dx,dy),sp=(e.run?2.6:1.35)*dt;
      e.walk+=dt*9;if(l<=sp){e.x=tx;e.y=ty;e.node=n;e.path.shift();if(!e.path.length)arrive(e)}else{e.x+=dx/l*sp;e.y+=dy/l*sp;var sdx=dx-dy;if(Math.abs(sdx)>.01)e.dir=sdx>0?1:-1}}
    else if(e.state==="idle"){e.walk=-1;if(e.tt<=0){e.armR=0;e.armL=0;setPath(e,pickDest(e));if(e.state!=="walk"){e.tt=1}}}
    else if(e.state==="sit"){if(e.tt<=0){e.sit=false;e.cup=false;setPath(e,pickDest(e));if(e.state!=="walk")e.state="idle"}}
    else if(e.state==="fish"){if(e.tt<=0){e.rod=false;setPath(e,pickDest(e));if(e.state!=="walk")e.state="idle"}}
    else if(e.state==="skate"){e.ang+=dt*1.3;var lo=OFFAT(PORTC[0],PORTC[1]);e.x=41+lo[0]+Math.cos(e.ang)*(6+Math.sin(e.ang*.7)*1.5);e.y=28+lo[1]+Math.sin(e.ang)*4;e.dir=Math.sin(e.ang)<0?1:-1;e.walk+=dt*10;e.armL=.7;e.armR=.7;
      if(e.tt<=0){e.armL=e.armR=0;e.x=N.i1[0];e.y=N.i1[1];e.node="i1";setPath(e,pickDest(e))}}
    else if(e.state==="enter"){e.tt-=0;if(e.tt<=0&&!e.hide){e.hide=e.ride?rnd(16,22):rnd(5,10)}
      if(e.hide){e.hide-=dt;if(e.hide<=0){e.hide=0;e.ride=false;e.state="idle";e.tt=rnd(1,2);e.walk=-1}}}
    else if(e.state==="chat"){e.walk=-1;e.chatT-=dt;if(e.chatT<=0){e.armR=0;e.armL=0;e.cool=rnd(10,22);e.state="walk";if(!e.path.length){e.state="idle";e.tt=.5}}
      else{e.bubT=Math.max(e.bubT,.2);if(e.chatTurn<=0){e.chatTurn=1.5+Math.random()*1;e.bub=[0,1,2,8,5,6,3][Math.floor(Math.random()*7)];e.bubT=1.6;e.armR=Math.random()<.5?1:0}e.chatTurn-=dt}}
    else e.walk=-1;
  });
  // conversations : deux habitants libres qui se croisent s'arrêtent pour discuter
  for(var i=0;i<ELVES.length;i++)for(var j=i+1;j<ELVES.length;j++){var a=ELVES[i],b=ELVES[j];
    if((a.state!=="walk"&&a.state!=="idle")||(b.state!=="walk"&&b.state!=="idle")||a.cool>0||b.cool>0||a.hide||b.hide)continue;
    if(Math.hypot(a.x-b.x,a.y-b.y)<1.5&&Math.random()<dt*1.2){var T0=rnd(5,9);[a,b].forEach(function(e){e.state="chat";e.chatT=T0;e.chatTurn=Math.random()*1.2;e.walk=-1;e.sit=false});a.dir=(b.x-b.y)>(a.x-a.y)?1:-1;b.dir=-a.dir;a.bub=0;a.bubT=1.4}}
}
function elfItems(t){var out=[];ELVES.forEach(function(e){if(e.hide)return;var p=P(e.x,e.y);var sit=e.sit;
  out.push({d:e.x+e.y+.03,fn:function(){if(p[1]+80<VY0||p[1]-200>VY1)return;var off=sit?-5:0,sc=1.12*K(p[1]),hopY=Math.sin(e.jump*3.14)*8;
    elf(p[0],p[1]+off-hopY,sc,e,t);
    if(e.bub>=0&&e.bubT>0){var by=p[1]+off-hopY-sc*30;ctx.save();ctx.translate(p[0],by);ctx.scale(1.25,1.25);bubbleDraw(0,0,e.bub,Math.min(1,e.bubT*3));ctx.restore()}}})});return out}
// passagers de la télécabine
function walkingInto(){}
/* ---------- remontée : câbles, pylônes, cabines ---------- */
var LB=[1238,452],LT=[1498,230]; // gare de départ (écran) et gare d'arrivée sur la montagne
function cablePt(u,off){var x=LB[0]+(LT[0]-LB[0])*u,y=LB[1]+(LT[1]-LB[1])*u;var sag=Math.sin(u*Math.PI*3)*-3+0;return[x+off*.35,y+off*.9-sag]}
function drawLift(t){
  var A=cablePt(0,0),B=cablePt(1,0);ctx.strokeStyle="#2c2f45";ctx.lineWidth=1.6;[-9,9].forEach(function(o){ctx.beginPath();var a=cablePt(0,o);ctx.moveTo(a[0],a[1]);for(var i=1;i<=30;i++){var p=cablePt(i/30,o);ctx.lineTo(p[0],p[1])}ctx.stroke()});
  [.25,.5,.75].forEach(function(u,i){var p=cablePt(u,0),h=26-i*4;ctx.fillStyle="#3a3f58";ctx.fillRect(p[0]-2.5,p[1]-3,5,h+8);ctx.fillRect(p[0]-16,p[1]-4,32,4);if(T.snow){ctx.fillStyle="#fff";ctx.fillRect(p[0]-16,p[1]-6,32,3)}});
  // gare d'arrivée sur la montagne
  var b=LT;ctx.fillStyle="#8a5a33";ctx.fillRect(b[0]-14,b[1]-4,34,24);ctx.fillStyle="#c8341f";ctx.beginPath();ctx.moveTo(b[0]-18,b[1]-4);ctx.lineTo(b[0]+3,b[1]-20);ctx.lineTo(b[0]+24,b[1]-4);ctx.fill();if(T.snow){ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(b[0]-10,b[1]-9);ctx.lineTo(b[0]+3,b[1]-20);ctx.lineTo(b[0]+16,b[1]-9);ctx.quadraticCurveTo(b[0]+3,b[1]-4,b[0]-10,b[1]-9);ctx.fill()}
  ctx.fillStyle=NIGHT>.05?"#ffd98a":"#cfe9fb";ctx.fillRect(b[0]-4,b[1]+4,8,8);glow(b[0],b[1]+8,30,"#ffbf5a",.5);
  // cabines (montée à gauche, descente à droite)
  for(var i=0;i<6;i++){var u=((t*.035+i/6)%1),up=cablePt(u,-9),dn=cablePt(1-((t*.035+(i+.5)/6)%1),9);
    [up,dn].forEach(function(p,k){ctx.strokeStyle="#2c2f45";ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0],p[1]+7);ctx.stroke();ctx.fillStyle=k?"#3a78d0":"#d9453a";rr(p[0]-7,p[1]+7,14,11,3);ctx.fillStyle="#bfe6ff";ctx.fillRect(p[0]-5,p[1]+9,10,5);
      if((i+k)%2===0){ctx.fillStyle=ELVES.length?ELVES[(i+k*3)%ELVES.length].coat:"#fff";ctx.beginPath();ctx.arc(p[0]-1,p[1]+12,2,0,6.3);ctx.fill();ctx.fillStyle=T.hats[0];ctx.beginPath();ctx.moveTo(p[0]-3,p[1]+10);ctx.lineTo(p[0]-1,p[1]+5);ctx.lineTo(p[0]+1,p[1]+10);ctx.fill()}})}}

/* ---------- météo : flocons, feuilles, pétales, papillons ---------- */
var FL=[];function initFlakes(){FL.length=0;var n=T.flake==="snow"?230:T.flake==="fly"?26:70;for(var i=0;i<n;i++)FL.push({x:rnd(0,W),y:rnd(0,900),z:rnd(.3,1),p:rnd(0,6.3),c:i%5})}
function drawFlakes(t,dt){ctx.save();ctx.translate(0,VY0);var HH=Math.max(200,VY1-VY0);FL.forEach(function(f){var k=T.flake;
  if(k==="snow"){f.y+=(18+f.z*40)*dt;f.x+=Math.sin(t*.8+f.p)*14*dt+6*dt;if(f.y>HH+4){f.y=-4;f.x=rnd(0,W)}ctx.fillStyle="rgba(255,255,255,"+(.35+f.z*.55)+")";ctx.beginPath();ctx.arc(f.x,f.y,1+f.z*2,0,6.3);ctx.fill()}
  else if(k==="leaf"){f.y+=(22+f.z*30)*dt;f.x+=Math.sin(t+f.p)*24*dt+10*dt;if(f.y>HH+6){f.y=-6;f.x=rnd(0,W)}ctx.save();ctx.translate(f.x,f.y);ctx.rotate(t*1.4+f.p);ctx.fillStyle=["#e07a2f","#c4502a","#e8b53a","#a8452e","#d9702f"][f.c];ctx.beginPath();ctx.ellipse(0,0,4+f.z*2,2.2,0,0,6.3);ctx.fill();ctx.restore()}
  else if(k==="petal"){f.y+=(16+f.z*22)*dt;f.x+=Math.sin(t*.9+f.p)*18*dt+8*dt;if(f.y>HH+6){f.y=-6;f.x=rnd(0,W)}ctx.save();ctx.translate(f.x,f.y);ctx.rotate(t+f.p);ctx.fillStyle=["#ffc6dc","#fff","#ffd9ec","#f7a9c4","#ffe9f3"][f.c];ctx.beginPath();ctx.ellipse(0,0,3+f.z*1.5,1.8,0,0,6.3);ctx.fill();ctx.restore()}
  else{f.x+=Math.sin(t*.6+f.p)*22*dt+8*dt;f.y+=Math.cos(t*.7+f.p*1.7)*16*dt;if(f.x>W+10)f.x=-10;if(f.y<20)f.y=20;if(f.y>HH)f.y=30;
    var wing=Math.abs(Math.sin(t*9+f.p));ctx.fillStyle=["#ffd23f","#ff7aa8","#9a7aff","#fff"][f.c%4];ctx.beginPath();ctx.ellipse(f.x-2,f.y,2.5*wing+.6,3,0,0,6.3);ctx.ellipse(f.x+2,f.y,2.5*wing+.6,3,0,0,6.3);ctx.fill()}});ctx.restore()}
function drawAurora(t){if(!T.aurora)return;mctx.save();mctx.globalCompositeOperation="lighter";
  for(var b=0;b<4;b++){var gx=mctx.createLinearGradient(0,40,0,330);var cols=[["rgba(90,255,190,","rgba(60,200,255,"],["rgba(150,120,255,","rgba(90,220,255,"],["rgba(80,255,150,","rgba(140,150,255,"],["rgba(255,120,220,","rgba(110,160,255,"]][b];
    gx.addColorStop(0,cols[0]+"0)");gx.addColorStop(.5,cols[1]+".26)");gx.addColorStop(1,cols[0]+"0)");mctx.fillStyle=gx;mctx.beginPath();mctx.moveTo(0,60+b*28);
    for(var x=0;x<=W;x+=40)mctx.lineTo(x,70+b*26+Math.sin(x*.004+t*.35+b*1.7)*44+Math.sin(x*.011+t*.5)*14);mctx.lineTo(W,300);for(var x=W;x>=0;x-=40)mctx.lineTo(x,250+b*14+Math.sin(x*.005-t*.3+b)*30);mctx.closePath();mctx.fill()}mctx.restore()}
function drawClouds(t){if(NIGHT>.3&&SEAS==="hiver")return;[[150,90,1],[620,60,.8],[1050,110,1.2],[1420,70,.9]].forEach(function(c,i){var x=((c[0]+t*(5+i*2))%(W+300))-150,y=c[1];mctx.fillStyle=NIGHT>.3?"rgba(255,200,200,.28)":"rgba(255,255,255,.85)";var s=c[2];mctx.beginPath();mctx.ellipse(x,y,46*s,16*s,0,0,6.3);mctx.ellipse(x-26*s,y+5*s,28*s,12*s,0,0,6.3);mctx.ellipse(x+28*s,y+6*s,30*s,12*s,0,0,6.3);mctx.ellipse(x+4*s,y-10*s,26*s,14*s,0,0,6.3);mctx.fill()})}

/* ---------- boucle principale ---------- */
var hover=null,lastT=0,pins={};
function rebuild(){T=SEASONS[SEAS];NIGHT=q.get("nuit")!==null?+q.get("nuit"):T.night;buildAll();drawSky();drawLand();populate();initFlakes();
  document.querySelectorAll("#seasons button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.s===SEAS)})}
function frame(ts){var t=ts/1000,dt=Math.min(.05,t-lastT||.016);lastT=t;
  updateElves(dt,t);LIGHTS.length=0;
  var rc=wrap.getBoundingClientRect(),scl=rc.width/W||1;VY0=Math.max(0,Math.floor(-rc.top/scl)-30);VY1=Math.min(H,Math.ceil((innerHeight-rc.top)/scl)+30);var VH=VY1-VY0;
  if(VH<=0){requestAnimationFrame(frame);return}
  mctx.setTransform(DPR,0,0,DPR,0,0);ctx=mctx;mctx.globalCompositeOperation="source-over";mctx.clearRect(0,VY0,W,VH);
  mctx.drawImage(sky,0,VY0*DPR,W*DPR,VH*DPR,0,VY0,W,VH);if(VY0<380){drawAurora(t);drawClouds(t)}
  // scène (terrain + objets) sur un calque à part, assombri en soirée
  ctx=sctx;sctx.setTransform(DPR,0,0,DPR,0,0);sctx.clearRect(0,VY0,W,VH);sctx.globalCompositeOperation="source-over";sctx.drawImage(land,0,VY0*DPR,W*DPR,VH*DPR,0,VY0,W,VH);if(VY0<1000)drawLift(t);
  var items=LIST.concat(elfItems(t));items.sort(function(a,b){return a.d-b.d});items.forEach(function(o){o.fn()});
  drawFlakes(t,dt);
  sctx.globalCompositeOperation="source-atop";var hz=sctx.createLinearGradient(0,120,0,900);hz.addColorStop(0,rgba(T.sky[3],0));hz.addColorStop(.2,rgba(T.sky[3],T.snow?.4:.32));hz.addColorStop(1,rgba(T.sky[3],0));sctx.fillStyle=hz;sctx.fillRect(0,120,W,780);sctx.globalCompositeOperation="source-over";
  if(NIGHT>0){sctx.globalCompositeOperation="source-atop";sctx.fillStyle="rgba(22,34,92,"+(NIGHT*.55)+")";sctx.fillRect(0,VY0,W,VH);sctx.globalCompositeOperation="source-over"}
  ctx=mctx;mctx.drawImage(scene,0,VY0*DPR,W*DPR,VH*DPR,0,VY0,W,VH);
  // lumières
  mctx.globalCompositeOperation="lighter";var gl=NIGHT>.05?1:.35;LIGHTS.forEach(function(L){if(L[1]+L[2]<VY0||L[1]-L[2]>VY1)return;var g=mctx.createRadialGradient(L[0],L[1],0,L[0],L[1],L[2]);g.addColorStop(0,rgba(L[3],L[4]*gl));g.addColorStop(1,rgba(L[3],0));mctx.fillStyle=g;mctx.fillRect(L[0]-L[2],L[1]-L[2],L[2]*2,L[2]*2)});
  if(hover&&HITS[hover]){var h=HITS[hover],cx=(h.x0+h.x1)/2,cy=(h.y0+h.y1)/2,r=Math.max(h.x1-h.x0,h.y1-h.y0)*.62,g=mctx.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,"rgba(255,240,180,.28)");g.addColorStop(1,"rgba(255,240,180,0)");mctx.fillStyle=g;mctx.fillRect(cx-r,cy-r,r*2,r*2)}
  mctx.globalCompositeOperation="source-over";
  requestAnimationFrame(frame)}

/* ---------- interface : étiquettes, saisons, clics ---------- */
var wrap=document.getElementById("wrap");
SPOTS.forEach(function(s){var a=document.createElement("a");a.className="pin"+(s.soft?" soft":"");a.href=s.page;a.innerHTML=s.name+"<small>"+s.sub+"</small>";OFF=OFFAT(s.c[0],s.c[1]);var p=P(s.pin[0],s.pin[1],s.pin[2]);OFF=[0,0];
  a.style.left=(p[0]/W*100)+"%";a.style.top=(p[1]/H*100)+"%";a.dataset.id=s.id;a.addEventListener("mouseenter",function(){hover=s.id});a.addEventListener("mouseleave",function(){hover=null});a.addEventListener("focus",function(){hover=s.id});a.addEventListener("blur",function(){hover=null});wrap.appendChild(a);pins[s.id]=a});
var sb=document.getElementById("seasons");Object.keys(SEASONS).forEach(function(k){var b=document.createElement("button");b.type="button";b.dataset.s=k;b.textContent=SEASONS[k].label;b.onclick=function(){SEAS=k;rebuild()};sb.appendChild(b)});
function hit(x,y){var best=null,ba=1e12;SPOTS.forEach(function(s){var h=HITS[s.id];if(h&&x>=h.x0&&x<=h.x1&&y>=h.y0&&y<=h.y1){var a=(h.x1-h.x0)*(h.y1-h.y0);if(a<ba){ba=a;best=s}}});return best}
function pos(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]}
cv.addEventListener("mousemove",function(e){var p=pos(e),h=hit(p[0],p[1]);hover=h?h.id:null;cv.style.cursor=h?"pointer":"default";Object.keys(pins).forEach(function(k){pins[k].classList.toggle("on",k===hover)})});
cv.addEventListener("mouseleave",function(){hover=null;Object.keys(pins).forEach(function(k){pins[k].classList.remove("on")})});
cv.addEventListener("click",function(e){var p=pos(e),h=hit(p[0],p[1]);
  var best=null,bd=18;ELVES.forEach(function(el){if(el.hide)return;var q2=P(el.x,el.y),d=Math.hypot(q2[0]-p[0],q2[1]-14-p[1]);if(d<bd){bd=d;best=el}});
  if(best){best.jump=1;best.bub=[0,2,5,8][Math.floor(Math.random()*4)];best.bubT=2;return}
  if(h)location.href=h.page});
SEAS=SEASONS[SEAS]?SEAS:"hiver";rebuild();requestAnimationFrame(frame);
window.__village={setSeason:function(k){SEAS=k;rebuild()},setNight:function(n){q.set("nuit",n);NIGHT=n}};
})();
