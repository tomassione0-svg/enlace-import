// Contenedor 3D de "Un solo equipo". WebGL2 directo, sin librerías. app.js lo pide recién cuando la sección está por aparecer.
// Al bajar la página gira y abre las puertas; también se arrastra. Si algo falla, vuelve la foto.
window.contenedor3d=async(caja,quieto)=>{
const foto=()=>{const t=caja.querySelector('template');caja.className='cf rv ve';caja.replaceChildren(t?t.content.cloneNode(true):'')};
const cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label',caja.dataset.alt);
const gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'low-power'});if(!gl)return foto();
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();muerto=1;foto()});let muerto=0;
try{
// ---- matrices (por columnas)
const por=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const res=(a,b)=>a.map((v,i)=>v-b[i]),cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pun=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],uni=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const mirar=(e,t)=>{const z=uni(res(e,t)),x=uni(cruz([0,1,0],z)),y=cruz(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-pun(x,e),-pun(y,e),-pun(z,e),1])};
const lente=(f,a,n,l)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(l+n)/(n-l),-1,0,0,2*l*n/(n-l),0])};
const plana=(s,n,l)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,2/(n-l),0,0,0,(l+n)/(n-l),1]);
const giro=(a,x,y,z)=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,x,y,z,1])};
// ---- mallas: posición 3, normal 3, color 3, textura 2, luz de ambiente 1
const lin=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
const NAR=lin('#D24A15'),NAR2=lin('#A93A10'),ACERO=lin('#B9B6B1'),MAD=lin('#7A5A3C'),GOMA=lin('#26221F'),CAR=lin('#C99C68');
const malla=()=>{const d=[];const q=(a,b,c,e,col,uv,ao=1)=>{const n=uni(cruz(res(b,a),res(c,a))),v=[a,b,c,e],A=Array.isArray(ao)?ao:[ao,ao,ao,ao];for(const i of[0,1,2,0,2,3])d.push(...v[i],...n,...col,...(uv?uv[i]:[-1,-1]),A[i])};
 // caja alineada; uv={x:[u0,v0,u1,v1],...} pone un dibujo en esa cara
 const caja=(x0,x1,y0,y1,z0,z1,col,uv={},ao=1)=>{const U=k=>uv[k]&&(([a,b,c,e])=>[[a,e],[c,e],[c,b],[a,b]])(uv[k]);
  q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col,U('x'),ao);q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col,U('X'),ao);
  q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col,U('z'),ao);q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col,U('Z'),ao);
  q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],col,U('y'),ao);q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col,0,ao)};
 const barra=(x,z,y0,y1,r,col)=>{for(let i=0;i<10;i++){const a=i/10*6.2832,b=(i+1)/10*6.2832,p=t=>[x+Math.cos(t)*r,z-Math.sin(t)*r],[ax,az]=p(a),[bx,bz]=p(b);q([ax,y0,az],[bx,y0,bz],[bx,y1,bz],[ax,y1,az],col)}};
 return{d,q,caja,barra}};
