// Materials: façades, ground, sea, sky, stone. Everything is drawn by formula, no photographs.
import * as THREE from 'three';
import { GLSL } from './styles.js';
export const U = { night: { value: 0 }, time: { value: 0 }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color(1, 1, 1) }, hor: { value: new THREE.Color() }, zen: { value: new THREE.Color() }, src: { value: 0 }, wet: { value: 0 }, grey: { value: 0 }, cov: { value: .45 }, haze: { value: 0 }, style: { value: 0 }, pal: { value: 0 } };
const NOISE = /* glsl */`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
const patch = (m, key, vtx, vmain, frag, main, after = '') => { m.onBeforeCompile = s => { Object.assign(s.uniforms, { uNight: U.night, uTime: U.time, uSrc: U.src, uStyle: U.style, uPal: U.pal, uWet: U.wet });
    s.vertexShader = vtx + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vmain);
    s.fragmentShader = 'uniform float uNight,uTime,uSrc,uStyle,uPal,uWet;\n' + NOISE + frag + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat xR=roughness;vec3 xE=vec3(0.);\n' + main).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=xR;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=xE;' + after); }; m.customProgramCacheKey = () => key; return m; };

// ---------------------------------------------------------------- façades
const FV = GLSL + '\nattribute vec4 fa;attribute vec2 fb;uniform float uStyle;\n', FM = 'float W0=fa.z,H1=capH(fa.w,floor(mod(fb.x+.01,16.)+.2),fb.y,uStyle);if(position.y>.01)transformed.y=H1-(fa.w-position.y);';
export const facadeDepth = () => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uStyle = U.style; s.vertexShader = FV + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + FM); }; return m; };
const TOONF = /* glsl */`
float panes(vec2 q,vec2 h,vec2 n,float e){ vec2 c=(q/h*.5+.5)*n; vec2 d=abs(fract(c+.5)-.5)/n*h*2.; float in1=step(max(abs(q.x)-h.x,abs(q.y)-h.y),-.09); return in1*(1.-smoothstep(.035,.035+e,min(d.x,d.y)))+(1.-in1); }
vec3 toonWall(vec2 p,float W,float H,float sd,float st,vec3 w0,float roof,inout float xR,inout vec3 xE){
  float k=floor(sd*4096.+.5); int P=int(uPal+.5)*8; int a=int(mod(k,8.)),b=int(mod(floor(k/8.),8.)); if(a==b)b=(b+3)%8; vec3 A=TP[P+a],B=TP[P+b],T=TT[int(uPal+.5)]; float ds=H>21.?5.+mod(floor(k/64.),2.):mod(floor(k/64.),5.); vec3 white=vec3(.93,.89,.82);
  if(st>5.5)A=mix(A,vec3(.9,.78,.6),.5); if(H>21.)A=mix(A,ds>5.5?vec3(.09,.2,.31):vec3(.62,.36,.2),.62);
  if(roof>.5)return mix(mix(B,vec3(.55,.52,.48),.2),white,.22);
  float px=max(fwidth(p.x),fwidth(p.y)),far=smoothstep(.3,1.1,px),e=px*.8; float gh=3.9,bw=ds==3.?4.2:3.3; float n=max(1.,floor(W/bw)),cw=W/n,ix=floor(p.x/cw),fx=(fract(p.x/cw)-.5)*cw,a1=abs(fx); xR=.62;
  float up=(p.y-gh)/3.15,iy=floor(up),fy=fract(up)*3.15,top=H-.95; vec3 c=A*(.93+.1*vn(p*.45+sd*30.)); vec3 lt=vec3(0.); vec2 q=vec2(fx,fy-1.6); float r=h21(vec2(ix+sd*91.,iy+sd*37.));
  float edge=min(p.x,W-p.x); bool wall=p.y>gh&&up<floor((top-gh)/3.15+.12);
  vec3 g=mix(vec3(.045,.085,.12),vec3(.2,.31,.37),clamp(q.y*.45+.5,0.,1.)); g=mix(g,vec3(.62,.6,.54),step(.55,h11(r*9.))*step(.28,abs(q.x))*.5); g=mix(g,vec3(.5,.66,.74),.4*smoothstep(.35,.6,fract((p.x-p.y)*.11+sd*7.))*smoothstep(.95,.6,fract((p.x-p.y)*.11+sd*7.)));
  if(wall){ float w=0.,f=0.,m=0.; vec3 fr=vec3(.16,.18,.2);
    if(ds==0.){ if(edge<.75||p.y>top-.5)c=B; else { vec3 tl=mix(A,vec3(.42,.16,.11),.45); vec2 t=abs(fract(vec2(p.x/1.1,p.y/1.05))-.5); c=tl*(.92+.14*h21(floor(vec2(p.x/1.1,p.y/1.05))+sd*9.))*(1.-.22*smoothstep(.46,.49,max(t.x,t.y))*(1.-far)); } vec2 h=vec2(.95,.98); vec2 d=abs(q)-h; w=smoothstep(e,-e,max(d.x,d.y)); f=smoothstep(.12+e,.12-e,max(d.x,d.y)); m=panes(q,h,vec2(2.,2.),e); }
    else if(ds==1.){ vec2 h=vec2(.66,.98),d=abs(q)-h; w=smoothstep(e,-e,max(d.x,d.y)); m=panes(q,h,vec2(2.,3.),e); f=smoothstep(.1+e,.1-e,max(d.x,d.y)); float si=step(a1,.92)*(smoothstep(.12+e,.12-e,abs(q.y+1.1))+smoothstep(.13+e,.13-e,abs(q.y-1.12))); c=mix(c,white,clamp(si,0.,1.)); fr=white*.95; }
    else if(ds==2.){ vec2 h=vec2(cw*.5-.42,1.12),d=abs(q)-h; float rc=smoothstep(.0+e,.0-e,max(d.x,d.y)); c=mix(c,A*.42,rc); c=mix(c,A*.72,rc*step(q.x,-h.x+.28)); h=vec2(min(h.x-.3,1.15),.92); d=abs(q-vec2(.08,-.04))-h; w=smoothstep(e,-e,max(d.x,d.y)); f=smoothstep(.07+e,.07-e,max(d.x,d.y)); m=panes(q-vec2(.08,-.04),h,vec2(2.,2.),e); fr=vec3(.2,.21,.23); }
    else if(ds==3.){ vec2 h=vec2(cw*.5-.38,.86),d=abs(q)-h; w=smoothstep(e,-e,max(d.x,d.y)); f=smoothstep(.1+e,.1-e,max(d.x,d.y)); m=panes(q,h,vec2(5.,2.),e); c=mix(c,mix(A,white,.75),step(fy,.52)*.9); fr=vec3(.75,.74,.7); }
    else if(ds==4.){ float hh=.72+sqrt(max(0.,.4-a1*a1*.9)); w=smoothstep(.68+e,.68-e,a1)*smoothstep(-.98-e,-.98+e,q.y)*smoothstep(hh+e,hh-e,q.y); f=smoothstep(.9+e,.9-e,a1)*smoothstep(-1.2-e,-1.2+e,q.y)*smoothstep(hh+.22+e,hh+.22-e,q.y); m=max(smoothstep(.05+e,.03,a1),smoothstep(.05+e,.03,abs(q.y-.35))); fr=white; }
    else if(ds==5.){ float lv=fract(p.y/.78); c=mix(mix(A,white,.62),A*.92,step(.42,lv)); c*=1.-.3*smoothstep(.9,1.,lv); float bay2=step(.5,mod(ix,3.)); vec2 h=vec2(cw*.5-.2,.62),d=abs(q)-h; w=bay2*smoothstep(e,-e,max(d.x,d.y)); m=panes(q,h,vec2(3.,1.),e); f=w; }
    else { float pier=smoothstep(.24+e,.24-e,cw*.5-a1); c=mix(A*.8,A*1.9+.03,pier); vec2 h=vec2(cw*.5-.24,1.12),d=abs(q)-h; w=smoothstep(e,-e,max(d.x,d.y)); m=panes(q,h,vec2(3.,2.),e); f=w; fr=A*1.3; g=mix(g,vec3(.12,.3,.44),.5); }
    c=mix(c,fr,f); float lit=step(1.-.5*uNight,h11(r*57.+3.)); g=mix(g,g*.55,smoothstep(.55,.95,q.y)*.7); c=mix(c,mix(g,fr,m),w); xR=mix(xR,.12,w*(1.-m)); lt+=w*(1.-m)*lit*vec3(1.,.78,.42)*uNight*.8;
  } else if(p.y<=gh){ c=B*(.94+.08*vn(p*.6)); float sw=cw*.5-.3; float dr=step(.66,h21(vec2(ix*3.1+sd*17.,5.))); vec2 qg=vec2(fx,p.y-1.72),h=vec2(sw,1.25),d=abs(qg)-h; float op=smoothstep(e,-e,max(d.x,d.y)); float ro=step(h21(vec2(ix*5.3,sd*77.)),.22); vec3 gl=mix(vec3(.06,.09,.11),vec3(.2,.27,.3),clamp(qg.y*.4+.5,0.,1.)); vec2 gd=vec2(floor(fx*4.+ix*31.),floor(p.y/.5)); vec3 good=.5+.5*cos(6.283*(h21(gd+sd*50.)+vec3(0.,.33,.67))); gl=mix(gl,mix(good,vec3(.8),.3)*.45,step(.15,fract(p.y/.5))*step(fract(p.y/.5),.7)*step(p.y,2.3)*.65*(1.-far)); float m=panes(qg,h,vec2(3.,2.),e); vec3 sh=vec3(.5,.51,.5)*(.78+.3*step(.5,fract(p.y*6.5))); vec3 dk=mix(vec3(.17,.18,.2),white,step(.5,h11(sd*5.))); c=mix(c,mix(mix(gl,dk,m),sh,ro),op); vec3 door=mix(vec3(.42,.22,.1),A*.7,.3)*(.8+.3*step(.1,abs(fract(fx*1.4)-.5))); c=mix(c,door,dr*step(a1,.8)*step(p.y,2.75)); xR=mix(xR,.14,op*(1.-ro)*(1.-dr*step(a1,.8))); lt+=op*(1.-ro)*(1.-m)*(1.-dr*step(a1,.8))*vec3(1.,.82,.5)*uNight*.7; c=mix(c,B*.55,step(p.y,.42)*(1.-dr*step(a1,.8))); }
  c=mix(c,mix(B,T,ds<1.?0.:.8),smoothstep(.2+e,.2-e,abs(p.y-gh-.02))); if(H<21.)c=mix(c,mix(B,T,.55),step(top+.1,p.y)); if(W>5.&&ds==1.)c=mix(c,white,smoothstep(.3+e,.3-e,edge)*step(gh,p.y)*step(.5,fract(p.y/.9))*.9);
  c*=mix(.72,1.,smoothstep(0.,2.4,p.y))*mix(.95,1.05,clamp(p.y/max(H,8.),0.,1.)); xE+=lt; return c; }
