// Castor INTEIRO, o mascote — forma, traço e movimento em 3D. Depende de three.js r128, castor-poses.js e castor-gestos.js.
// A forma é desenhada em dois buffers (normal + profundidade e posição + região) e o traço é decidido depois, sobre essa imagem:
// por isso qualquer pose funciona em qualquer traço. As cores do pelo e da tinta ficam no traço, porque são a identidade do personagem;
// só o quadrado (destaque) e a sombra (principal) vêm da paleta.
//
// Dois usos:
//   InteiroObjetos3D.criar("3d-castor-acenar", { traco: "nanquim" })   como qualquer item do catálogo
//   const castor = CastorInteiro(elemento, { traco: "castor", animacao: "parado", fundo: "papel" })   um castor vivo na página:
//     animar(nome), tracar(nome), girar(radianos), boca(0 a 1), quadro(nome, t), tocar(), pausar(), imagem(), destruir()
(function (raiz) {
'use strict';
var P = raiz.InteiroCastorPoses, T = raiz.THREE, TRACOS = P.TRACOS, qualTraco = P.qualTraco, ANIMACOES = P.ANIMACOES, lim = P.lim, suave = P.suave;

var FS = `precision highp float;
uniform sampler2D tA,tB;uniform vec2 R;uniform float K,time,S0,S1,W,uT;uniform vec4 c0,c1;uniform vec3 ORA,VIO,SOM;varying vec2 vUv;
const vec3 INK=vec3(.075,.07,.09),PAP=vec3(.957,.945,.918);
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
vec4 A(vec2 p){vec4 a=texture2D(tA,p/R);if(a.w<.2)a.w=60.;return a;}
vec4 B(vec2 p){return texture2D(tB,p/R);}
float ob(float i){return (i<.5||i>8.6)?0.:i;}
// x: contorno e dobras; y: troca de área clara
vec2 edge(vec2 p,float w){vec4 a=A(p);float i=ob(B(p).w);float s=0.,k=0.;
 for(int j=0;j<16;j++){float t=float(j)*.3927;vec2 q=p+vec2(cos(t),sin(t))*w*(j-(j/2)*2==0?1.:.6);vec4 b=A(q);float o=ob(B(q).w);
  bool l=(i>.5&&i<2.5&&o>.5&&o<2.5);bool d=!l&&abs(i-o)>.2&&!(i>2.6&&i<4.5&&o>2.6&&o<4.5);
  if(d||(i>.5&&o>.5&&(abs(a.w-b.w)>.13||(dot(a.xyz,b.xyz)<.5&&!(abs(i-o)>.2&&abs(i-o)<.4)))))s+=1.;if(l&&abs(i-o)>.5)k+=1.;}
 return vec2(smoothstep(.06,.36,s/16.),smoothstep(.1,.42,k/16.));}
float occ(vec2 p,float d){float s=0.;for(int j=0;j<10;j++){float t=float(j)*2.4,q=(4.+float(j)*3.2)*K;float e=A(p+vec2(cos(t),sin(t))*q).w;s+=clamp((d-e)*3.5,0.,1.)*step(d-e,.9);}return s/10.;}
// luz 0..1 com a área clara já considerada
float tone(vec2 p,vec4 a,vec4 b){if(b.w<.5)return 1.;if(b.w>8.6){float q=length(b.xy)/2.1;return mix(.28,1.,smoothstep(.35,.92,q));}
 float l=dot(a.xyz,normalize(vec3(-.55,.72,.62)))*.5+.5;l=smoothstep(.12,.98,l);l*=1.-.55*occ(p,a.w);
 if(b.w<1.5)l*=.78;if(b.w>1.5&&b.w<2.5)l=l*.62+.42;if(b.w>6.5&&b.w<7.5)l*=.52;return clamp(l,0.,1.);}
float tailp(vec4 b){if(b.w<6.5||b.w>7.5||b.x<.45)return 0.;vec2 q=vec2(b.x+b.y,b.x-b.y)*6.;vec2 f=abs(fract(q)-.5),w=fwidth(q);return max(1.-smoothstep(0.,w.x*1.6,.5-f.x),1.-smoothstep(0.,w.y*1.6,.5-f.y));}
bool sol(float i){return (i>2.6&&i<3.5)||(i>5.8&&i<6.5);}
bool wh(float i){return (i>3.6&&i<5.8);}
bool dc(float i){return i>7.6&&i<8.6;}
vec3 dq(float i){return i>8.15?VIO:ORA;}
float ln(float x,float w){float f=abs(fract(x)-.5)*2.;float a=fwidth(x)*2.;return 1.-smoothstep(w-a*.5,w+a*.5,1.-f);}
float eng(vec4 b,vec4 a,float t){float ph=b.w>8.6?b.y*9.+b.x*.6:(b.w>6.5&&b.w<7.5?b.x*15.+b.y*b.y*6.:b.w>1.2&&b.w<1.5?(b.y+.3*b.z+.12*b.x)*17.:(b.y+.16*b.z*b.z+.10*b.x*b.x+.5*b.z*smoothstep(.34,.14,b.y)*smoothstep(.62,.8,b.z))*17.);float w=clamp((1.-t)*1.12-.06,0.,.93);w*=clamp(fwidth(ph)*K/.055,.0,1.);return ln(ph,w)*smoothstep(0.,.07,w);}
float hat(vec2 p,vec4 a,float t){vec2 q=p/K+a.xy*5.;q+=vec2(ns(q*.03),ns(q*.03+9.))*7.;float o=0.,m=.75+.35*ns(p/K*.12);
 for(int j=0;j<4;j++){float an=j==0?.72:j==1?-.62:j==2?1.35:.1;float th=j==0?.80:j==1?.58:j==2?.38:.22;vec2 d=vec2(cos(an),sin(an));float br=ns(vec2(dot(q,d)*.02+float(j)*7.,floor(dot(q,vec2(-d.y,d.x))/5.2)));
  float g=smoothstep(th+.05,th-.09,t+(br-.5)*.2);o=max(o,ln(dot(q,vec2(-d.y,d.x))/5.2,.26*m*g)*step(.02,g));}return o;}
float dots(vec2 p,float t){float o=0.;for(int l=0;l<2;l++){float c=(l==0?5.2:3.9)*K;vec2 g=p/c+float(l)*17.3,i=floor(g);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=i+vec2(x,y);vec2 j=vec2(h1(n+3.1),h1(n+8.7));float r=(l==0?.5:.4)*sqrt(clamp(1.-t,0.,1.))*(.72+.5*h1(n));if(h1(n+1.7)<(1.-t)*(l==0?1.5:.9)){float d=length(g-n-.18-.64*j);o=max(o,1.-smoothstep(r-.16,r+.1,d));}}}return o;}
vec2 wob(vec2 p,float a,float sd,float f){vec2 q=p/K*f;return p+(vec2(fb(q+sd),fb(q+sd+31.))-.5)*a*K;}
vec3 fur(vec4 b){float i=b.w;vec3 c=PAP;if(i>.5&&i<1.5){c=vec3(.66,.41,.25);float k=1.-smoothstep(.05,.24,length(vec2(abs(b.x)-.72,b.y-2.17)));if(b.z>.2)c=mix(c,vec3(.9,.38,.24),k*.6);}if(i>1.5&&i<2.5)c=vec3(.95,.82,.65);if(i>6.5&&i<7.5)c=vec3(.42,.27,.22);if(wh(i))c=vec3(1.,.99,.96);if(sol(i))c=vec3(.15,.11,.13);if(dc(i))c=dq(i);return c;}
vec3 wash(vec2 p,float loose){vec2 q=wob(p,9.*loose,4.,.022);vec4 b=B(q),a=A(q);float t=tone(q,a,b);vec3 c=fur(b);float n=fb(p/K*.011),g=fb(p/K*.35);
 if(b.w<.5){return PAP;}if(b.w>8.6)return mix(SOM,PAP,smoothstep(.3,1.,t+(n-.5)*.5));
 float pig=smoothstep(.62,.5,t+(n-.5)*.35)*.5+smoothstep(.36,.26,t+(n-.5)*.3)*.5;c*=mix(vec3(1.),vec3(.62,.52,.62),pig*(wh(b.w)||dc(b.w)?.35:1.));
 float e=0.;for(int j=0;j<8;j++){float an=float(j)*.785;if(abs(ob(B(q+vec2(cos(an),sin(an))*3.4*K).w)-ob(b.w))>.4)e+=.125;}c*=1.-.32*e;
 c=mix(c,PAP,.05+.2*smoothstep(.5,.9,n)*(sol(b.w)?0.:1.));return c*(.95+.09*g);}
vec3 base(vec3 c,vec4 b,vec3 ink){if(sol(b.w))return ink;if(dc(b.w))return dq(b.w);return c;}
vec3 sty(float s,vec2 p){vec4 a=A(p),b=B(p);float t=tone(p,a,b);vec3 c=PAP;
 float an=dot(p-R*.5,normalize(vec2(1.,-.55)))/(R.y*.36);float g=smoothstep(-.85,.95,an+.07*sin(time*.5));
 if(s<.5){ // Inteiro
  vec2 q=wob(p,7.*g*g,floor(time*3.)*.0+2.,.03);vec2 e=edge(q,(1.+4.6*g*(.5+.8*fb(p/K*.03)))*K);
  vec3 w=wash(p,g);c=mix(PAP,w,smoothstep(.42,.86,g));
  float en=eng(b,a,t+.02)*(1.-smoothstep(.22,.52,g)),ha=hat(p,a,t+.04)*smoothstep(.2,.45,g)*(1.-smoothstep(.62,.9,g)*.75);
  if(b.w>.5&&!dc(b.w)&&!wh(b.w)&&!sol(b.w))c=mix(c,mix(INK,vec3(.3,.17,.13),g),max(en,ha)*.95);
  c=base(c,b,INK);c=mix(c,INK,max(e.x,e.y*.55));return c;}
 if(s<1.5){vec2 e=edge(p,2.1*K);c=base(c,b,INK);return mix(c,INK,max(e.x,e.y*.0));}
 if(s<2.5){vec2 q=wob(p,3.5,2.,.05);float w=1.6+5.2*smoothstep(.3,.85,1.-t*.7+(p.x-R.x*.5)/R.y*.45-(p.y-R.y*.5)/R.y*.45)*(.6+.7*fb(p/K*.04));vec2 e=edge(q,w*K);
  float dr=ns(vec2(dot(p,vec2(.8,.6))/K*.35,dot(p,vec2(-.6,.8))/K*.025));float k=smoothstep(.015,-.015,t-.33-(dr-.5)*.22);if(b.w<.5||wh(b.w)||dc(b.w))k=0.;if(b.w>8.6)k=smoothstep(.02,-.02,t-.5-(dr-.5)*.5);
  c=mix(vec3(.985,.98,.965),INK,k);float tp=tailp(b);if(tp>0.)c=mix(c,k>.5?vec3(.985):INK,tp*.9);c=base(c,b,INK);float rl=edge(p,1.2*K).x;return mix(c,INK,max(e.x,e.y*.8));}
 if(s<3.5){float fr=floor(time*4.);vec3 gph=vec3(.24,.22,.27);float o=0.;for(int j=0;j<3;j++){float f=float(j);vec2 q=wob(p,(6.+5.*f),f*13.+mod(fr,4.)*3.7,.016+.006*f);vec2 e=edge(q,(.95)*K);o=max(o,max(e.x,e.y*.5)*(.95-.2*f)*(.5+.75*ns(p/K*.09+f*5.)));}
  float con=0.;for(int j=0;j<2;j++){vec4 k=j==0?c0:c1;vec2 d=(wob(p,4.,float(j)*5.,.01)-k.xy)/k.zw;float l=length(d);float w=fwidth(l);con=max(con,1.-smoothstep(w*.4,w*1.5,abs(l-1.)));con=max(con,1.-smoothstep(w*.4,w*1.3,abs(l-1.04-.03*sin(atan(d.y,d.x)*2.))));if(l<1.12){con=max(con,.8*(1.-smoothstep(w*.3,w*1.2,abs(d.x-.0-.18*(1.-d.y*d.y)*-1.))));con=max(con,.8*(1.-smoothstep(w*.3,w*1.2,abs(d.y+.12*(1.-d.x*d.x)))));}}
  c=mix(c,VIO,con*.45);vec2 q=p/K;float sh=ln((q.x*.72+q.y*.7+ns(q*.03)*8.)/5.5,.3)*smoothstep(.62,.38,t)*(.35+.5*ns(q*.1));if(b.w<.5||wh(b.w))sh=0.;c=mix(c,gph,sh);
  if(sol(b.w))c=mix(c,gph,.55+.4*ns(q*.5));if(dc(b.w))c=mix(PAP,dq(b.w),.45+.55*smoothstep(.2,.6,ns(vec2(q.x*.7+q.y*.7,q.y*.03-q.x*.03)*.6)));return mix(c,gph,clamp(o*1.15,0.,1.));}
 if(s<4.5){vec3 sep=vec3(.17,.1,.12);c=vec3(.95,.92,.85);vec2 e=edge(p,1.5*K);if(b.w>.5&&!wh(b.w)&&!dc(b.w))c=mix(c,sep,eng(b,a,t));if(t<.3&&b.w<8.&&b.w>.5){float ph=(b.x*.8-b.y*.6+b.z*.5)*17.;c=mix(c,sep,ln(ph,.38)*smoothstep(.32,.2,t));}c=base(c,b,sep);return mix(c,sep,e.x);}
 if(s<5.5){vec2 e=edge(wob(p,2.5,3.,.04),1.4*K);float o=(b.w<.5||wh(b.w)||dc(b.w))?0.:hat(p,a,t);c=mix(c,INK,o);c=base(c,b,INK);return mix(c,INK,max(e.x,e.y*.6));}
 if(s<6.5){vec3 bg=vec3(.048,.052,.072);c=bg;if(b.w>.5&&b.w<8.6){float f=a.w*11.;if(b.w>2.6&&b.w<7.5&&!(b.w>6.5))f=0.;vec3 lc=mix(vec3(.66,.55,.98),PAP,smoothstep(.2,.9,t));
   float w=fwidth(f);float l=(1.-smoothstep(.6*w,1.7*w,abs(fract(f+.5)-.5)))*step(w,.8);float f5=f/5.;float w5=fwidth(f5);float l5=(1.-smoothstep(1.*w5,2.4*w5,abs(fract(f5+.5)-.5)))*step(w5,.4);c=mix(c,lc,max(l*.62,l5));}
  if(sol(b.w))c=PAP;if(b.w>3.6&&b.w<4.5)c=PAP;if(b.w>4.6&&b.w<5.8)c=PAP;if(dc(b.w))c=dq(b.w);vec2 e=edge(p,1.3*K);if(b.w>4.6&&b.w<5.8&&e.x>.5)return bg;return mix(c,PAP,e.x*(sol(b.w)||dc(b.w)?0.:1.));}
 if(s<7.5){float o=(b.w<.5||wh(b.w)||dc(b.w))?0.:dots(p,t*1.02);vec2 e=edge(p,2.*K);float ed=dots(p+3.,1.-max(e.x*.95,e.y*.5));c=mix(c,INK,max(o,ed));if(sol(b.w))c=INK;if(dc(b.w))c=mix(PAP,dq(b.w),dots(p,.12)*.5+.5);if(wh(b.w))c=mix(vec3(1.),INK,max(e.x*.8,0.));return c;}
 c=wash(p,1.);vec2 e=edge(wob(p,8.,9.,.02),.9*K);c=mix(c,vec3(.26,.17,.2),max(e.x,e.y*.3)*(.35+.6*ns(p/K*.05)));return c;}
void main(){vec2 p=vUv*R;float d=length((p-R*.5)/R.y)+(fb(p/K*.018)-.5)*.35;float s=d<W*1.5-.25?S1:S0;vec3 c=sty(s,p);float al=1.;if(uT>.5){float i=B(p).w;vec3 f=s>1.5&&s<2.5?vec3(.985,.98,.965):s>3.5&&s<4.5?vec3(.95,.92,.85):s>5.5&&s<6.5?vec3(.048,.052,.072):PAP;if(i<.5||i>8.6){al=clamp(length(c-f)*(s>5.5&&s<6.5?1.4:1.15),0.,1.);c=al>.01?clamp((c-f*(1.-al))/al,0.,1.):vec3(0.);}}gl_FragColor=vec4(c*al,al);}`;

// ---------------------------------------------------------------- forma (funções de distância fundidas)
function smin(a,b,k){var h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;}
function ell(x,y,z,a,b,c){var k0=Math.sqrt(x*x/(a*a)+y*y/(b*b)+z*z/(c*c)),k1=Math.sqrt(x*x/(a*a*a*a)+y*y/(b*b*b*b)+z*z/(c*c*c*c));return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1;}
function cap(x,y,z,a,b,ra,rb){var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],h=Math.min(1,Math.max(0,(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz)));px-=dx*h;py-=dy*h;pz-=dz*h;return Math.sqrt(px*px+py*py+pz*pz)-(ra+(rb-ra)*h);}
function net(f,lo,hi,s){var n=[0,1,2].map(function(i){return Math.ceil((hi[i]-lo[i])/s)+1;}),nx=n[0],ny=n[1],nz=n[2],v=new Float32Array(nx*ny*nz),id=new Int32Array(nx*ny*nz).fill(-1),P=[],N=[],I=[];
 function at(i,j,k){return i+nx*(j+ny*k);}
 for(var k=0;k<nz;k++)for(var j=0;j<ny;j++)for(var i=0;i<nx;i++)v[at(i,j,k)]=f(lo[0]+i*s,lo[1]+j*s,lo[2]+k*s);
 var E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(k=0;k<nz-1;k++)for(j=0;j<ny-1;j++)for(i=0;i<nx-1;i++){var c=[],neg=0;for(var q=0;q<8;q++){var w=v[at(i+(q&1),j+(q>>1&1),k+(q>>2))];c.push(w);if(w<0)neg++;}
  if(!neg||neg===8)continue;var X=0,Y=0,Z=0,m=0;E.forEach(function(e){var a=c[e[0]],b=c[e[1]];if(a<0===b<0)return;var t=a/(a-b),A=e[0],B=e[1];X+=(A&1)+((B&1)-(A&1))*t;Y+=(A>>1&1)+((B>>1&1)-(A>>1&1))*t;Z+=(A>>2)+((B>>2)-(A>>2))*t;m++;});
  X=lo[0]+(i+X/m)*s;Y=lo[1]+(j+Y/m)*s;Z=lo[2]+(k+Z/m)*s;var h=.004,g;
  for(var it=0;it<2;it++){g=[f(X+h,Y,Z)-f(X-h,Y,Z),f(X,Y+h,Z)-f(X,Y-h,Z),f(X,Y,Z+h)-f(X,Y,Z-h)];var l=Math.hypot(g[0],g[1],g[2])||1;g=g.map(function(u){return u/l;});var d=f(X,Y,Z);X-=g[0]*d;Y-=g[1]*d;Z-=g[2]*d;}
  id[at(i,j,k)]=P.length/3;P.push(X,Y,Z);N.push(g[0],g[1],g[2]);}
 function quad(a,b,c,d,fl){if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c);}
 for(k=1;k<nz-1;k++)for(j=1;j<ny-1;j++)for(i=1;i<nx-1;i++){var o=v[at(i,j,k)]<0;
  if(o!==v[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],o);
  if(o!==v[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],o);
  if(o!==v[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],o);}
 var G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setIndex(I);return G;}

