import { COMBAT, iles, TOURBILLON } from "./iles";

export const MER_VERTEX =
  "varying vec3 m;void main(){vec4 w=modelMatrix*vec4(position,1.);m=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}";

/**
 * La mer de l'accueil.
 * I : les îles (x, z, rayon). cA : le large, cB : l'eau moyenne, cL : le ciel, cP : la lumière du fond,
 * cV : l'écume, cS : les éclats. refl, ecl : force des reflets et des éclats. rouge : part de rouge absorbée.
 * onde, fond : textures du jeu (relief des vagues, écume et lumière). ok : 1 quand elles sont chargées.
 */
export const MER_FRAGMENT = `precision highp float;varying vec3 m;uniform float t,ok,refl,ecl,rouge;uniform vec3 I[${iles.length}],cA,cB,cL,cP,cV,cS,soleil,tache;uniform sampler2D onde,fond;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec2 pente(vec2 q){return texture2D(onde,q).rg*2.-1.;}
void main(){vec2 p=m.xz;float d=99.;for(int i=0;i<${iles.length};i++)if(i!=${TOURBILLON}){vec2 q=p-I[i].xy;float l=length(q),r=I[i].z;if(l<r+16.){float n=float(i);if(r>1.8){float a=atan(-q.y,q.x);r*=1.+.10*sin(2.*a+n*1.3)+.06*sin(3.*a+n*2.1)+.03*sin(5.*a+n);r*=i==${COMBAT}?.88:.92;}
d=min(d,l-r);}}
// Relief : la même vaguelette que dans le jeu, à trois tailles qui se croisent
vec2 g=pente(p*.105+t*vec2(.013,.009))*.5+pente(p.yx*.23-t*vec2(.021,.012))*.32+pente(p*.47+t*vec2(-.03,.035))*.22;g*=ok;
vec2 pr=p+g*1.1;
// Fond : hauts-fonds de sable qui relient les îles, puis le large
float n1=texture2D(fond,pr*.0085+vec2(.31,.12)).r,n2=texture2D(fond,pr*.031+vec2(.7,.4)).r,n3=texture2D(fond,pr*.085).r;
float e=d+g.x*.5+(n2-.5)*1.6*smoothstep(.3,3.,d);
float banc=smoothstep(.46,.80,n1*.72+n2*.28);
float h=.34*max(e,0.)+.17*e*max(e,0.);h=min(h,14.);h*=mix(1.7,.30,banc*smoothstep(.4,4.,d));h=min(h,13.);
float kk=length(p-I[${TOURBILLON}].xy)-I[${TOURBILLON}].z,o=1.-smoothstep(0.,6.2,kk+(n2-.5)*2.4);h=mix(h,16.,o);
// Lumière sur le fond : sable, herbiers sombres, et le filet de lumière du jeu
vec3 sable=lin(vec3(.93,.84,.69));float herbe=smoothstep(.60,.70,n3*.6+n2*.4)*smoothstep(1.4,3.2,d);
vec3 lit=mix(sable,vec3(.012,.055,.06),herbe*.72);
float ca=texture2D(fond,pr*.16+t*vec2(.006,.004)).g*texture2D(fond,pr*.13-t*vec2(.005,.007)+.37).g;
lit*=lin(cP)*(.86+1.5*ca*exp(-h*.45)*smoothstep(.0,.8,e));
// Absorption mesurée dans le matériau du jeu : le rouge disparaît vite, le vert et le bleu portent loin
vec3 T=exp(-h*vec3(1.15*rouge,.150+.12*(1.-rouge),.108+.10*(1.-rouge)));
vec3 corps=mix(lin(cB),lin(cA),smoothstep(1.2,7.5,h));
vec3 c=lit*T+corps*(1.-exp(-h*vec3(.62,.62,.62)));
// Reflet du ciel et éclats du soleil
vec3 N=normalize(vec3(g.x*.55,1.,g.y*.55)),v=normalize(cameraPosition-m),H=normalize(v+soleil);
float f=refl*(.35+pow(1.-max(dot(N,v),0.),2.2)*3.2);c=mix(c,lin(cL),clamp(f,0.,.75)*smoothstep(.0,1.4,e));
vec2 g2=g*.55+pente(p*.83+t*vec2(.05,-.04))*.42*ok;vec3 M=normalize(vec3(g2.x*.8,1.,g2.y*.8));float nh=max(dot(M,H),0.),lt=length((p-tache.xy)*vec2(1.,1.25))/tache.z,zone=exp(-lt*lt*1.6);
c+=lin(cS)*ecl*(pow(nh,1100.)*(.04+1.15*zone)+pow(nh,60.)*.09*zone)*smoothstep(.3,2.,e)*(1.-o*.6);
// Écume du rivage : un liseré qui respire et une vague fine, rongés par la texture du jeu
float rg=texture2D(fond,p*.21+g*.12+t*.006).r,va=.5+.5*sin(t*.55+n2*9.),bord=1.-smoothstep(.10,.34+.20*va,e);
float w=fract(e*.42-t*.085+n2*.5),on=smoothstep(.0,.06,w)*(1.-smoothstep(.07,.30,w))*(1.-smoothstep(.7,2.1,e))*smoothstep(.1,.4,e);
float ec=clamp(bord*smoothstep(.12,.55,rg+.22)+on*smoothstep(.44,.66,rg)*.75,0.,1.);
// Tourbillon des Abysses
vec2 q=p-I[${TOURBILLON}].xy;float lq=length(q),sp=atan(q.y,q.x)*3.+lq*1.35-t*1.1,br=pow(.5+.5*sin(sp),5.),ro=lq*.45-t*.37;vec2 qr=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*q;
ec=max(ec,br*o*smoothstep(.34,.66,texture2D(fond,qr*.13).r+.12)*.62*smoothstep(.2,1.6,lq)*smoothstep(1.,.45,1.-o));
c=mix(c,lin(cV),ec*.9);
c=pow(clamp(c,0.,1.),vec3(1./2.2));gl_FragColor=vec4(c,1.);}`;