`;
export const facade = () => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, side: THREE.DoubleSide, envMapIntensity: .55 }), 'facade',
  FV + 'varying vec4 vA;varying vec2 vB;varying vec3 vW;\n', FM + 'vA=vec4(fa.x,W0<0.?0.:transformed.y,fa.z,H1);vB=fb;vW=(modelMatrix*vec4(transformed,1.)).xyz;',
  GLSL + 'varying vec4 vA;varying vec2 vB;varying vec3 vW;\n' + TOONF, /* glsl */`
{ float st=floor(mod(vB.x+.01,16.)+.2), sd=floor(vB.y*4096.+.5)/4096., src=floor(vB.x/16.+.01); vec3 wall=diffuseColor.rgb; if(uStyle>1.5){ diffuseColor.rgb=toonWall(vA.xy,floor(vA.z*50.+.5)/50.,floor(vA.w*50.+.5)/50.,sd,st,wall,step(vA.z,-.5),xR,xE); } else { float cls=step(.5,uStyle); if(cls>.5){ if(st<4.)st=sd<.62?1.:0.; vec3 oc=mix(vec3(.62,.42,.20),vec3(.74,.56,.33),h11(sd*31.)); oc=mix(oc,vec3(.62,.40,.30),step(.86,h11(sd*77.))); wall=mix(wall*.9,oc,.72); }
  vec2 p=vA.xy; float W=floor(vA.z*50.+.5)/50.,H=floor(vA.w*50.+.5)/50.;
  if(W<0.){ float n=vn(vW.xz*.6)*.5+vn(vW.xz*3.)*.3; diffuseColor.rgb=mix(wall,vec3(.6,.57,.51),.35+.4*h11(sd*5.))*(.74+n*.55)*(.82+.3*h11(sd*23.)); xR=.97; }
  else { float px=max(fwidth(p.x),fwidth(p.y)); float far=smoothstep(.22,.9,px);
    float gh=st<1.5?4.1:3.7; float bw=st==1.?2.9:st==3.?3.4:st==4.?3.6:3.1; bw+=h11(sd*7.)*.7; float n=max(1.,floor(W/bw)); float cw=W/n; float ix=floor(p.x/cw); float fx=(fract(p.x/cw)-.5)*cw;
    float up=(p.y-gh)/3.15; float iy=floor(up); float fy=fract(up)*3.15; float r=h21(vec2(ix+sd*91.,iy+sd*37.)), rc=h21(vec2(ix*3.1+sd*17.,5.));
    float stain=fbm(vec2(p.x*.35+sd*40.,p.y*.08))*.55+vn(vec2(p.x*1.7+sd*9.,p.y*.22))*.45; vec3 c=wall*(.8+.32*stain); c*=mix(vec3(1.),vec3(.8,.76,.68),smoothstep(.55,.85,stain)*(st<2.5?.55:.25));
    vec3 glass=mix(vec3(.05,.075,.09),vec3(.12,.17,.2),h11(r*9.)); vec3 avg=c; float top=H-.95;
    if(st==6.){ c*=.85+.15*step(.5,fract(p.x*3.)); }
    else if(st==7.||st==8.){ float k=smoothstep(.03,.0,abs(fract(p.y/.62)-.5)-.47); c*=1.-.12*k*(1.-far); float a=abs(fx); float w=.45; float y=p.y-2.2; float in1=step(a,w)*step(0.,y)*step(y,3.2+sqrt(max(0.,w*w-a*a))*1.5); c=mix(c,glass,in1*(1.-far)); xR=mix(xR,.3,in1*(1.-far)); xE+=in1*vec3(1.,.72,.35)*uNight*.7*(1.-far); }
    else if(p.y>gh&&up<floor((top-gh)/3.15+.12)){
      bool shut=st<1.5||(st==2.&&sd<.35); float ww=st==1.?.55:st==3.?1.05:shut?.6:.8; float y0=st==1.?.35:shut?.7:.95,y1=2.45; if(st==3.||rc<.4)y0=.15;
      float a=abs(fx), hd=y1; if(st==1.&&mod(iy,2.)==0.)hd=2.2+sqrt(max(0.,ww*ww-a*a))*.55; float e=px*.7;
      float win=smoothstep(ww+e,ww-e,a)*smoothstep(y0-e,y0+e,fy)*smoothstep(hd+e,hd-e,fy);
      float fr=smoothstep(ww+.17+e,ww+.17-e,a)*smoothstep(y0-.14-e,y0-.14+e,fy)*smoothstep(hd+.2+e,hd+.2-e,fy);
      c=mix(c,st==1.?wall*1.12:st==0.?wall*.93:wall*1.03,fr*.85*(1.-far)); 
      if(st==1.)c*=1.-.35*smoothstep(.1,.0,abs(fy-.12))*(1.-far); 
      float lit=step(1.-.42*uNight,h11(r*57.+3.)); vec3 g=glass; float mull=smoothstep(.05+e,.03,abs(a-(shut?0.:ww*.5)))+smoothstep(.05+e,.03,abs(fy-1.75)); vec3 frame=st>=2.&&!shut?vec3(.62,.63,.62):vec3(.42,.36,.28);
      g=mix(g,frame,clamp(mull,0.,1.)*.8); g*=1.-.55*smoothstep(hd-.35,hd,fy); xR=mix(xR,.16,win*(1.-mull)*(1.-far*.6));
      if(shut){ float col=h11(sd*13.); vec3 sc=col<.4?vec3(.16,.27,.2):col<.7?vec3(.33,.22,.14):col<.88?vec3(.42,.47,.46):vec3(.18,.3,.4); if(cls>.5)sc=mix(vec3(.12,.062,.03),vec3(.2,.13,.075),col); float lv=.72+.4*fract(fy*11.); float closed=step(.45,h11(r*31.)); 
        float sh=closed*win; sh=max(sh,(1.-closed)*smoothstep(ww+e,ww-e,abs(a-ww*1.95))*step(y0,fy)*step(fy,2.25)*step(st*1.,1.5)); c=mix(c,sc*mix(lv,.9,far),sh*(1.-far*.5)); if(closed>.5){lit=0.;win*=.0;xR=.9;} }
      c=mix(c,g,win); xE+=win*lit*mix(vec3(1.,.66,.3),vec3(.95,.92,.8),step(.6,h11(r*83.)))*uNight*(.55+.5*r)*(1.-.4*mull);
      float ac=step(.74,h11(r*19.+sd))*step(1.5,st); 
    } else if(p.y<=gh&&st<5.){
      float shop=step(.3,h21(vec2(floor(sd*997.),2.))); float a=abs(fx); float sw=cw*.5-.22;
      if(shop>.5){ float op=smoothstep(sw+px,sw-px,a)*step(.12,p.y)*step(p.y,gh-1.05); float o=step(.32,rc); vec3 roll=vec3(.42,.44,.45)*(.75+.35*step(.5,fract(p.y*8.))); if(rc<.12)roll=vec3(.2,.32,.42)*(.75+.35*step(.5,fract(p.y*8.)));
        if(cls>.5)roll=vec3(.16,.085,.042)*(.75+.4*step(.12,abs(fract(fx*2.2)-.5))); float yy=p.y; vec2 gd=vec2(floor(fx*6.+ix*31.),floor(yy/.42)); float hg=h21(gd+sd*50.); float sy=fract(yy/.42); vec3 good=.5+.5*cos(6.283*(hg+vec3(0.,.33,.67))); vec3 ins=mix(vec3(.045,.05,.055),mix(good*.3,vec3(.3,.26,.2),.55),step(.12,sy)*step(sy,.35+hg*.5)*step(.5,yy)*step(yy,2.35)*.8*(1.-far)); ins=mix(ins,vec3(.13,.11,.09),step(yy,.5)); ins=mix(ins,vec3(.06,.08,.09),far); ins=mix(ins,cls>.5?vec3(.17,.09,.045):vec3(.55,.53,.48),max(smoothstep(.07,.04,abs(a-sw*.36)),smoothstep(.06,.03,abs(yy-2.42)))*(1.-far*.7));
        c=mix(c,mix(roll,ins,o),op); xR=mix(xR,mix(.6,.18,o),op); xE+=op*o*vec3(1.,.82,.55)*(uNight*.75+.05)*(.35+vn(vec2(fx*4.,yy*3.))*.9);
        float band=step(gh-1.0,p.y)*step(p.y,gh-.1); c=mix(c,c*.72,band*.7); }
      else { float dr=step(a,.75)*step(p.y,2.7)*step(.5,rc); c=mix(c,vec3(.2,.13,.09)*(.8+.3*step(.5,fract(fx*3.))),dr); float wn=step(a,.6)*step(1.3,p.y)*step(p.y,2.7)*step(rc,.5); c=mix(c,glass,wn); xR=mix(xR,.25,wn); c*=mix(vec3(1.),vec3(.86),step(p.y,.9)); }
    }
    float cor=smoothstep(.12,.0,abs(p.y-gh))+step(top,p.y)*step(p.y,top+.22); if(st<2.5)c*=1.-.22*clamp(cor,0.,1.)*(1.-far); if(st==3.)c*=1.-.16*step(2.93,fy)*(1.-far)*step(gh,p.y);
    if(cls>.5){ float rs=p.y<gh?.62:.42; float jl=smoothstep(.46,.5,abs(fract(p.y/rs)-.5)); float jv=smoothstep(.475,.5,abs(fract(p.x/(rs*2.1)+mod(floor(p.y/rs),2.)*.5)-.5)); c*=1.-.2*max(jl,jv*.8)*(1.-far)*(p.y<gh?1.3:.8); c*=.9+.22*h21(floor(vec2(p.x/(rs*2.1)+mod(floor(p.y/rs),2.)*.5,p.y/rs))+sd*9.)*(1.-far); }
    c*=mix(.62,1.,smoothstep(0.,2.6,p.y)); c*=1.-.25*smoothstep(.5,.0,min(p.x,W-p.x))*(1.-far); diffuseColor.rgb=c; } }
  if(uSrc>.5){ vec3 k=src>1.5?vec3(.55,.57,.6):src>.5?vec3(1.,.36,.55):vec3(1.,.74,.1); diffuseColor.rgb=mix(k*.8,k,.5)*(.6+.4*step(0.,vA.z)); xE*=.2; }
}`);

// ---------------------------------------------------------------- ground layers, painted in order on one plane
const GROUND = {
  land: `float n=fbm(vW.xz*.05),m=vn(vW.xz*1.3),f=1.-smoothstep(.05,.6,fwidth(vW.x)); diffuseColor.rgb=mix(vec3(.43,.385,.31),vec3(.55,.5,.41),n)*(.88+.22*m*f);`,
  pave: `vec2 q=vW.xz*mat2(.8,.6,-.6,.8); float f=1.-smoothstep(.04,.3,fwidth(q.x)); vec2 t=abs(fract(q/.6)-.5); float j=smoothstep(.47,.5,max(t.x,t.y))*f; float s=h21(floor(q/.6)); diffuseColor.rgb=mix(vec3(.5,.47,.42),vec3(.58,.54,.47),fbm(vW.xz*.25))*(1.-.28*j)*(.93+.12*s*f);`,
  kerb: `float k=step(.5,fract(vR.x/2.4)); diffuseColor.rgb=mix(vec3(.13),vec3(.72,.7,.65),k)*(.75+.35*vn(vW.xz*3.));`,
  road: `float px=fwidth(vW.x)+fwidth(vW.z); float f=1.-smoothstep(.05,.7,px); float big=fbm(vW.xz*.07),g=vn(vW.xz*9.)*.5+vn(vW.xz*31.)*.5; vec3 c=mix(vec3(.115,.115,.12),vec3(.19,.182,.172),big); c*=1.+(g-.5)*.5*f;
    float cr=abs(vn(vW.xz*.55+vn(vW.xz*1.7)*.8)-.5); c*=1.-.32*smoothstep(.006,.0,cr)*step(.5,vn(vW.xz*.09))*f; float pt=step(.72,vn(floor(vW.xz*.16)*3.1)); c*=1.-.16*pt*f; 
    float hw=vR.z,v=vR.y,k=vR.w; if(hw>0.){ c*=1.-.12*smoothstep(.45,.0,abs(abs(fract(v/3.2)-.5)-.27))*f; c=mix(c,c*1.35+.03,smoothstep(1.1,.0,hw-abs(v))*.5); float w=max(.08,px*.8); float wear=.45+.5*vn(vW.xz*2.3); float on=0.; float d=step(fract(vR.x/9.),.42);
      if(k<3.5||k==12.||k==13.){ on=max(on,smoothstep(w+.05,w,abs(hw-.45-abs(v)))); }
      if(k<4.5){ float L=max(1.,floor(hw*2./3.2+.3)); float lw=hw*2./L; float q=(v+hw)/lw; float e=abs(fract(q+.5)-.5)*lw; if(L>1.5&&abs(v)<hw-1.)on=max(on,smoothstep(w+.05,w,e)*d); }
      c=mix(c,vec3(.72,.71,.66),on*wear*.8*(1.-smoothstep(.35,1.3,px))); }
    diffuseColor.rgb=c; xR=.86+.1*g;`,
  foot: `diffuseColor.rgb=mix(vec3(.55,.5,.42),vec3(.63,.58,.49),vn(vW.xz*.7))*(.9+.15*vn(vW.xz*6.));`,
  g: `float n=fbm(vW.xz*.12),m=vn(vW.xz*5.); diffuseColor.rgb=mix(vec3(.13,.2,.07),vec3(.25,.29,.11),n)*(.75+.45*m);`,
  s: `float n=fbm(vW.xz*.2); diffuseColor.rgb=mix(vec3(.72,.6,.42),vec3(.82,.72,.53),n)*(.92+.12*vn(vW.xz*4.));`,
  w: `diffuseColor.rgb=mix(vec3(.05,.2,.24),vec3(.09,.3,.33),vn(vW.xz*.5+uTime*.15)); xR=.08;`,
  c: `float n=fbm(vW.xz*.2); vec2 q=vW.xz/vec2(2.6,3.4); vec2 t=abs(fract(q)-.5); float gr=step(max(t.x*1.2,t.y),.3)*step(.3,h21(floor(q))); diffuseColor.rgb=mix(mix(vec3(.42,.37,.27),vec3(.3,.33,.18),n),vec3(.7,.67,.6),gr*.8);`,
  p: `diffuseColor.rgb=mix(vec3(.12,.3,.14),vec3(.18,.38,.16),step(.5,fract(vW.x/8.)))*(.9+.2*vn(vW.xz*2.));`,
  q: `vec2 t=abs(fract(vW.xz/1.2)-.5); diffuseColor.rgb=mix(vec3(.62,.57,.48),vec3(.7,.65,.56),h21(floor(vW.xz/1.2)))*(1.-.2*smoothstep(.47,.5,max(t.x,t.y)));`,
  k: `diffuseColor.rgb=mix(vec3(.45,.42,.37),vec3(.58,.54,.47),fbm(vW.xz*.6));`,
  i: `diffuseColor.rgb=mix(vec3(.36,.34,.31),vec3(.46,.43,.38),fbm(vW.xz*.08));`,
  h: `diffuseColor.rgb=mix(vec3(.58,.48,.34),vec3(.7,.6,.44),fbm(vW.xz*.3))*(.9+.15*vn(vW.xz*3.));`,
  rail: `diffuseColor.rgb=vec3(.26,.24,.22)*(.8+.4*vn(vW.xz*3.)); if(vR.z>0.){ float a=abs(abs(vR.y)-.62); float r=smoothstep(.09,.05,a); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.49,.47),r); xR=mix(.9,.35,r);} `,
};
const OLD = { // before 1970: basalt setts, plain granite kerbs, dusty paving
  road: `vec2 q=vW.xz*mat2(.8,.6,-.6,.8)/vec2(.24,.15); q.x+=mod(floor(q.y),2.)*.5; float f=1.-smoothstep(.03,.16,fwidth(vW.x)+fwidth(vW.z)); vec2 t=abs(fract(q)-.5); float j=smoothstep(.36,.5,max(t.x,t.y)); float s=h21(floor(q)); vec3 c=mix(vec3(.17,.15,.128),vec3(.27,.235,.19),fbm(vW.xz*.09)); c*=(1.-.5*j*f)*(1.+(s-.5)*.4*f); float hw=vR.z,v=vR.y; if(hw>0.)c=mix(c,c*1.28+.012,smoothstep(.5,.0,abs(abs(v)-hw*.45)-.5)*.5); c=mix(c,vec3(.42,.33,.22),smoothstep(.55,.85,vn(vW.xz*.4))*.3); diffuseColor.rgb=c; xR=.8+.15*j;`,
  kerb: `diffuseColor.rgb=vec3(.42,.38,.31)*(.8+.3*vn(vW.xz*3.))*(1.-.3*smoothstep(.47,.5,abs(fract(vR.x/1.1)-.5)));`,
  pave: `diffuseColor.rgb*=vec3(.98,.86,.68);`, land: `diffuseColor.rgb*=vec3(1.02,.88,.68);`, foot: `diffuseColor.rgb*=vec3(1.,.9,.72);`, q: `diffuseColor.rgb*=vec3(.95,.85,.68);`, g: `diffuseColor.rgb*=vec3(1.15,.95,.8);` };
const TOY = { // cartoon: smooth, bright, with crisp edges
  road: `vec3 c=mix(vec3(.13,.155,.23),vec3(.17,.19,.27),fbm(vW.xz*.05)); float hw=vR.z,v=vR.y,k=vR.w,px=fwidth(vW.x)+fwidth(vW.z); if(hw>0.){ float w=max(.13,px*.8),on=0.,d=step(fract(vR.x/8.),.5); if(k<4.5||k>11.5)on=smoothstep(w+.05,w,abs(hw-.5-abs(v))); if(k<7.5){ float L=max(1.,floor(hw*2./3.2+.3)),lw=hw*2./L,e=abs(fract((v+hw)/lw+.5)-.5)*lw; if(L>1.5&&abs(v)<hw-1.)on=max(on,smoothstep(w+.05,w,e)*d); } float zz=mod(vR.x,130.); on=max(on,step(16.,zz)*step(zz,19.4)*step(.5,fract(v/1.15))*step(abs(v),hw-.7)*step(k,6.5)); c=mix(c,vec3(.95,.95,.92),on*(1.-smoothstep(.5,1.6,px))); } diffuseColor.rgb=c; xR=.6;`,
  kerb: `diffuseColor.rgb=vec3(.93,.92,.96);`, pave: `vec2 t=abs(fract(vW.xz/1.6)-.5); float s=h21(floor(vW.xz/1.6)); vec3 A=uPal>1.5?vec3(.86,.69,.44):uPal>.5?vec3(.78,.7,.82):vec3(.7,.71,.76); diffuseColor.rgb=A*(.93+.12*s)*(1.-.16*smoothstep(.46,.49,max(t.x,t.y))*(1.-smoothstep(.1,.6,fwidth(vW.x)))); xR=.7;`,
  land: `diffuseColor.rgb=mix(uPal>1.5?vec3(.85,.66,.41):uPal>.5?vec3(.86,.67,.66):vec3(.6,.5,.34),vec3(.74,.63,.45),fbm(vW.xz*.03))*.9;`, foot: `diffuseColor.rgb=vec3(.97,.83,.55);`, g: `diffuseColor.rgb=mix(vec3(.16,.52,.1),vec3(.34,.72,.14),step(.5,vn(vW.xz*.16))*.6+.3*vn(vW.xz*.6));`, s: `diffuseColor.rgb=mix(vec3(1.,.78,.36),vec3(1.,.86,.5),vn(vW.xz*.3));`, w: `diffuseColor.rgb=mix(vec3(.05,.55,.75),vec3(.35,.85,.95),step(.66,vn(vW.xz*.7+uTime*.3)));`, q: `vec2 q=floor(vW.xz/1.6); diffuseColor.rgb=mod(q.x+q.y,2.)<.5?vec3(.98,.8,.55):vec3(.95,.6,.5);`, k: `diffuseColor.rgb=vec3(.86,.66,.5);`, c: `diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.35,.68,.3),.5);`, h: `diffuseColor.rgb=vec3(1.,.75,.4);`, i: `diffuseColor.rgb=vec3(.7,.66,.78);`, p: `diffuseColor.rgb=mix(vec3(.1,.6,.25),vec3(.2,.72,.3),step(.5,fract(vW.x/8.)));` };
export const ground = (kind, order, depth) => { const m = patch(new THREE.MeshStandardMaterial({ roughness: .95, envMapIntensity: .5, depthTest: !!depth, depthFunc: THREE.AlwaysDepth, depthWrite: !!depth }), 'ground' + kind,
  'attribute vec4 rb;varying vec4 vR;varying vec3 vW;\n', 'vR=rb;vW=(modelMatrix*vec4(transformed,1.)).xyz;', 'varying vec4 vR;varying vec3 vW;\n', '{' + GROUND[kind] + '}' + (OLD[kind] ? 'if(uStyle>.5&&uStyle<1.5){' + OLD[kind] + '}' : '') + (TOY[kind] ? 'if(uStyle>1.5){' + TOY[kind] + '}' : '') + ('gswk'.includes(kind) && kind.length == 1 ? '' : 'if(uWet>.01){ float pd=smoothstep(.5,.66,fbm(vW.xz*.16)); diffuseColor.rgb*=1.-uWet*(.38+.14*pd); xR=mix(xR,mix(.42,.04,pd),uWet); }')); m.userData.order = order; return m; };
export const stone = (o = {}) => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, envMapIntensity: .55, ...o }), 'stone', 'varying vec3 vW,vN2;\n', 'vW=(modelMatrix*vec4(transformed,1.)).xyz;vN2=normalize(mat3(modelMatrix)*normal);', 'varying vec3 vW,vN2;\n', `
{ vec3 an=abs(vN2); float u=an.x>an.z?vW.z:vW.x; float f=1.-smoothstep(.05,.3,fwidth(vW.y)+fwidth(u)); float row=floor(vW.y/.45); vec2 q=vec2(u/.95+mod(row,2.)*.5,vW.y/.45); vec2 t=abs(fract(q)-.5); float j=smoothstep(.45,.5,max(t.x,t.y))*step(an.y,.5)*f; float s=h21(floor(q)); diffuseColor.rgb*=(1.-.22*j)*(.9+.16*s*f)*(.86+.28*fbm(vec2(u*.4,vW.y*.25))); if(uStyle>1.5){ float l=dot(diffuseColor.rgb,vec3(.33)); diffuseColor.rgb=mix(vec3(l),diffuseColor.rgb,1.35)*.95; xR=.6; } }`);
export const plain = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, envMapIntensity: .6, ...o });

// ---------------------------------------------------------------- sea and sky
const SKYF = /* glsl */`
uniform vec3 uHor,uZen,uSunCol,uSunDir;uniform float uNight,uTime,uStyle,uCov,uGrey,uHaze;
vec3 sky(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uHor,uZen,1.-exp(-h*4.2)); float s=max(dot(d,uSunDir),0.); c+=uSunCol*(pow(s,6.)*.12+pow(s,60.)*.3)*(1.-uNight*.9); return c; }`;
export const skyU = { uHor: U.hor, uZen: U.zen, uSunCol: U.sunCol, uSunDir: U.sunDir, uNight: U.night, uTime: U.time, uStyle: U.style, uCov: U.cov, uGrey: U.grey, uHaze: U.haze };
export const skyMat = () => new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
  fragmentShader: NOISE + SKYF + /* glsl */`varying vec3 vD;