const L=3,H=2.6,A=1.22,sv=[0,0,1,888/2048];
const casco=malla();{const {q,caja:c}=casco;
 // chapas laterales con su ondulado
 const perfil=[];for(let x=-L+.12,k=0;x<L-.121;k++){const paso=[.09,.06,.09,.06][k%4];perfil.push([x,k%4===1||k%4===2?0:1]);x=Math.min(L-.12,x+paso)}perfil.push([L-.12,1]);
 const y0=.17,y1=H-.12,V=y=>(1-y/H)*sv[3],hondo=x=>.16+.84*Math.max(0,(x+.6)/3.6)**1.6;
 for(let i=0;i<perfil.length-1;i++){const [a,p]=perfil[i],[b,r]=perfil[i+1],za=A-.045+p*.025,zb=A-.045+r*.025,ua=(a+L)/(2*L),ub=(b+L)/(2*L);
  q([a,y0,za],[b,y0,zb],[b,y1,zb],[a,y1,za],NAR,[[ua,V(y0)],[ub,V(y0)],[ub,V(y1)],[ua,V(y1)]]);
  q([b,y0,-zb],[a,y0,-za],[a,y1,-za],[b,y1,-zb],NAR,[[1-ub,V(y0)],[1-ua,V(y0)],[1-ua,V(y1)],[1-ub,V(y1)]]);
  const o=[hondo(b),hondo(a),hondo(a),hondo(b)];q([b,y0,zb-.02],[a,y0,za-.02],[a,y1,za-.02],[b,y1,zb-.02],NAR2,0,o);q([a,y0,.02-za],[b,y0,.02-zb],[b,y1,.02-zb],[a,y1,.02-za],NAR2,0,[o[1],o[0],o[3],o[2]])}
 // techo ondulado, fondo y piso
 for(let i=0;i<perfil.length-1;i++){const [a,p]=perfil[i],[b,r]=perfil[i+1],ya=H-.06+p*.03,yb=H-.06+r*.03,z=A-.06;q([a,ya,z],[b,yb,z],[b,yb,-z],[a,ya,-z],NAR);q([b,yb-.02,z],[a,ya-.02,z],[a,ya-.02,-z],[b,yb-.02,-z],NAR2,0,.4)}
 c(-L+.02,-L+.08,.1,H-.1,-A+.1,A-.1,NAR);
 q([-L+.1,.175,A-.08],[L-.02,.175,A-.08],[L-.02,.175,-A+.08],[-L+.1,.175,-A+.08],MAD,0,[.15,.95,.95,.15]);
 // marco
 for(const z of[-1,1]){const a=z>0?A-.15:-A,b=z>0?A:-A+.15;c(-L,-L+.15,0,H,a,b,NAR2);c(L-.15,L,0,H,a,b,NAR2);c(-L+.1,L-.1,.03,.17,z>0?A-.07:-A,z>0?A:-A+.07,NAR2);c(-L+.1,L-.1,H-.13,H-.02,z>0?A-.07:-A,z>0?A:-A+.07,NAR2);
  for(const x of[-1,1])for(const y of[0,1]){const x0=x>0?L-.2:-L-.015,yy=y?H-.13:-.005;c(x0,x0+.215,yy,yy+.14,z>0?A-.185:-A-.015,z>0?A+.015:-A+.185,NAR2);
   const xm=x0+.107,zz=z>0?A+.017:-A-.017;c(xm-.045,xm+.045,yy+.045,yy+.095,Math.min(zz,zz-z*.01),Math.max(zz,zz-z*.01),GOMA)}}
 for(const x of[-1,1]){const x0=x>0?L-.13:-L,x1=x0+.13;c(x0,x1,.02,.175,-A+.1,A-.1,NAR2);c(x0,x1,H-.16,H-.01,-A+.1,A-.1,NAR2)}
 // cajas del fondo
 for(let k=0;k<4;k++){const x=-2.75+k*1.13,o=.18+k*.1;for(const z of[-1,1])for(const y of[0,1])c(x,x+1.08,.18+y*1.06,.18+y*1.06+1.03,z>0?.02:-1.09,z>0?1.09:-.02,CAR,{x:[.8,900/2048,1,1310/2048]},o)}
}
// puertas: el origen es la bisagra; s=1 va hacia +z
const puerta=s=>{const m=malla(),{caja:c,barra:b}=m,P=(x0,x1,y0,y1,a,e,col,uv)=>{const p=[a*s,e*s].sort((i,j)=>i-j);c(x0,x1,y0,y1,p[0],p[1],col,uv)};
 const u0=s<0?0:.18,uv=[u0,1424/2048,u0+.176,2040/2048];
 P(-.05,0,.19,H-.17,.03,1.195,NAR,{x:uv});P(-.055,.022,.19,.27,.03,1.195,NAR);P(-.055,.022,H-.25,H-.17,.03,1.195,NAR);P(-.055,.022,.19,H-.17,.03,.1,NAR);P(-.055,.022,.19,H-.17,1.115,1.195,NAR);
 P(-.06,.004,.19,H-.17,1.195,1.212,GOMA);P(-.06,.004,.175,.19,.03,1.2,GOMA);
 for(const z of[.42,.84]){b(.062,z*s,.1,H-.08,.021,ACERO);for(const y of[.3,.95,1.7,2.28])P(0,.088,y,y+.07,z-.045,z+.045,ACERO);P(.05,.1,.12,.17,z-.05,z+.05,ACERO);P(.05,.1,H-.15,H-.1,z-.05,z+.05,ACERO);P(.075,.1,1.12,1.165,z-.32,z+.03,ACERO)}
 for(const y of[.35,1,1.65,2.2])P(-.02,.035,y,y+.09,-.02,.09,NAR2);
 return m.d};
