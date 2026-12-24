// INTEIRO Objetos 3D — o traço. A mesma linguagem do castor, para qualquer objeto: uma linha só, do exato (gravura, à esquerda) ao solto (aquarela, à direita).
// A cena vira três imagens (cor chapada; normal e profundidade; linha de gravura e número da peça) e o desenho é decidido sobre elas.
// Só peças com contorno recebem traço. Tinta impressa, letras e telas passam intactas, para continuarem legíveis.
(function (g) {
  "use strict";
  const T = g.THREE, NOMES = ["inteiro", "linha", "nanquim", "esboco", "gravura", "hachura", "relevo", "pontos", "aquarela"], ESCALA = 4.2;

  const VERT = `uniform float uD,uS;varying vec3 vN,vP;varying float vD;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;
    vP=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz))*uS;vD=(-p.z-uD)*uS+10.;gl_Position=projectionMatrix*p;}`;
  const FRAG = `uniform float uM,uN,uR;varying vec3 vN,vP;varying float vD;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;gl_FragColor=uM<.5?vec4(n.xy,0.,vD):vec4(vP.y+uR*.16*vP.z*vP.z,vP.x,vP.z,uN);}`;
  const TELA = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
  const TRACO = `precision highp float;
uniform sampler2D tC,tA,tB;uniform vec2 R;uniform float K,time,S0,uT;uniform vec3 PAP,INK,ORA,SOM,VIO;varying vec2 vUv;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec4 A(vec2 p){vec4 a=texture2D(tA,p/R);if(a.w<.2)a.w=60.;return a;}
vec4 B(vec2 p){return texture2D(tB,p/R);}
vec4 C(vec2 p){return texture2D(tC,p/R);}
vec3 nor(vec4 a){return vec3(a.xy,sqrt(max(0.,1.-dot(a.xy,a.xy))));}
float ob(float i){return max(i,0.);}
// x: contorno entre peças; y: quinas da mesma peça
vec2 edge(vec2 p,float w){vec4 a=A(p);float i=ob(B(p).w);vec3 n=nor(a);float s=0.,k=0.;
 for(int j=0;j<16;j++){float t=float(j)*.3927;vec2 q=p+vec2(cos(t),sin(t))*w*(j-(j/2)*2==0?1.:.6);vec4 b=A(q);float o=ob(B(q).w);
  if(abs(i-o)>.5)s+=1.;else if(i>.5&&(abs(a.w-b.w)>.16||dot(n,nor(b))<.6))k+=1.;}
 return vec2(smoothstep(.06,.36,s/16.),smoothstep(.1,.42,k/16.));}
float occ(vec2 p,float d){float s=0.;for(int j=0;j<10;j++){float t=float(j)*2.4,q=(4.+float(j)*3.2)*K;float e=A(p+vec2(cos(t),sin(t))*q).w;s+=clamp((d-e)*3.5,0.,1.)*step(d-e,.9);}return s/10.;}
bool chao(float i){return i<-.5;}
float tone(vec2 p,vec4 a,vec4 b){if(chao(b.w))return mix(.3,1.,smoothstep(.3,.95,length(b.yz)));if(b.w<.5)return 1.;
 float l=dot(nor(a),normalize(vec3(-.55,.72,.62)))*.5+.5;l=smoothstep(.12,.98,l);return clamp(l*(1.-.55*occ(p,a.w)),0.,1.);}
float ln(float x,float w){float f=abs(fract(x)-.5)*2.;float a=fwidth(x)*2.;return 1.-smoothstep(w-a*.5,w+a*.5,1.-f);}
float eng(vec4 b,float t){float ph=chao(b.w)?b.z*8.:b.x*15.;float f=fwidth(ph)*K,w=clamp((1.-t)*1.12-.06,0.,.93);w*=clamp(f/.05,0.,1.);return ln(ph,w)*smoothstep(0.,.07,w)*(1.-smoothstep(.45,.8,fwidth(ph)));}
float hat(vec2 p,vec4 a,float t){vec2 q=p/K+a.xy*5.;q+=vec2(ns(q*.03),ns(q*.03+9.))*7.;float o=0.,m=.75+.35*ns(p/K*.12);
 for(int j=0;j<4;j++){float an=j==0?.72:j==1?-.62:j==2?1.35:.1;float th=j==0?.80:j==1?.58:j==2?.38:.22;vec2 d=vec2(cos(an),sin(an));float br=ns(vec2(dot(q,d)*.02+float(j)*7.,floor(dot(q,vec2(-d.y,d.x))/5.2)));
  float g=smoothstep(th+.05,th-.09,t+(br-.5)*.2);o=max(o,ln(dot(q,vec2(-d.y,d.x))/5.2,.26*m*g)*step(.02,g));}return o;}
float dots(vec2 p,float t){float o=0.;for(int l=0;l<2;l++){float c=(l==0?5.2:3.9)*K;vec2 g=p/c+float(l)*17.3,i=floor(g);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=i+vec2(x,y);vec2 j=vec2(h1(n+3.1),h1(n+8.7));float r=(l==0?.5:.4)*sqrt(clamp(1.-t,0.,1.))*(.72+.5*h1(n));if(h1(n+1.7)<(1.-t)*(l==0?1.5:.9)){float d=length(g-n-.18-.64*j);o=max(o,1.-smoothstep(r-.16,r+.1,d));}}}return o;}
vec2 wob(vec2 p,float a,float sd,float f){vec2 q=p/K*f;return p+(vec2(fb(q+sd),fb(q+sd+31.))-.5)*a*K;}
vec3 wash(vec2 p,vec3 c,vec4 a,vec4 b,float t){float n=fb(p/K*.011),gr=fb(p/K*.35);if(chao(b.w))return mix(SOM,PAP,smoothstep(.3,1.,t+(n-.5)*.4));
 float pig=smoothstep(.62,.5,t+(n-.5)*.35)*.5+smoothstep(.36,.26,t+(n-.5)*.3)*.5;c*=mix(vec3(1.),vec3(.66,.58,.70),pig);
 return mix(c,vec3(1.),.16*smoothstep(.55,.95,n)*smoothstep(.2,.5,lum(c)))*(.96+.07*gr);}
// tinta clara sobre papel escuro desenha a luz; tinta escura sobre papel claro desenha a sombra
float risca(vec3 c,float t){float l=lum(c);return lum(INK)>lum(PAP)?1.-t*(.4+.5*l):t*(.42+.58*l);}
bool viva(vec3 c){return distance(c,ORA)<.16||distance(c,VIO)<.16;}
void main(){vec2 p=vUv*R;vec4 a=A(p),b=B(p),f=C(p);float s=S0,m=a.z,t=tone(p,a,b),al=0.;vec3 pap=PAP,ink=INK;
 if(s>5.5&&s<6.5){pap=vec3(.048,.052,.072);ink=vec3(.957,.945,.918);}
 bool peca=b.w>.5;vec3 c=f.a>.004?f.rgb/f.a:pap;float cob=f.a;
 float an=dot(p-R*.5,normalize(vec2(1.,-.55)))/(R.y*.42);float g=smoothstep(-.95,.85,an);
 vec3 o=pap;vec2 e=vec2(0.);float tr=0.;
 // letras e telas: a cor original, sem gravura por cima
 float limpo=peca?clamp(m,0.,1.):0.;
 if(s<.5){e=edge(wob(p,5.*g*g,2.,.03),(1.1+2.6*g*(.5+.8*fb(p/K*.03)))*K);
  if(peca){vec3 w=wash(p,c,a,b,t);float exato=1.-smoothstep(.2,.72,g);o=mix(w,mix(pap,c,.34),exato*(viva(c)?.55:1.));
   float r=risca(c,t);tr=max(eng(b,r)*(1.-smoothstep(.34,.66,g)),hat(p,a,r+.06)*smoothstep(.3,.5,g)*(1.-smoothstep(.62,.88,g)*.85))*.92;}
  else if(chao(b.w)){o=mix(pap,wash(p,c,a,b,t),smoothstep(.3,.72,g));tr=hat(p,a,t+.12)*(1.-smoothstep(.3,.6,g))*.7;cob=0.;}
  e.y*=.62;}
 else if(s<1.5){e=edge(p,1.9*K);if(peca&&viva(c))o=c;e.y*=.55;}
 else if(s<2.5){e=edge(wob(p,3.5,2.,.05),(1.5+3.2*(1.-t))*K);if(peca){if(viva(c))o=c;float dr=ns(vec2(dot(p,vec2(.8,.6))/K*.35,dot(p,vec2(-.6,.8))/K*.025));tr=smoothstep(.015,-.015,risca(c,t)-.36-(dr-.5)*.22)*(viva(c)?.0:1.);}else if(chao(b.w))tr=smoothstep(.02,-.02,t-.5-(fb(p/K*.05)-.5)*.5);cob=peca?cob:0.;}
 else if(s<3.5){ink=mix(INK,PAP,.12);for(int j=0;j<3;j++){float v=float(j);vec2 w=edge(wob(p,6.+5.*v,v*13.+mod(floor(time*4.),4.)*3.7,.016+.006*v),.95*K);e=max(e,w*(.95-.2*v)*(.5+.75*ns(p/K*.09+v*5.)));}e.y*=.6;
  if(peca){vec2 q=p/K;tr=ln((q.x*.72+q.y*.7+ns(q*.03)*8.)/5.5,.3)*smoothstep(.7,.38,risca(c,t))*(.35+.5*ns(q*.1));if(viva(c))o=mix(pap,c,.45+.55*smoothstep(.2,.6,ns(vec2(q.x*.7+q.y*.7,q.y*.03-q.x*.03)*.6)));}}
 else if(s<4.5){e=edge(p,1.5*K);if(peca){if(viva(c))o=mix(pap,c,.8);tr=eng(b,risca(c,t));}else if(chao(b.w)){tr=eng(b,t);cob=0.;}}
 else if(s<5.5){e=edge(wob(p,2.5,3.,.04),1.4*K);e.y*=.6;if(peca){if(viva(c))o=mix(pap,c,.8);tr=hat(p,a,risca(c,t));}else if(chao(b.w)){tr=hat(p,a,t+.1);cob=0.;}}
 else if(s<6.5){e=edge(p,1.3*K);if(peca){float h=a.w*11.,w=fwidth(h),h5=h/5.,w5=fwidth(h5);tr=max((1.-smoothstep(.6*w,1.7*w,abs(fract(h+.5)-.5)))*step(w,.8)*.5,(1.-smoothstep(w5,2.4*w5,abs(fract(h5+.5)-.5)))*step(w5,.4));if(viva(c))o=mix(pap,c,.85);ink=mix(vec3(.66,.55,.98),ink,smoothstep(.2,.9,t));}}
 else if(s<7.5){e=edge(p,1.6*K);if(peca){if(viva(c))o=mix(pap,c,.75);tr=dots(p,risca(c,t)*1.02);}else if(chao(b.w)){tr=dots(p,t);cob=0.;}}
 else{e=edge(wob(p,7.,9.,.02),.9*K)*(.35+.6*ns(p/K*.05));e.y*=.4;if(peca)o=wash(p,c,a,b,t);else if(chao(b.w)){o=wash(p,c,a,b,t);cob=0.;}}
 tr*=1.-limpo;o=mix(o,c,limpo);
 if(peca)o=mix(o,ink,tr);else if(chao(b.w)){o=mix(o,ink,tr);o=mix(o,c,f.a);al=max(clamp(length(o-pap)*1.6,0.,1.),f.a);}else{o=mix(pap,c,f.a);al=f.a;}
 float li=max(e.x,e.y*(1.-limpo));vec3 tinta=s<.5?ink:ink;o=mix(o,tinta,li);
 al=peca?1.:max(al,li);
 if(uT>.5){if(!peca&&al>.01&&al<1.)o=clamp((o-pap*(1.-al))/al,0.,1.);gl_FragColor=vec4(o*al,al);}else gl_FragColor=vec4(o,1.);}`;

  let RT = null, quad, cenaQ, camQ, U, mascara, M = { value: 0 }, D = { value: 10 }, S = { value: 1 };
  function preparar() {
    const alvo = (tipo) => new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, type: tipo, format: T.RGBAFormat });
    RT = { c: alvo(T.UnsignedByteType), a: alvo(T.HalfFloatType), b: alvo(T.HalfFloatType) }; RT.c.texture.minFilter = RT.c.texture.magFilter = T.LinearFilter;
    U = { tC: { value: RT.c.texture }, tA: { value: RT.a.texture }, tB: { value: RT.b.texture }, R: { value: new T.Vector2() }, K: { value: 1 }, time: { value: 0 }, S0: { value: 0 }, uT: { value: 0 }, PAP: { value: new T.Color() }, INK: { value: new T.Color() }, ORA: { value: new T.Color() }, VIO: { value: new T.Color() }, SOM: { value: new T.Color() } };
    cenaQ = new T.Scene(); camQ = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, extensions: { derivatives: true }, blending: T.NoBlending, depthTest: false, vertexShader: TELA, fragmentShader: TRACO })); cenaQ.add(quad);
    // Marca onde há letra ou tela: soma 1 no terceiro canal da imagem de normais, sem mexer no resto.
    mascara = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.FrontSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "void main(){gl_FragColor=vec4(0.,0.,1.,0.);}" });
  }
  /** Separa as malhas do objeto por papel no desenho. Feito uma vez: as peças não mudam depois de montadas. */
  function separar(o) {
    if (o.tracadas) return o.tracadas; const v = { pecas: [], cascas: [], outras: [], telas: [] }; let n = 0;
    o.raiz.traverse((m) => {
      if (!m.isMesh && !m.isLine && !m.isPoints) return; if (m.userData.casca) return v.cascas.push(m);
      const vidro = m.material.transparent && m.material.opacity < 1; if (m.userData.tela) return v.telas.push(m);
      if (vidro || !m.children.some((x) => x.userData.casca)) return v.outras.push(m);
      const redonda = !/Box|Extrude|Plane|Shape/.test(m.geometry.type), mat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: VERT, fragmentShader: FRAG, uniforms: { uM: M, uD: D, uS: S, uN: { value: ++n }, uR: { value: redonda ? 1 : 0 } } }); o.k.lixo.push(mat); v.pecas.push([m, mat]);
    });
    if (!o.k.semChao) { const G = new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2), mat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: VERT.replace("*uS;vD", ";vD").replace("position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz))", "position"), fragmentShader: FRAG.replace("vP.y+uR*.16*vP.z*vP.z", "0."), uniforms: { uM: M, uD: D, uS: S, uN: { value: -1 }, uR: { value: 0 } } }); v.chao = new T.Mesh(G, mat); o.k.lixo.push(G, mat); const z = o.tamanho; v.chao.position.set(o.centro.x + 0.03 * z.x, o.centro.y - z.y / 2 - 0.002 * z.y, o.centro.z); v.chao.scale.set(Math.max(z.x * 0.62, z.y * 0.34), 1, Math.max(z.z * 0.66, z.x * 0.24, z.y * 0.2)); }
    return (o.tracadas = v);
  }
  const some = (l) => l.map((m) => { const x = m.visible; m.visible = false; return x; }), volta = (l, x) => l.forEach((m, i) => { m.visible = x[i]; });
  /** Uma malha escondida esconde os filhos; para tirar só ela do quadro, troca o material por um que não pinta. */
  const nada = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const veste = (l, mat) => l.map((m) => { const x = m.material; m.material = mat; return x; }), despe = (l, x) => l.forEach((m, i) => { m.material = x[i]; });

  /** Desenha a cena já montada no renderizador R, com o traço pedido. */
  function pintar(R, cena, cam, o, { traco, luzes: [amb, sol], dist, alt, t, vazado }) {
    if (!RT) preparar(); const v = separar(o), s = R.getSize(new T.Vector2()), C = o.k.C, w = s.x, h = s.y;
    if (RT.c.width !== w || RT.c.height !== h) { RT.c.setSize(w, h); RT.a.setSize(w, h); RT.b.setSize(w, h); }
    U.R.value.set(w, h); U.K.value = Math.max((h / 660) * Math.min(1, cam.aspect / 1.18), 0.45); U.time.value = t; U.S0.value = NOMES.indexOf(traco); U.uT.value = vazado ? 1 : 0; D.value = dist; S.value = ESCALA / alt;
    U.PAP.value.set(C.fundo); U.INK.value.set(C.contorno); U.ORA.value.set(C.destaque); U.VIO.value.set(C.principal); U.SOM.value.set(C.fundo).lerp(U.VIO.value, 0.36);
    const ia = amb.intensity, is = sol.intensity, vc = some(v.cascas); amb.intensity = 1; sol.intensity = 0;
    R.setClearColor(0, 0); R.setRenderTarget(RT.c); R.clear(); R.render(cena, cam); amb.intensity = ia; sol.intensity = is;
    const malhas = v.pecas.map((p) => p[0]), antes = malhas.map((m) => m.material), mo = veste(v.outras, nada); v.pecas.forEach(([m, mat]) => { m.material = mat; }); if (v.chao) o.raiz.add(v.chao);
    M.value = 0; const mt = veste(v.telas, mascara); R.setRenderTarget(RT.a); R.clear(); R.render(cena, cam);
    M.value = 1; veste(v.telas, nada); R.setRenderTarget(RT.b); R.clear(); R.render(cena, cam);
    if (v.chao) o.raiz.remove(v.chao); despe(malhas, antes); despe(v.outras, mo); despe(v.telas, mt); volta(v.cascas, vc);
    R.setRenderTarget(null); R.render(cenaQ, camQ);
  }
  g.InteiroTraco3D = Object.freeze({ nomes: NOMES, pintar });
})(typeof window === "undefined" ? globalThis : window);