function corpoF(x, y, z) { x = Math.abs(x);
  var d = ell(x, y - .9, z, 1.12, .98, 1.0); d = smin(d, ell(x, y - 1.45, z + .02, .86, .7, .76), .5); d = smin(d, ell(x, y - 2.28, z - .08, .98, .72, .8), .3);
  d = smin(d, ell(x - .2, y - 2.06, z - .78, .33, .27, .3), .22); d = smin(d, ell(x - .68, y - 2.84, z + .06, .2, .2, .13), .07); return -smin(-d, y, .08); }
function peF(x, y, z) { return -smin(-ell(x, y - .12, z - .3, .34, .22, .47), y, .08); }
function tailF(x,y,z){z-=.1*x*x*.5;var X=x-1.32,k0=Math.hypot(X/.92,y/.5),k1=Math.hypot(X/.8464,y/.25)||1e-6,a=k0*(k0-1)/k1,b=Math.abs(z)-.015,d=Math.min(Math.max(a,b),0)+Math.hypot(Math.max(a,0),Math.max(b,0))-.09;return smin(d,cap(x,y,z,[-.1,0,0],[.75,0,0],.22,.1),.3);}

function clara(x, y, z) { x = Math.abs(x); if (z < .2) return -1; return Math.max((1 - Math.hypot(x / .74, (y - .92) / .86)) * .7, (1 - Math.hypot(x / .56, (y - 2.02) / .31)) * .5); }