// cajas de adelante: una por rubro
const carton=i=>{const m=malla(),u=[i*.2,900/2048,(i+1)*.2,1310/2048],t=[.8,900/2048,1,1310/2048];m.caja(-1.05,0,0,1.03,-.535,.535,CAR,{x:u,z:t,Z:t,y:t});return m.d};
const piezas=[casco.d,puerta(-1),puerta(1),carton(0),carton(1),carton(2),carton(3)];
const suelo=(()=>{const m=malla();m.q([-9,0,8],[10,0,8],[10,0,-8],[-9,0,-8],[0,0,0]);return m.d})();piezas.push(suelo);
// ---- dibujos: logo del costado, cajas y puertas en una sola imagen
try{await Promise.all([document.fonts.load('750 100px Archivo'),document.fonts.load('600 60px "Instrument Sans"')])}catch(_){}
const tx=document.createElement('canvas');tx.width=tx.height=2048;const g=tx.getContext('2d');
const iso=document.querySelector('.nav .iso');
if(iso){const s=iso.cloneNode(true);s.setAttribute('xmlns','http://www.w3.org/2000/svg');s.setAttribute('width',780);s.setAttribute('height',528);const t=new XMLSerializer().serializeToString(s).replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi,'#ffffff').replace(/currentColor/g,'#ffffff');
 const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(t);try{await im.decode();g.drawImage(im,210,270,500,338)}catch(_){}}
g.fillStyle='#fff';g.textBaseline='alphabetic';g.font='750 270px Archivo, Arial Black, sans-serif';g.letterSpacing='-6px';g.fillText('enlace',770,500);g.font='600 92px "Instrument Sans", Arial, sans-serif';g.letterSpacing='0px';g.fillText('import',782,618);
const dib={ // íconos de 100 x 100, a trazo
 'Estética':'M50 10C54 36 64 46 90 50 64 54 54 64 50 90 46 64 36 54 10 50 36 46 46 36 50 10ZM82 12v18M73 21h18','Agro':'M50 94V44M50 60C24 60 14 44 14 24 38 24 50 38 50 60ZM50 46C50 26 62 10 86 10 86 34 74 46 50 46Z',
 'Minería':'M34 12C64 12 88 36 88 66 78 46 54 22 34 12ZM70 30 14 86','Energía':'M58 6 20 56H46L40 94 80 40H54Z'};
const lado=409.6;[...Object.keys(dib),''].forEach((n,i)=>{const x=i*lado,y=900,h=410;g.save();g.beginPath();g.rect(x,y,lado,h);g.clip();g.fillStyle='#cda06c';g.fillRect(x,y,lado,h);
 for(let k=0;k<90;k++){g.fillStyle=k%2?'#ffffff0d':'#5a34100b';g.fillRect(x+(k*73.7)%lado,y,2+k%3,h)}
 g.fillStyle='#e4c79c';g.fillRect(x,y+h/2-26-(n?152:0),lado,n?44:52);g.strokeStyle='#8a6234';g.lineWidth=7;g.strokeRect(x+2,y+2,lado-4,h-4);
 if(n){g.save();g.translate(x+lado/2-62,y+122);g.scale(1.24,1.24);g.strokeStyle='#3a2210';g.lineWidth=7;g.lineJoin=g.lineCap='round';g.stroke(new Path2D(dib[n]));g.restore();g.fillStyle='#3a2210';g.textAlign='center';g.font='700 66px "Instrument Sans", Arial, sans-serif';g.fillText(window.ENLACE?.cajas?.[n]||n,x+lado/2,y+338);g.textAlign='left'}
 g.restore()});
