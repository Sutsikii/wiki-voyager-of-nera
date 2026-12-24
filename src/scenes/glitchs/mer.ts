/** Dimensions de la tranche de mer, posée comme un aquarium. */
export const LARGEUR = 24;
export const EPAISSEUR = 8;
export const PROFONDEUR = 10;

/** Hauteur de la vague. La même formule en JavaScript et dans les shaders : tout flotte ainsi au bon niveau. */
export const vague = (x: number, z: number, t: number) =>
  0.13 * Math.sin(x * 0.9 + t * 1.3) +
  0.09 * Math.sin(z * 1.4 - t * 1.1 + x * 0.5) +
  0.05 * Math.sin(x * 2.3 - t * 2);

export const VAGUE_GLSL =
  "float vague(vec2 p,float t){return .13*sin(p.x*.9+t*1.3)+.09*sin(p.y*1.4-t*1.1+p.x*.5)+.05*sin(p.x*2.3-t*2.);}";

export const COTES_VERTEX = `${VAGUE_GLSL}
uniform float t;varying vec3 p;varying float h;
void main(){vec3 q=position;h=vague(q.xz,t);if(q.y>-.01)q.y=h;p=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`;

export const COTES_FRAGMENT = `precision highp float;uniform float t,al;uniform sampler2D fond;varying vec3 p;varying float h;
void main(){float d=clamp(-p.y/${PROFONDEUR.toFixed(1)},0.,1.);vec3 c=mix(vec3(.12,.76,.80),vec3(.02,.24,.55),pow(d,.75));
float r=texture2D(fond,vec2((p.x+p.z)*.035+p.y*.03+t*.006,.3)).r;c+=vec3(.25,.4,.38)*smoothstep(.55,.95,r)*(1.-d)*.8;
float b=smoothstep(.16,.0,h-p.y);c=mix(c,vec3(.93,1.,1.),b*.85);
gl_FragColor=vec4(c,al>=1.?1.:mix(al*(.55+d*.9),.8,b));}`;

export const SURFACE_VERTEX = `${VAGUE_GLSL}
uniform float t;uniform vec4 plouf;varying vec3 p,m;
void main(){vec3 q=position;q.y=vague(q.xz,t);float d=length(q.xz-plouf.xy),a=t-plouf.z;
q.y+=plouf.w*.5*sin(d*3.-a*8.)*exp(-a*1.6)*exp(-abs(d-a*2.6)*.8);
p=q;vec4 w=modelMatrix*vec4(q,1.);m=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;

export const SURFACE_FRAGMENT = `precision highp float;uniform float t;uniform vec4 plouf;uniform sampler2D onde,fond;varying vec3 p,m;
void main(){vec2 g=(texture2D(onde,p.xz*.16+t*vec2(.02,.013)).rg+texture2D(onde,p.zx*.31-t*vec2(.03,.02)).rg)-1.;
vec3 v=normalize(cameraPosition-m),n=normalize(vec3(g.x*.7,1.,g.y*.7));
float f=pow(1.-max(dot(n,v),0.),3.);vec3 c=mix(vec3(.10,.70,.78),vec3(.72,.90,.98),clamp(f*.7,0.,.8));
float s=pow(max(dot(n,normalize(v+normalize(vec3(-.4,.9,.5)))),0.),240.);
float d=length(p.xz-plouf.xy),a=t-plouf.z;
float e=plouf.w*exp(-a*1.1)*smoothstep(.7,.0,abs(d-a*2.2))*smoothstep(.35,.6,texture2D(fond,p.xz*.2).r+.15);
c=mix(c,vec3(.95,1.,1.),clamp(e+s,0.,1.));gl_FragColor=vec4(c,mix(.55,.92,clamp(f+e+s,0.,1.)));}`;

export const PARTICULES_VERTEX =
  "attribute float dim;attribute vec4 teinte;uniform float h;varying vec4 c;void main(){c=teinte;vec4 q=modelViewMatrix*vec4(position,1.);gl_PointSize=dim*h/-q.z;gl_Position=projectionMatrix*q;}";
export const PARTICULES_FRAGMENT =
  "precision highp float;uniform sampler2D b;varying vec4 c;void main(){vec4 q=texture2D(b,gl_PointCoord);gl_FragColor=vec4(c.rgb,q.a*c.a);}";