/** As três malhas esculpidas custam caro: são feitas uma vez e servem a todos os castores da página. */
var feitas = null;
function malhas() { if (feitas) return feitas;
  var gb = net(corpoF, [-1.3, -.1, -1.15], [1.3, 3.25, 1.35], .036), L = [], pa = gb.attributes.position; for (var i = 0; i < pa.count; i++) L.push(clara(pa.getX(i), pa.getY(i), pa.getZ(i)));
  gb.setAttribute('aL', new T.Float32BufferAttribute(L, 1));
  feitas = { corpo: gb, pe: net(peF, [-.45, -.1, -.3], [.45, .45, .9], .03), cauda: net(tailF, [-.45, -.7, -.4], [2.45, .7, .75], .03) };
  Object.keys(feitas).forEach(function (n) { feitas[n].userData.comum = true; }); return feitas; }

/** Um castor: a cena, a câmera e aplica(pose, t). Não toca em tela nenhuma. */
function figura(giro) {
var lixo = [], eu = { giro: giro === undefined ? -.3 : giro, boca: null }, cena = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, 1, 60), root = new T.Group(); cena.add(root);
var modo = { value: 0 }, dist = { value: 10 }, uCab = { value: new T.Vector3() };
function mat(id, dobra) { return new T.ShaderMaterial({ uniforms: { uM: modo, uD: dist, uH: uCab, id: { value: id } }, side: id === 9 ? T.DoubleSide : T.FrontSide,
  vertexShader: 'uniform float uD;uniform vec3 uH;attribute float aL;varying vec3 vN,vP;varying float vD,vL;' +
    'mat3 rot(vec3 a){vec3 c=cos(a),s=sin(a);return mat3(c.x,0.,-s.x,0.,1.,0.,s.x,0.,c.x)*mat3(1.,0.,0.,0.,c.y,s.y,0.,-s.y,c.y)*mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.);}' +
    'void main(){vec3 q=position,n=normal;' + (dobra ? 'float w=smoothstep(1.42,1.86,q.y+.3*max(q.z-.35,0.));mat3 m=rot(uH*w);vec3 v=vec3(0.,1.72,0.);q=m*(q-v)+v;n=m*n;' : '') +
    'vec4 p=modelViewMatrix*vec4(q,1.);vN=normalMatrix*n;vP=position;vD=-p.z-uD+4.;vL=aL;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'uniform float uM,id;varying vec3 vN,vP;varying float vD,vL;void main(){gl_FragColor=uM<.5?vec4(normalize(vN),vD):vec4(vP,id==1.&&vL>0.?2.:id);}' }); }
function put(g, id, pai, dobra) { if (!g.attributes.aL) g.setAttribute('aL', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1)); var m = new T.Mesh(g, mat(id, dobra)); m.frustumCulled = false; pai.add(m); lixo.push(m.material); if (!g.userData.comum) lixo.push(g); return m; }
var corpo = new T.Group(); root.add(corpo);
var M = malhas(); put(M.corpo, 1, corpo, true);
var pes = [-1, 1].map(function (s) { var g = new T.Group(); g.position.set(s * .56, 0, .62); g.rotation.y = s * .12; root.add(g); put(M.pe, 1.3, g); return g; });
var cauda = new T.Group(); cauda.position.set(.62, .5, -.5); cauda.scale.setScalar(.84); corpo.add(cauda); put(M.cauda, 7, cauda);

// cabeça: mesmo pivô da dobra do corpo
var cab = new T.Group(); cab.position.set(0, 1.72, 0); cab.rotation.order = 'YXZ'; corpo.add(cab); var rosto = new T.Group(); rosto.position.y = -1.72; cab.add(rosto);
function sup(x, y) { var z = 2; for (var i = 0; i < 90; i++) { var d = corpoF(x, y, z); if (d < .001) break; z -= d * .8; } return z; }
function preso(x, y, fora) { var z = sup(x, y), h = .01, n = new T.Vector3(corpoF(x + h, y, z) - corpoF(x - h, y, z), corpoF(x, y + h, z) - corpoF(x, y - h, z), corpoF(x, y, z + h) - corpoF(x, y, z - h)).normalize(), g = new T.Group(); g.position.set(x, y, z).addScaledVector(n, fora); g.lookAt(g.position.x + n.x, g.position.y + n.y, g.position.z + n.z); rosto.add(g); return g; }
function gota(a, ra, rb) { var p = [], n = 14, i; for (i = 0; i <= n; i++) { var t = -Math.PI / 2 + i / n * Math.PI / 2; p.push(new T.Vector2(Math.cos(t) * ra, Math.sin(t) * ra)); } for (i = 1; i < 12; i++) p.push(new T.Vector2(ra + (rb - ra) * i / 12, a * i / 12)); for (i = 0; i <= n; i++) { t = i / n * Math.PI / 2; p.push(new T.Vector2(Math.max(1e-4, Math.cos(t) * rb), a + Math.sin(t) * rb)); } p[0].x = 1e-4; return new T.LatheGeometry(p, 28); }
var olhos = [-1, 1].map(function (s) { var g = preso(s * .4, 2.46, .012), e = new T.Group(); g.add(e); put(new T.SphereGeometry(1, 32, 22), 3, e).scale.set(.1, .12, .055); var w = put(new T.SphereGeometry(.036, 16, 12), 4, e); w.position.set(-.03, .045, .046); w.scale.z = .5;
  var f = put(new T.TorusGeometry(.092, .024, 10, 26, Math.PI), 3, g); f.position.set(0, -.035, .012); return { aberto: e, feliz: f }; });
var sobr = [-1, 1].map(function (s) { var g = preso(s * .41, 2.7, .02), b = new T.Group(); g.add(b); var m = put(gota(.13, .022, .022), 3, b); m.rotation.z = Math.PI / 2; m.position.x = .065; return { g: b, s: s }; });
function rr(w, h, k) { var S = new T.Shape(); S.moveTo(-w + k, -h); S.lineTo(w - k, -h); S.quadraticCurveTo(w, -h, w, -h + k); S.lineTo(w, h - k); S.quadraticCurveTo(w, h, w - k, h); S.lineTo(-w + k, h); S.quadraticCurveTo(-w, h, -w, h - k); S.lineTo(-w, -h + k); S.quadraticCurveTo(-w, -h, -w + k, -h); return S; }
[-1, 1].forEach(function (s) { var t = put(new T.ExtrudeGeometry(rr(.085, .12, .035), { depth: .08, bevelEnabled: false }), s < 0 ? 5 : 5.5, rosto); t.position.set(s * .093, 1.76, .93); t.rotation.x = .08; });
var nariz = put(new T.SphereGeometry(1, 32, 24), 6, rosto); nariz.position.set(0, 2.27, sup(.05, 2.27) - .01); nariz.scale.set(.18, .115, .12);
var boca = put(new T.SphereGeometry(1, 32, 24), 6, rosto); boca.position.set(0, 1.79, .86);

// braços: dois ossos por lado, resolvidos pela posição da mão
var OSSO = .55, braco = [-1, 1].map(function (s) { var a = new T.Group(), b = new T.Group(); corpo.add(a); corpo.add(b); put(gota(OSSO, .23, .19), 1.3, a); put(gota(OSSO, .19, .165), 1.3, b); var d = put(gota(.2, .062, .052), 1.3, b); d.position.y = OSSO + .05; return { a: a, b: b, d: d, s: s, o: new T.Vector3(s * .8, 1.46, .28) }; });
var EY = new T.Vector3(0, 1, 0), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), alvoM = new T.Vector3();
function resolve(b, m, dedo) { alvoM.set(m[0], m[1], m[2]); v1.copy(alvoM).sub(b.o); var d = Math.min(v1.length(), OSSO * 2 - .004); v1.normalize(); alvoM.copy(b.o).addScaledVector(v1, d);
  v2.set(b.s * 1, -.75, -.15); v2.addScaledVector(v1, -v2.dot(v1)).normalize(); var h = Math.sqrt(Math.max(0, OSSO * OSSO - d * d / 4)); v3.copy(b.o).addScaledVector(v1, d / 2).addScaledVector(v2, h);
  b.a.position.copy(b.o); b.a.quaternion.setFromUnitVectors(EY, v2.copy(v3).sub(b.o).normalize()); b.b.position.copy(v3); b.b.quaternion.setFromUnitVectors(EY, v2.copy(alvoM).sub(v3).normalize()); b.d.scale.setScalar(Math.max(.001, dedo)); b.d.visible = dedo > .02; }
var quad = put(new T.ExtrudeGeometry(rr(.17, .17, .035), { depth: .2, bevelEnabled: false }).translate(0, 0, -.1), 8, corpo);
var chao = put(new T.CircleGeometry(2.1, 64), 9, root); chao.rotation.x = -Math.PI / 2; chao.position.set(.1, 0, -.05);

// acessórios: cada cópia é montada uma vez e guardada; a cada quadro só muda de lugar
var ONDE = { corpo: corpo, cabeca: rosto, chao: root }, ID = { destaque: 8, principal: 8.3, claro: 5.2, tinta: 3, pelo: 1.3 }, guardados = {};
function parte(q, pai) { var no = new T.Group(), id = ID[q.cor], g = q.g || [0, 0, 0], p = q.p || [0, 0, 0]; pai.add(no); no.position.set(p[0], p[1], p[2]); no.rotation.set(g[0], g[1], g[2]);
  if (q.f === 'placa') put(new T.ExtrudeGeometry(new T.Shape(q.pts.map(function (v) { return new T.Vector2(v[0], v[1]); })), { depth: q.d, bevelEnabled: false }).translate(0, 0, -q.d / 2), id, no);
  else if (q.f === 'bola') put(new T.SphereGeometry(1, 24, 16), id, no).scale.set(q.r[0], q.r[1], q.r[2]);
  else q.pts.forEach(function (v, i) { put(new T.SphereGeometry(q.r, 14, 10), id, no).position.set(v[0], v[1], v[2]); if (!i) return; var a = new T.Vector3().fromArray(q.pts[i - 1]), d = new T.Vector3().fromArray(v).sub(a), m = put(new T.CylinderGeometry(q.r, q.r, d.length(), 14, 1, true), id, no); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(EY, d.normalize()); }); }
function acessorios(itens) { var n = {}; Object.keys(guardados).forEach(function (k) { if (guardados[k].parent) guardados[k].parent.remove(guardados[k]); });
  itens.forEach(function (q) { var k = q.n + '/' + q.onde + '/' + (n[q.n] = (n[q.n] || 0) + 1), no = guardados[k];
    if (!no) { no = guardados[k] = new T.Group(); P.ADERECOS[q.n].forEach(function (x) { parte(x, no); }); }
    ONDE[q.onde].add(no); no.position.set(q.p[0], q.p[1], q.p[2]); no.rotation.set(q.g[0], q.g[1], q.g[2]); no.scale.setScalar(q.e); }); }
function aplica(p, t) { acessorios(p.itens); var h = p.pulo[0], sq = p.achata[0]; root.rotation.y = eu.giro + p.giro[0]; root.position.x = -.36 * Math.cos(p.giro[0]);
  corpo.position.y = h + p.corpo[3]; corpo.rotation.set(p.corpo[0], p.corpo[2], p.corpo[1]); var w = 1 / Math.sqrt(sq), re = 1 + .006 * Math.sin(t * 1.6); corpo.scale.set(w, sq * re, w);
  uCab.value.set(p.cab[0], p.cab[1], p.cab[2]); cab.rotation.set(p.cab[1], p.cab[0], p.cab[2]);
  [p.peE, p.peD].forEach(function (q, i) { pes[i].position.set((i ? 1 : -1) * .56, h + q[0], .62 + q[1]); pes[i].rotation.x = q[2]; });
  resolve(braco[0], p.maoE, 0); resolve(braco[1], p.maoD, p.dedo[0]);
  quad.position.set(p.quad[0], p.quad[1], p.quad[2]); quad.scale.setScalar(Math.max(.001, p.quad[3])); quad.visible = p.quad[3] > .02; quad.rotation.z = p.quad[4];
  var pis = P.piscada(t), fz = p.feliz[0] > .5; olhos.forEach(function (o, i) { var fecha = !fz && p.pisca[i] > .7; o.aberto.visible = !fz && !fecha; o.feliz.visible = fz || fecha; o.feliz.rotation.z = fecha ? Math.PI : 0; o.feliz.position.y = fecha ? .045 : -.035; o.aberto.scale.set(Math.sqrt(p.olho[0]), p.olho[0] * pis * (1 - .9 * p.pisca[i]) * (1 - .7 * Math.min(1, p.feliz[0] * 2)), 1); });
  sobr.forEach(function (o, i) { var y = p.sobr[i], a = p.sobr[2 + i], m = lim((Math.abs(y) + Math.abs(a)) * 30); o.g.visible = m > .05; o.g.scale.setScalar(Math.max(.01, m)); o.g.position.y = y - .02; o.g.rotation.z = a * (i ? 1 : -1); });
  var bo = eu.boca === null ? p.boca[0] : eu.boca; boca.visible = bo > .03; boca.scale.set(.13 + .03 * bo, .06 + .15 * bo, .09); boca.position.y = 1.76 - .1 * bo;
  cauda.rotation.set(0, p.cauda[1], p.cauda[0]); var cs = 1 - .3 * lim(h); chao.scale.set(cs, .72 * cs, 1); }
eu.cena = cena; eu.cam = cam; eu.raiz = root; eu.rosto = rosto; eu.corpo = corpo; eu.modo = modo; eu.dist = dist; eu.aplica = aplica;
eu.destruir = function () { lixo.forEach(function (x) { x.dispose(); }); }; return eu; }