g.fillStyle='#ffffffe8';g.font='600 25px "Instrument Sans", Arial, sans-serif';g.fillText('ENLACE IMPORT',.18*2048+118,1424+92);
// ---- programas
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+s);gl.compileShader(h);gl.attachShader(p,h)}
 ['p','n','c','t','o'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
const pS=prog('in vec3 p;uniform mat4 S,M;void main(){gl_Position=S*M*vec4(p,1.);}','void main(){}');
const pL=prog(`in vec3 p,n,c;in vec2 t;in float o;uniform mat4 V,M,S;out vec3 P,N,C;out vec2 T;out float O;out vec4 Q;
void main(){vec4 w=M*vec4(p,1.);P=w.xyz;N=mat3(M)*n;C=c;T=t;O=o;Q=S*vec4(P+normalize(N)*.03,1.);gl_Position=V*w;}`,
`in vec3 P,N,C;in vec2 T;in float O;in vec4 Q;uniform vec3 E,D;uniform float piso;uniform vec2 R;uniform sampler2D F;uniform sampler2DShadow Z;out vec4 s;
float sombra(float r){vec3 q=Q.xyz*.5+.5;float a=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)a+=texture(Z,vec3(q.xy+vec2(i,j)*r/1024.,q.z-.0015));return a/25.;}
void main(){
 if(piso>.5){vec2 d=max(abs(P.xz)-vec2(2.85,1.1),0.);float k=length(d),b=.46*exp(-k*3.4)+.1*exp(-k*.95);float h=.2*(1.-sombra(2.2));float a=clamp(b+h,0.,.62)*smoothstep(8.,3.4,length(P.xz-vec2(.5,0.)));vec2 z=gl_FragCoord.xy/R;z=min(z,1.-z);a*=smoothstep(0.,.16,z.x)*smoothstep(0.,.12,z.y);s=vec4(vec3(.055,.035,.025)*a,a);return;}
 vec3 n=normalize(N),v=normalize(E-P),c=C;float pin=1.;if(T.x>=0.){vec4 t=texture(F,T);c=mix(c,pow(t.rgb/max(t.a,.001),vec3(2.2)),t.a);pin=1.-t.a*.6;}
 float l=max(dot(n,D),0.)*sombra(1.),m=.5+.5*n.y;
 vec3 amb=mix(vec3(.30,.25,.22),vec3(.52,.55,.61),m)*O*mix(.72,1.,smoothstep(0.,.9,P.y));
 vec3 x=c*(amb+vec3(.5,.47,.44)*max(dot(n,normalize(vec3(-.5,.25,-.8))),0.)*O+vec3(2.0,1.88,1.7)*l*mix(.35,1.,O));
 vec3 h=normalize(v+D);float f=pow(1.-max(dot(n,v),0.),4.);x+=(pow(max(dot(n,h),0.),46.)*.28*l+f*.13*O*m)*pin;
 x=x*(1.+x*.12)/(1.+x*.36);s=vec4(pow(x,vec3(1./2.2)),1.);}`);
const mallas=piezas.map(d=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);[3,3,3,2,1].reduce((o,n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,48,o*4);return o+n},0);return{a,n:d.length/12}});
const tf=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tf);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tx);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);tx.width=tx.height=1;
const ts=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,ts);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1024,1024);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,ts,0);gl.drawBuffers([gl.NONE]);
gl.enable(gl.DEPTH_TEST);
// ---- escena
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),suave=t=>t*t*(3-2*t),mez=(a,b,t)=>a+(b-a)*t;
const D=uni([.62,.86,.5]),S=por(plana(5.2,1,22),mirar(D.map((v,i)=>v*11+[.4,1,0][i]),[.4,1,0]));
let x=0,meta=0,gx=0,vel=0,corre=0,visto=false,ancho=0;
const pintar=()=>{if(muerto)return;const w=cv.clientWidth,h=cv.clientHeight,r=Math.min(devicePixelRatio||1,2),W=Math.round(w*r),K=Math.round(h*r);if(!W)return;if(cv.width!==W||cv.height!==K){cv.width=W;cv.height=K}
 const ab=suave(lim((x-.3)/.5)),gi=suave(lim(x/.85)),sal=suave(lim((x-.62)/.38));
 const M=[giro(0,0,0,0),giro(-ab*2.2,L,0,A-.02),giro(ab*2.25,L,0,-A+.02)];for(let i=0;i<4;i++)M.push(giro(0,2.86+sal*[.0,.2,.34,.12][i],.18+(i<2?1.06:0),i%2?-.555:.555));M.push(M[0]);
 // tamaño fijo: la cámara compensa el giro para que el contenedor cerrado ocupe siempre lo mismo que abierto
 const fv=.42,asp=w/h,ag=Math.min(1,Math.abs(gx)),base=Math.max(3.85/asp,2.35)/Math.tan(fv/2);
 const cam=(g,q,k,dis)=>{const n=mez(.68,1.06,g)+q,l=mez(.2,.24,g),c=[mez(0,1.3,g*(1-k)),mez(1.12,.88,g),0],e=[c[0]+Math.sin(n)*Math.cos(l)*dis,c[1]+Math.sin(l)*dis,Math.cos(n)*Math.cos(l)*dis];return{e,V:por(lente(fv,asp,1,60),mirar(e,c))}};
 const talla=V=>{let a=9,b=-9,c=9,d=-9;for(const X of[-L,L])for(const Y of[0,H])for(const Z of[-A,A]){const f=i=>V[i]*X+V[i+4]*Y+V[i+8]*Z+V[i+12],q=f(3),u=f(0)/q,v=f(1)/q;a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v)}return Math.sqrt((b-a)*(d-c))};
 const fin=talla(cam(1,0,0,base).V);let dis=base;for(let i=0;i<4;i++)dis*=talla(cam(gi,0,0,dis).V)/fin;
 const{e,V}=cam(gi,gx,ag,dis*(1+.3*suave(ag)));
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);gl.useProgram(pS.p);gl.uniformMatrix4fv(pS.u.S,false,S);
 mallas.forEach((m,i)=>{if(i===7)return;gl.uniformMatrix4fv(pS.u.M,false,M[i]);gl.bindVertexArray(m.a);gl.drawArrays(gl.TRIANGLES,0,m.n)});
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,K);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.CULL_FACE);
 gl.useProgram(pL.p);const u=pL.u;gl.uniformMatrix4fv(u.V,false,V);gl.uniformMatrix4fv(u.S,false,S);gl.uniform3fv(u.E,e);gl.uniform3fv(u.D,D);gl.uniform1i(u.F,0);gl.uniform1i(u.Z,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,ts);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tf);
 gl.uniform2f(u.R,W,K);gl.uniform1f(u.piso,1);gl.uniformMatrix4fv(u.M,false,M[7]);gl.depthMask(false);gl.bindVertexArray(mallas[7].a);gl.drawArrays(gl.TRIANGLES,0,6);gl.depthMask(true);gl.uniform1f(u.piso,0);
 mallas.forEach((m,i)=>{if(i===7)return;gl.uniformMatrix4fv(u.M,false,M[i]);gl.bindVertexArray(m.a);gl.drawArrays(gl.TRIANGLES,0,m.n)})};