void main(){ vec3 d=normalize(vD); vec3 c=sky(d); float s=dot(d,uSunDir); c+=uSunCol*smoothstep(.99955,.9998,s)*14.*(1.-uNight)*(1.-uGrey);
 if(d.y>.015){ vec2 q=d.xz/(d.y+.12)*1.5; float k=fbm(q*1.25+uTime*.004+3.),k2=fbm(q*3.1-uTime*.006); float cl=smoothstep(.5,.78,k*.72+k2*.32)*smoothstep(.015,.16,d.y); float lt=.62+.5*fbm(q*2.+uSunDir.xz*.4); vec3 cc=mix(uHor*.95,uSunCol*.55+uHor*.45,lt*(1.-uNight)); float lo=mix(.74,.26,uCov); cl=smoothstep(lo,lo+.26,k*.72+k2*.32)*smoothstep(.015,.16,d.y); cc=mix(cc,uHor*mix(.95,.72,lt),uGrey); if(uStyle>1.5)cl=max(0.,cl-.45)*.5*smoothstep(.5,.9,uCov)+uGrey*.5*smoothstep(0.,.2,d.y); c=mix(c,cc,cl*(uStyle>.5&&uStyle<1.5?.6:.78));
  float st=step(.9975,h21(floor(d.xz/(d.y+.35)*620.))); c+=st*uNight*(1.-cl)*.55*h21(floor(d.xz*90.)); }
 c=mix(c,uHor,uHaze*exp(-max(d.y,0.)*mix(9.,1.1,uHaze)));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
export const seaMat = () => new THREE.ShaderMaterial({ uniforms: { ...skyU, fogC: U.hor, fogD: { value: .0001 } }, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: NOISE + SKYF + /* glsl */`varying vec3 vW;uniform float fogD;
float wv(vec2 p){ return vn(p*.09+uTime*vec2(.12,.2))*1.1+vn(p*.31-uTime*vec2(.3,-.22))*.5+vn(p*1.1+uTime*vec2(.5,.7))*.16; }
void main(){ vec3 V=cameraPosition-vW; float D=length(V); V/=D; float e=.12+D*.0016; float a=wv(vW.xz); vec2 g=vec2(wv(vW.xz+vec2(e,0.))-a,wv(vW.xz+vec2(0.,e))-a)/e; float calm=1./(1.+D*.0045); vec3 N=normalize(vec3(-g.x*.42*calm,1.,-g.y*.42*calm));
 float F=.02+.98*pow(1.-max(dot(N,V),0.),5.); F=min(F,.75); vec3 R=reflect(-V,N); R.y=abs(R.y); float day=1.-uNight*.93; vec3 deep=mix(vec3(.006,.1,.17),vec3(.012,.2,.27),vn(vW.xz*.004)*.7+vn(vW.xz*.02)*.3)*day*(.35+.65*clamp(uSunDir.y*2.2,0.,1.)); if(uStyle>1.5)deep=mix(vec3(.0,.42,.62),vec3(.03,.62,.74),vn(vW.xz*.012))*day; else if(uStyle>.5)deep=mix(deep,vec3(.05,.15,.15)*day,.55); vec3 c=mix(deep,sky(R),uStyle>1.5?F*.55:F); if(uStyle>1.5){ float fo=vn(vW.xz*.16+uTime*.12),f2=vn(vW.xz*.5-uTime*.2); c=mix(c,vec3(.85,1.,1.)*day,smoothstep(.70,.72,fo*.72+f2*.3)*.75*calm); }
 float sp=pow(max(dot(R,uSunDir),0.),220.)*3.5+pow(max(dot(R,uSunDir),0.),24.)*.14; c+=uSunCol*sp*day*(1.-uGrey*.9); if(uStyle<1.5)c+=vec3(.8)*smoothstep(1.36,1.52,a)*.12*calm*day;
 c=mix(c,sky(normalize(vec3(-V.x,.02,-V.z))),1.-exp(-pow(D*fogD,1.6))); gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
export const shoreMat = () => new THREE.ShaderMaterial({ uniforms: skyU, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: 'attribute vec2 sh;varying vec2 vS;varying vec3 vW;void main(){vS=sh;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: NOISE + SKYF + /* glsl */`varying vec2 vS;varying vec3 vW; void main(){ float t=vS.x; float day=(1.-uNight*.9)*(.35+.65*clamp(uSunDir.y*2.2,0.,1.)); float n=vn(vW.xz*.35+uTime*.3); float f=smoothstep(.12+.05*sin(uTime*.7+vS.y*.02),.0,t-.05*n)*(.45+.55*vn(vW.xz*1.4-uTime*.4)); vec3 c=mix(vec3(.05,.42,.45),vec3(.8,.85,.84),f)*day; float al=max((1.-t)*(1.-t)*.55,f*.9); gl_FragColor=vec4(c*al,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