// ---------------------------------------------------------------- buffers e traço
function alvoB() { return new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, type: T.HalfFloatType, format: T.RGBAFormat }); }
/** Desenha figuras num renderizador. transparente troca a cada quadro. */
function tracador(r) {
var ra = alvoB(), rb = alvoB(), BW, BH;
var U = { tA: { value: ra.texture }, tB: { value: rb.texture }, R: { value: new T.Vector2() }, K: { value: 1 }, time: { value: 0 }, S0: { value: 0 }, S1: { value: 0 }, W: { value: 1 }, uT: { value: 0 }, c0: { value: new T.Vector4() }, c1: { value: new T.Vector4() }, ORA: { value: new T.Vector3(1, .57, .22) }, VIO: { value: new T.Vector3(.545, .36, .965) }, SOM: { value: new T.Vector3(.72, .66, .86) } };
var tela = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); tela.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, extensions: { derivatives: true }, blending: T.NoBlending, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FS })));

/** Quadro de w × h pontos com k pixels por ponto. vista: inclinacao (graus) e aproximar. */
function tamanho(f, w, h, k, fator, vista) { var nw = Math.max(2, Math.round(w * k)), nh = Math.max(2, Math.round(h * k)), cam = f.cam; vista = vista || {};
  if (nw !== BW || nh !== BH) { BW = nw; BH = nh; r.setPixelRatio(1); r.setSize(BW, BH, false); ra.setSize(BW, BH); rb.setSize(BW, BH); U.R.value.set(BW, BH); } cam.aspect = w / h;
  var d = Math.max(2.1, 2.42 / cam.aspect) / Math.tan(11 * Math.PI / 180), z = vista.aproximar || 1, sobe = vista.inclinacao === undefined ? .1 : Math.tan(Math.max(-5, Math.min(75, vista.inclinacao)) * Math.PI / 180), n = vista.inclinacao === undefined ? 1 : Math.sqrt(1.01 / (1 + sobe * sobe));
  f.dist.value = d / z; cam.position.set(0, 1.6 + d / z * n * sobe, d / z * n); cam.lookAt(0, 1.6, 0); cam.updateProjectionMatrix(); U.K.value = fator || Math.max(BH / 660 * Math.min(1, cam.aspect / 1.18), .45) * z; }