// solo dibuja mientras algo se mueve
let agarrado=0,ax=0;let antes=0;const seguir=t=>{const dt=Math.min(50,Math.max(1,t-antes));antes=t;x+=(meta-x)*(1-Math.exp(-dt/110));if(!agarrado){gx+=vel;vel*=.93}const q=Math.abs(meta-x)<.001&&Math.abs(vel)<.0004;if(q){x=meta;vel=0;corre=0}pintar();if(!q)requestAnimationFrame(seguir)};
const andar=()=>{if(!corre&&visto){corre=1;antes=performance.now();requestAnimationFrame(seguir)}};
const medir=()=>{const b=caja.getBoundingClientRect(),h=innerHeight;meta=quieto?1:lim((h*.86-(b.top+b.height/2))/(h*.42));if(quieto)x=1;if(cv.clientWidth!==ancho||Math.abs(meta-x)>.001){ancho=cv.clientWidth;andar()}};
cv.addEventListener('pointerdown',e=>{agarrado=1;ax=e.clientX;vel=0;cv.setPointerCapture(e.pointerId);cv.classList.add('ag')});
cv.addEventListener('pointermove',e=>{if(!agarrado)return;const d=(ax-e.clientX)*.008;ax=e.clientX;gx+=d;vel=d*.6;caja.classList.add('girado');andar()});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>{agarrado=0;cv.classList.remove('ag');andar()});
caja.append(cv);new IntersectionObserver(s=>{visto=s[s.length-1].isIntersecting;if(visto){ancho=0;medir()}},{rootMargin:'100px'}).observe(caja);
addEventListener('scroll',medir,{passive:true});addEventListener('resize',()=>{ancho=0;medir()});
visto=true;medir();pintar();if(gl.getError())throw Error('gl');requestAnimationFrame(()=>caja.classList.add('listo3'));
caja.ver=(p,g=0)=>{x=meta=p;gx=g;pintar()};
}catch(err){console.warn('contenedor 3D:',err);muerto=1;foto()}
};