var pv = new T.Vector3(); function circ(cam, u, g, x, y, z, a, b) { pv.set(x, y, z); g.localToWorld(pv); var c = pv.clone().project(cam), e = pv.clone().add(new T.Vector3(a, 0, 0)).project(cam), f = pv.clone().add(new T.Vector3(0, b, 0)).project(cam); u.value.set((c.x + 1) / 2 * BW, (c.y + 1) / 2 * BH, (e.x - c.x) / 2 * BW, (f.y - c.y) / 2 * BH); }
function desenha(f) { f.cena.updateMatrixWorld(true); f.cam.updateMatrixWorld(); circ(f.cam, U.c0, f.rosto, 0, 2.26, .1, 1.0, .76); circ(f.cam, U.c1, f.corpo, 0, .95, 0, 1.16, 1.02);
  r.setClearColor(0, 0); f.modo.value = 0; r.setRenderTarget(ra); r.clear(); r.render(f.cena, f.cam); f.modo.value = 1; r.setRenderTarget(rb); r.clear(); r.render(f.cena, f.cam); r.setRenderTarget(null); r.render(tela, qc); }
return { U: U, tamanho: tamanho, desenha: desenha, destruir: function () { ra.dispose(); rb.dispose(); } }; }

// ---------------------------------------------------------------- castor vivo: um elemento da página, um renderizador
function CastorInteiro(alvo, op) {
op = op || {}; var transp = op.fundo === 'transparente', kFixo = op.escala || 0;
var r = new T.WebGLRenderer({ antialias: false, alpha: transp, premultipliedAlpha: true, preserveDrawingBuffer: !!op.preservar });
r.domElement.style.cssText = 'display:block;width:100%;height:100%'; alvo.appendChild(r.domElement);
var f = figura(op.giro), tr = tracador(r), U = tr.U; U.uT.value = transp ? 1 : 0;
function ajusta() { var w = alvo.clientWidth || 640, h = alvo.clientHeight || 600, k = kFixo || Math.min(Math.max(1.5, Math.min(2, raiz.devicePixelRatio || 1)), 1900 / w); tr.tamanho(f, w, h, k); }
var anim = ANIMACOES[op.animacao] ? op.animacao : 'parado', t0 = null, atual = null, vivo = true, ult = 0, id = 0, pose = P.pose;
function laco(ms) { id = raiz.requestAnimationFrame(laco); if (!vivo || ms - ult < 28) return; var dt = Math.min(.06, (ms - ult) / 1000); ult = ms; if (t0 === null) t0 = ms; var t = (ms - t0) / 1000, p = pose(anim, t);
  if (!atual) atual = p; else { var k = 1 - Math.exp(-dt * 16); atual.itens = p.itens; for (var n in p) if (n !== 'itens') for (var i = 0; i < p[n].length; i++) atual[n][i] += (p[n][i] - atual[n][i]) * k; }
  U.time.value = ms / 1000; U.W.value = Math.min(1, U.W.value + dt / .9); f.aplica(atual, ms / 1000); tr.desenha(f); }
var traco = TRACOS[qualTraco(op.traco)] ? qualTraco(op.traco) : 'castor'; U.S0.value = U.S1.value = TRACOS[traco].n;
var api = {
  animar: function (n) { if (!ANIMACOES[n]) throw new Error('Animação desconhecida: ' + n); anim = n; t0 = null; vivo = true; return api; },
  tracar: function (n, direto) { n = qualTraco(n); if (!TRACOS[n]) throw new Error('Traço desconhecido: ' + n); if (n !== traco || direto) { U.S0.value = direto ? TRACOS[n].n : TRACOS[traco].n; U.S1.value = TRACOS[n].n; U.W.value = direto ? 1 : 0; traco = n; } return api; },
  girar: function (a) { if (a === undefined) return f.giro; f.giro = a; return api; },
  boca: function (v) { f.boca = v; return api; },
  quadro: function (n, t) { vivo = false; U.W.value = 1; U.S0.value = U.S1.value; U.time.value = t; f.aplica(pose(n || anim, t), t); tr.desenha(f); atual = null; return api; },
  tocar: function () { vivo = true; return api; }, pausar: function () { vivo = false; return api; },
  dimensionar: function (w, h, k, fator) { tr.tamanho(f, w, h, k || 1, fator); return api; }, ajustar: function () { ajusta(); return api; },
  imagem: function () { tr.desenha(f); return r.domElement.toDataURL('image/png'); },
  destruir: function () { raiz.cancelAnimationFrame(id); raiz.removeEventListener('resize', ajusta); f.destruir(); tr.destruir(); r.dispose(); r.domElement.remove(); }
};
ajusta(); raiz.addEventListener('resize', ajusta); if (!op.manual) id = raiz.requestAnimationFrame(laco); return api;
}
CastorInteiro.TRACOS = TRACOS; CastorInteiro.ANIMACOES = ANIMACOES; raiz.CastorInteiro = CastorInteiro;

// ---------------------------------------------------------------- castor do catálogo: um renderizador para todos os canvas da página
var R = null, TR = null, cor = null;
/** Item no formato do motor 3D. ajuste(pose, t) muda a pose antes de desenhar e devolve o deslocamento lateral. No papel, o fundo é o do próprio traço; nos outros temas, o castor é recortado sobre a cor do tema. */
function item(id, anim, op, ajuste) {
  var CP = raiz.InteiroPaleta.temas.papel, C = raiz.InteiroPaleta.paleta(op.tema, op.cores), traco = qualTraco(op.traco), graus = op.giro === undefined || op.giro === '' ? -17 : Number(op.giro), v = Number(op.velocidade) || 1, num = function (x) { return x === undefined || x === '' ? undefined : Number(x); };
  if (!TRACOS[traco]) throw new Error('INTEIRO Castor: o traço "' + traco + '" não existe. Opções: ' + Object.keys(TRACOS).join(', ') + '.');
  var f = figura(graus * Math.PI / 180), papel = (op.tema || 'papel') === 'papel' && !(op.cores && op.cores.fundo);
  var o = { id: id, raiz: f.raiz, giro: graus, continuo: !ajuste, duracao: (ajuste ? 4 : ANIMACOES[anim].dur) / v, k: { op: op, C: C, padroes: {}, usadas: new Set(['destaque', 'principal']) }, pronto: Promise.resolve() };
  o.pronto = Promise.resolve(o);
  o.pose = function (t) { t = Math.max(0, t) * v; var p = P.pose(anim, t), dx = ajuste ? ajuste(p, t) : 0; f.aplica(p, t); f.raiz.position.x += dx || 0; return o; };
  o.pintar = function (canvas, t, vista) { var w = canvas.width, h = canvas.height; if (!w || !h) return;
    if (!R) { R = new T.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); TR = tracador(R); cor = new T.Color(); }
    var k = Math.min(2, Math.max(1, 900 / w)), U = TR.U, q = canvas.getContext('2d'), vazado = op.fundo === false || vista.fundo === false; f.giro = (vista.giro === undefined ? graus : vista.giro) * Math.PI / 180;
    var olhar = num(vista.inclinacao === undefined ? op.inclinacao : vista.inclinacao); TR.tamanho(f, w, h, k, 0, { inclinacao: olhar, aproximar: num(vista.aproximar) || num(op.aproximar) });
    U.uT.value = vazado || !papel ? 1 : 0; U.S0.value = U.S1.value = TRACOS[traco].n; U.W.value = 1; U.time.value = t * v; cor.set(C.destaque); if (C.destaque !== CP.destaque) U.ORA.value.set(cor.r, cor.g, cor.b); else U.ORA.value.set(1, .57, .22);
    cor.set(C.principal); if (C.principal !== CP.principal) { U.VIO.value.set(cor.r, cor.g, cor.b); U.SOM.value.set(.957, .945, .918).lerp(U.VIO.value, .45); } else { U.VIO.value.set(.545, .36, .965); U.SOM.value.set(.72, .66, .86); }
    o.pose(t); TR.desenha(f); q.clearRect(0, 0, w, h); if (!vazado && !papel) { q.fillStyle = C.fundo; q.fillRect(0, 0, w, h); } q.drawImage(R.domElement, 0, 0, w, h); };
  o.destruir = function () { f.destruir(); }; o.pose(0); return o; }
raiz.InteiroCastor = Object.freeze({ item: item, animacoes: Object.keys(ANIMACOES), tracos: Object.keys(TRACOS) });
})(typeof window === "undefined" ? globalThis : window);
