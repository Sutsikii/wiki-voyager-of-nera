// La carte de l'accueil : une mer animée (WebGL) et des îles composées avec les décors du jeu (© Treehouse Games, avec leur accord).
// Tout ce qu'elle fait est aussi possible avec le menu et la recherche.
window.CARTE = (() => {
if (!window.THREE) return null;
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
// page, rayon, cadre de l'image (unités du monde), hauteur du centre, place à l'écran (large), place (haut)
const ILES = [["debuter", 3, 9, .9, [.40, .30], [.27, .235]], ["base", 3.1, 9, .9, [.61, .20], [.75, .22]], ["crafts", 3, 9, .9, [.82, .25], [.27, .385]], ["ressources", 3, 9, .9, [.915, .52], [.75, .37]],
  ["bateaux", 2.9, 9, .9, [.68, .475], [.27, .535]], ["esprits", 2.9, 9, .9, [.47, .58], [.75, .52]], ["combat", 2.9, 9, .9, [.13, .60], [.27, .685]], ["biomes", 3.1, 9, .9, [.30, .82], [.75, .67]],
  ["cuisine", 2.9, 9, .9, [.82, .715], [.27, .835]], ["plongee", 1.7, 7, .6, [.49, .87], [.75, .82]], ["bestiaire", 1.9, 10, .85, [.645, .815], [.5, .935]], ["astuces", -.6, 5.4, .35, [.07, .87], [.5, .3]]];
const N = ILES.length, ORAGE = 10, PAS = 24;
// a : le large, b : l'eau moyenne, l : le ciel qui s'y reflète, p : la lumière sur le fond, v : l'écume, s : les éclats du soleil ; r : force du reflet, e : force des éclats, k : part du rouge que l'eau avale
const HEURES = { jour: { a: "#083f8a", b: "#0a8fb6", l: "#7fb4dc", p: "#fff6e6", v: "#dcf3ff", s: "#fff8e4", r: .045, e: 1, k: 1 }, couchant: { a: "#5a3a72", b: "#c46284", l: "#f2a08a", p: "#ffb08e", v: "#ffe6d2", s: "#ffc648", r: .25, e: 1.3, k: .3 }, nuit: { a: "#07143a", b: "#0c3a66", l: "#3f62a8", p: "#5f86c4", v: "#a9d4f2", s: "#cfe4ff", r: .16, e: .5, k: 1 } };
let gl, scene, cam, hero, liens, calque, W = 0, H = 0, actif = false, id = 0, der = 0, tot = 0, lent = false, nb = 0, som = 0, pret = false, portrait = false;
const iles = [], uI = [...Array(N)].map(() => new T.Vector3()), base = V(0, 0, 0), but = { p: V(0, 0, 0), z: 0, zc: 0, i: -1 }, souris = { x: 0, y: 0, cx: 0, cy: 0 };
let eau, bat, cap = .5, roulis = 0, sillage = [], cible = null, vit = 0, ech = 1, survol = -1, ns = 0, av = 0, suite = null, rua, etoiles = [], poissons = [], mouettes = [], perles = [], prises = [], heure = "jour", nuit = 0;
const bp = V(0, 0, 0), teintes = {}, k = c => new T.Color(c), ray = new T.Raycaster(), plan = new T.Plane(V(0, 1, 0), 0), tch = {};
const auSol = (u, v) => { ray.setFromCamera({ x: u * 2 - 1, y: 1 - v * 2 }, cam); return ray.ray.intersectPlane(plan, V()) || V(0, 0, 0) };
const lire = (c, d) => { try { return JSON.parse(localStorage.getItem(c)) ?? d } catch { return d } }, ecrire = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)) } catch { } };
const img = (src, c) => { const i = new Image(); i.alt = ""; i.className = c; i.decoding = "async"; i.draggable = false; i.src = src; return i };
const v3 = V(0, 0, 0), vise = V(0, 0, 0), dirc = V(0, 0, 0);
// Place un élément de 100 px de côté pour qu'il couvre `l` unités du monde autour du point donné
const placer = (el, x, y, z, l, extra = "") => { v3.set(x, y, z); const d = v3.clone().sub(cam.position).dot(dirc), s = H / (2 * Math.tan(cam.fov * Math.PI / 360) * d) * l / 100; v3.project(cam); el.style.transform = `translate(${((v3.x + 1) / 2 * W).toFixed(1)}px,${((1 - v3.y) / 2 * H).toFixed(1)}px) scale(${s.toFixed(4)}) translate(-50%,-50%)${extra}`; return s };

const monter = (el, aller) => {
  hero = el; liens = [...el.querySelectorAll("#iles a")];
  try { gl = new T.WebGLRenderer({ antialias: false, powerPreference: "high-performance" }) } catch { return false }
  gl.domElement.setAttribute("aria-hidden", "true"); calque = document.createElement("div"); calque.id = "calque"; calque.setAttribute("aria-hidden", "true"); el.prepend(gl.domElement, calque);
  scene = new T.Scene(); cam = new T.PerspectiveCamera(28, 1, 1, 420);
  heure = lire("nera-heure", "jour"); if (!HEURES[heure]) heure = "jour"; nuit = heure == "nuit" ? 1 : 0;
  for (const c of ["a", "b", "l", "p", "v", "s"]) teintes[c] = k(HEURES[heure][c]);
  // Textures de la mer du jeu (eau.js) : relief des vagues, écume et reflets sur le fond
  let recu = 0; const tex = u => { const x = new T.TextureLoader().load(u, () => { if (++recu == 2) { eau.material.uniforms.ok.value = 1; if (calme && actif) pas(.016) } }); x.wrapS = x.wrapT = T.RepeatWrapping; x.anisotropy = 4; return x }, U = k => ({ value: k });
  eau = new T.Mesh(new T.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { t: U(0), ok: U(0), I: U(uI), nuit: U(nuit), refl: U(HEURES[heure].r), ecl: U(HEURES[heure].e), rouge: U(HEURES[heure].k), soleil: U(V(0, 1, 0)), tache: U(V(0, 0, 9)), onde: U(tex(EAU.onde)), fond: U(tex(EAU.fond)), cA: U(teintes.a), cB: U(teintes.b), cL: U(teintes.l), cP: U(teintes.p), cV: U(teintes.v), cS: U(teintes.s) },
    vertexShader: "varying vec3 m;void main(){vec4 w=modelMatrix*vec4(position,1.);m=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader: `precision highp float;varying vec3 m;uniform float t,ok,nuit,refl,ecl,rouge;uniform vec3 I[${N}],cA,cB,cL,cP,cV,cS,soleil,tache;uniform sampler2D onde,fond;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec2 pente(vec2 q){return texture2D(onde,q).rg*2.-1.;}
void main(){vec2 p=m.xz;float d=99.;for(int i=0;i<${N};i++)if(i!=${ORAGE}){vec2 q=p-I[i].xy;float l=length(q),r=I[i].z;if(l<r+16.){float n=float(i);if(r>1.8){float a=atan(-q.y,q.x);r*=1.+.10*sin(2.*a+n*1.3)+.06*sin(3.*a+n*2.1)+.03*sin(5.*a+n);r*=i==6?.88:.92;}
d=min(d,l-r);}}
// Relief : la même vaguelette que dans le jeu, à trois tailles qui se croisent
vec2 g=pente(p*.105+t*vec2(.013,.009))*.5+pente(p.yx*.23-t*vec2(.021,.012))*.32+pente(p*.47+t*vec2(-.03,.035))*.22;g*=ok;
vec2 pr=p+g*1.1;
// Fond : hauts-fonds de sable qui relient les îles, puis le large
float n1=texture2D(fond,pr*.0085+vec2(.31,.12)).r,n2=texture2D(fond,pr*.031+vec2(.7,.4)).r,n3=texture2D(fond,pr*.085).r;
float e=d+g.x*.5+(n2-.5)*1.6*smoothstep(.3,3.,d);
float banc=smoothstep(.46,.80,n1*.72+n2*.28);
float h=.34*max(e,0.)+.17*e*max(e,0.);h=min(h,14.);h*=mix(1.7,.30,banc*smoothstep(.4,4.,d));h=min(h,13.);
float kk=length(p-I[${ORAGE}].xy)-I[${ORAGE}].z,o=1.-smoothstep(0.,6.2,kk+(n2-.5)*2.4);h=mix(h,16.,o);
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
vec2 q=p-I[${ORAGE}].xy;float lq=length(q),sp=atan(q.y,q.x)*3.+lq*1.35-t*1.1,br=pow(.5+.5*sin(sp),5.),ro=lq*.45-t*.37;vec2 qr=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*q;
ec=max(ec,br*o*smoothstep(.34,.66,texture2D(fond,qr*.13).r+.12)*.62*smoothstep(.2,1.6,lq)*smoothstep(1.,.45,1.-o));
c=mix(c,lin(cV),ec*.9);
c=pow(clamp(c,0.,1.),vec3(1./2.2));gl_FragColor=vec4(c,1.);}` }));
  scene.add(eau);
  ILES.forEach(([p, , , ], i) => { const d = document.createElement("div"); d.className = "ile3d"; d.append(img(`img/carte/${heure}-${i}.webp`, "")); calque.append(d); iles.push({ d, haut: 0, z: 0 }) });
  prises = lire("nera-perles", []); bat = document.createElement("div"); bat.className = "bat3d"; calque.append(bat); voilure();
  const mc = document.createElement("canvas"); mc.width = mc.height = 64; const mx = mc.getContext("2d"); for (let i = 0; i < 90; i++) { const a = i * 2.4, l = 8 + (i * 37 % 17), z = 2 + i % 4; mx.fillStyle = `rgba(255,255,255,${.12 + (i % 5) * .06})`; mx.beginPath(); mx.arc(32 + Math.cos(a) * l, 32 + Math.sin(a) * l, z, 0, 7); mx.fill() } const mousse = new T.CanvasTexture(mc);
  sillage = [...Array(18)].map(() => { const m = new T.Mesh(new T.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: mousse, color: "#ffffff", transparent: true, opacity: 0, depthWrite: false })); m.position.y = .05; m.userData.v = 0; scene.add(m); return m });
  for (let i = 0; i < 3; i++) { const g = img("img/carte/poisson.webp", "poisson"); g.hidden = true; calque.append(g); poissons.push({ g, t: i * 2.3, x: 0, z: 0 }); const m = document.createElement("div"); m.className = "mouette"; m.innerHTML = '<svg viewBox="0 0 100 40"><path d="M50 26Q34 2 4 12 30 12 50 34 70 12 96 12 66 2 50 26z" fill="#fff"/></svg>'; m.style.zIndex = 5000; calque.append(m); mouettes.push(m) }
  rua = img("img/carte/rua.webp", "rua3d"); rua.style.zIndex = 5001; calque.append(rua);
  etoiles = [...Array(5)].map((_, i) => { const m = new T.Mesh(new T.BoxGeometry(3.4, .05, .05), new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 })); m.rotation.y = .5; m.userData.i = i; scene.add(m); return m });
  perles = [...Array(7)].map(() => { const d = img("img/carte/luiseille.webp", "perle3d"); calque.append(d); return { d, x: 0, z: 0 } });
  liens.forEach((a, i) => { a.addEventListener("pointerenter", () => survol = i); a.addEventListener("pointerleave", () => survol = -1); a.addEventListener("focus", () => survol = i); a.addEventListener("blur", () => survol = -1); a.addEventListener("click", e => { if (e.metaKey || e.ctrlKey || e.shiftKey || calme || lent) return; e.preventDefault(); visiter(i, aller) }) });
  const c = gl.domElement, pos = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) / W, (e.clientY - b.top) / H] }, sous = w => uI.findIndex((u, i) => Math.hypot(w.x - u.x, w.z + .6 - u.y) < Math.max(1.4, u.z) + .5);
  c.addEventListener("pointermove", e => { if (e.pointerType == "touch") return; const [u, v] = pos(e); souris.x = u - .5; souris.y = v - .5; survol = sous(auSol(u, v)); c.style.cursor = survol >= 0 ? "pointer" : "crosshair" });
  c.addEventListener("pointerleave", () => { souris.x = souris.y = 0; survol = -1 });
  c.addEventListener("click", e => { const w = auSol(...pos(e)), i = sous(w); if (i >= 0) liens[i].click(); else { clearTimeout(suite); suite = null; cible = w } });
  const dir = { KeyW: "h", KeyS: "b", KeyA: "g", KeyD: "d", ArrowLeft: "g", ArrowRight: "d" };
  addEventListener("keydown", e => { if (actif && dir[e.code] && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && !document.querySelector("dialog[open]") && !e.metaKey && !e.ctrlKey && !e.altKey && scrollY < H * .6) { tch[dir[e.code]] = 1; cible = null } });
  addEventListener("keyup", e => { if (dir[e.code]) tch[dir[e.code]] = 0 }); addEventListener("blur", () => { for (const x in tch) tch[x] = 0 });
  new ResizeObserver(() => { if (hero.clientWidth && (hero.clientWidth != W || Math.abs(hero.clientHeight - H) > 2)) { poser(); pas(.016) } }).observe(hero);
  new IntersectionObserver(e => { vu = e[0].isIntersecting; lancer() }).observe(hero); document.addEventListener("visibilitychange", lancer);
  score(); pret = true; return true;
};
let vu = true;
const voilure = () => { bat.style.backgroundImage = `url(img/carte/bat-${heure}${prises.length >= 7 ? "-or" : ""}.webp)` };
const score = () => { const e = document.getElementById("perles"); if (e) e.textContent = prises.length >= 7 ? "Voile dorée gagnée" : `Luiseilles : ${prises.length} sur 7` };
const visiter = (i, aller) => { clearTimeout(suite); if (but.i == i) { suite = null; return aller(ILES[i][0]) } but.i = i; const u = uI[i], r = Math.max(.6, u.z), d = V(bp.x - u.x, 0, bp.z - u.y).normalize().multiplyScalar(r * 1.15 + 1.2); cible = V(u.x + d.x, 0, u.y + d.z); but.p.set(u.x, 0, u.y); but.z = 1; hero.classList.add("zoom"); suite = setTimeout(() => { suite = null; aller(ILES[i][0]) }, 780) };
const poser = () => {
  W = hero.clientWidth; H = hero.clientHeight; if (!W) return; gl.setPixelRatio(lent ? 1 : Math.min(devicePixelRatio, 1.5)); gl.setSize(W, H, false); cam.aspect = W / H;
  const p = portrait = W / H < 1.05, z = Math.max(p ? 2.1 : 1.05, (p ? 19.5 : 47) / (28.4 * cam.aspect)); base.set(0, 41.5 * z, 39.4 * z); cam.position.copy(base); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); hero.classList.toggle("haut", p);
  { const g = auSol(...(p ? [.5, .47] : [.17, .42])), v = cam.position.clone().sub(g).normalize(); eau.material.uniforms.soleil.value.set(-v.x, v.y, -v.z); eau.material.uniforms.tache.value.set(g.x, g.z, p ? 7 : 11) }
  ech = p ? .95 : 1; iles.forEach((g, i) => { const q = ILES[i][p ? 5 : 4], w = auSol(q[0], p ? q[1] * .94 : q[1]), r = ILES[i][1]; uI[i].set(w.x, w.z, r > 0 ? r * ech : r); g.z = w.z; g.d.style.zIndex = Math.round(w.z * 10) + 1000 });
  const d = auSol(...(p ? [.5, .46] : [.355, .55])); bp.set(d.x, 0, d.z); cap = .5; cible = null; but.z = but.zc = 0; but.i = -1; hero.classList.remove("zoom");
  const P = p ? [[.5, .27], [.08, .31], [.92, .45], [.5, .6], [.07, .61], [.93, .75], [.5, .75]] : [[.24, .44], [.5, .38], [.715, .34], [.795, .47], [.58, .70], [.40, .70], [.17, .80]];
  perles.forEach((g, i) => { const w = auSol(...P[i]); g.x = w.x; g.z = w.z; g.d.style.zIndex = Math.round(w.z * 10) + 1000; g.d.hidden = prises.includes(i) });
};
const pas = dt => {
  tot += dt; const t = tot, f = Math.min(1, dt * 2.4); for (const c in teintes) teintes[c].lerp(k(HEURES[heure][c]), f); nuit += ((heure == "nuit" ? 1 : 0) - nuit) * f; { const u = eau.material.uniforms; u.nuit.value = nuit; u.t.value = t; u.refl.value += (HEURES[heure].r - u.refl.value) * f; u.ecl.value += (HEURES[heure].e - u.ecl.value) * f; u.rouge.value += (HEURES[heure].k - u.rouge.value) * f }
  // Caméra : léger suivi du pointeur, puis plongée vers l'île choisie
  souris.cx += (souris.x - souris.cx) * Math.min(1, dt * 3); souris.cy += (souris.y - souris.cy) * Math.min(1, dt * 3); but.zc += (but.z - but.zc) * Math.min(1, dt * 4.2);
  const z = but.zc * .8; cam.position.set(base.x + souris.cx * 3, base.y, base.z + souris.cy * 2).lerp(v3.set(but.p.x, 11, but.p.z + 10.4), z); vise.set(souris.cx * 1.2, 0, souris.cy).lerp(v3.set(but.p.x, .6, but.p.z), z); cam.lookAt(vise); cam.updateMatrixWorld(); cam.getWorldDirection(dirc);
  iles.forEach((g, i) => { g.haut += ((i == survol ? 1 : 0) - g.haut) * Math.min(1, dt * 9); placer(g.d, uI[i].x, ILES[i][3] * ech + (i == 11 ? Math.sin(t * 1.6) * .06 : i == ORAGE ? Math.sin(t * 1.2) * .08 : 0) + g.haut * .25, uI[i].y, ILES[i][2] * ech * (1 + g.haut * .05), i == 11 ? ` rotate(${(Math.sin(t * 1.3) * 3).toFixed(2)}deg)` : "") });
  // Bateau
  const b = bp; let dx = (tch.d || 0) - (tch.g || 0), dz = (tch.b || 0) - (tch.h || 0), vmax = 9;
  if (cible) { dx = cible.x - b.x; dz = cible.z - b.z; const l = Math.hypot(dx, dz); if (l < .35) { cible = null; dx = dz = 0 } else vmax = Math.max(suite ? 26 : 9, Math.min(l * 2, 30)) * (l < 3 ? Math.max(.35, l / 3) : 1) }
  const l = Math.hypot(dx, dz); vit += ((l ? vmax : 0) - vit) * Math.min(1, dt * 4);
  if (l) { let a = Math.atan2(-dz, dx) - cap; a = Math.atan2(Math.sin(a), Math.cos(a)); cap += a * Math.min(1, dt * 7); roulis += (Math.max(-9, Math.min(9, a * -14)) - roulis) * Math.min(1, dt * 5) } else roulis *= .95;
  if (vit > .05) {
    const c = Math.cos(cap), s = -Math.sin(cap); if (cible && l) { b.x += dx / l * Math.min(l, vit * dt); b.z += dz / l * Math.min(l, vit * dt) } else { b.x += c * vit * dt; b.z += s * vit * dt }
    uI.forEach((u, i) => { if (i == 11) return; const x = b.x - u.x, y = b.z - u.y, d = Math.hypot(x, y) || 1, m = u.z * 1.08 + 1.1; if (d < m) { b.x = u.x + x / d * m; b.z = u.y + y / d * m } });
    if (but.z == 0) { v3.set(b.x, 0, b.z).project(cam); if (Math.abs(v3.x) > .97 || Math.abs(v3.y) > .96) { const w = auSol((Math.max(-.96, Math.min(.96, v3.x)) + 1) / 2, (1 - Math.max(-.95, Math.min(.95, v3.y))) / 2); b.x = w.x; b.z = w.z } }
    if ((av += vit * dt) > .7) { av = 0; const m = sillage[ns++ % 18]; m.position.x = b.x - c * 1.2; m.position.z = b.z - s * 1.2; m.userData.v = 1 }
    perles.forEach((g, i) => { if (!g.d.hidden && Math.hypot(b.x - g.x, b.z - g.z) < 1.6) { g.d.hidden = true; prises.push(i); ecrire("nera-perles", prises); score(); if (prises.length == 7) voilure() } });
  }
  const im = ((Math.round(cap / (2 * Math.PI) * PAS) % PAS) + PAS) % PAS; bat.style.backgroundPosition = `${im % 6 * 20}% ${Math.floor(im / 6) * 100 / 3}%`; bat.style.zIndex = Math.round(b.z * 10) + 1001;
  placer(bat, b.x, .7 * ech * .8 + Math.sin(t * 1.9) * .06, b.z, 4.4 * (portrait ? .68 : .8), ` rotate(${(roulis + Math.sin(t * 1.5) * 1.6).toFixed(2)}deg)`);
  sillage.forEach(m => { const v = m.userData.v = Math.max(0, m.userData.v - dt * .9); m.visible = v > 0; m.material.opacity = v * .8; m.scale.setScalar(1 + (1 - v) * 2) });
  perles.forEach((g, i) => { if (!g.d.hidden) placer(g.d, g.x, .25 + Math.sin(t * 2 + i) * .1, g.z, 1.5) });
  mouettes.forEach((m, i) => { const a = t * (.2 + i * .05) + i * 2.1, r = 9 + i * 4; m.style.opacity = 1 - nuit; placer(m, Math.cos(a) * r * 1.7, 6 + i, Math.sin(a) * r, 1.9, ` rotate(${(Math.cos(a) * 24).toFixed(1)}deg) scaleY(${(.75 + Math.sin(t * 7 + i * 2) * .4).toFixed(2)})`) });
  poissons.forEach(o => { o.t += dt; const u = o.t % 7; if (u < dt * 1.5 || !o.x) { const w = auSol(.1 + Math.random() * .8, .2 + Math.random() * .7); o.ok = uI.every(q => Math.hypot(w.x - q.x, w.z - q.y) > Math.max(1, q.z) + 3); o.x = w.x || .1; o.z = w.z } if (o.g.hidden = !(o.ok && u < 1 && nuit < .4)) return; o.g.style.zIndex = Math.round(o.z * 10) + 1000; o.g.style.opacity = Math.min(1, u * 8, (1 - u) * 8); placer(o.g, o.x + u * 2.4, Math.sin(u * Math.PI) * 1.7 - .6, o.z, 1.5, ` rotate(${(u * 100 - 50).toFixed(1)}deg)`) });
  rua.style.opacity = Math.max(0, nuit * 1.4 - .4); if (nuit > .3) placer(rua, ((t * 1.1 + 24) % 76) - 38, 8, -2 + Math.sin(t * .13) * 6, 8, ` rotate(${(Math.sin(t * .7) * 3).toFixed(2)}deg)`);
  etoiles.forEach(m => { const u = (t * .35 + m.userData.i * .37) % 2; m.material.opacity = u < .5 ? Math.sin(u * 2 * Math.PI) * nuit * .8 : 0; m.position.set(-20 + m.userData.i * 11 + u * 22, 12 - u * 9, -12 + m.userData.i * 5) });
  // Étiquettes
  liens.forEach((a, i) => { v3.set(uI[i].x, 0, uI[i].y + (i == 11 ? 1.5 : i == ORAGE ? (portrait ? 2.3 : 3.1) : i == 9 ? 2.4 : ILES[i][1] * 1.02) * ech).project(cam); const w = a.offsetWidth / 2 + 8; a.style.transform = `translate(${Math.max(w, Math.min(W - w, (v3.x + 1) / 2 * W)).toFixed(1)}px,${Math.min(H - 54, (1 - v3.y) / 2 * H).toFixed(1)}px) translateX(-50%)`; a.classList.toggle("vif", i == survol || Math.hypot(b.x - uI[i].x, b.z - uI[i].y) < Math.max(.5, uI[i].z) * 1.1 + 1.6) });
  gl.render(scene, cam);
};
const boucle = n => { id = 0; const d = n - der; if (!lent && nb < 50 && ++nb > 12) { som += d; if (nb == 50 && som / 38 > 40) { lent = true; gl.setPixelRatio(.75); gl.setSize(W, H, false) } } pas(Math.min(.05, d / 1000 || .016)); der = n; if (actif && vu && !document.hidden) id = requestAnimationFrame(boucle) };
const lancer = () => { if (!pret || !actif || !vu || document.hidden || id) return; if (calme) { pas(.016); return } der = performance.now(); id = requestAnimationFrame(boucle) };
// Jour, couchant, nuit : la nouvelle image arrive en fondu sur l'ancienne
const changer = () => { voilure(); iles.forEach((g, i) => { const n = img(`img/carte/${heure}-${i}.webp`, "vient"); n.onload = () => { g.d.append(n); n.offsetWidth; n.classList.remove("vient"); setTimeout(() => { while (g.d.firstChild != n && g.d.contains(n)) g.d.firstChild.remove() }, 900) } }) };
return { monter, montrer() { actif = true; if (!pret) return; clearTimeout(suite); suite = null; poser(); lancer(); if (calme) pas(.6) }, cacher() { actif = false }, heure(h) { if (h && h != heure) { heure = h; ecrire("nera-heure", h); changer(); if (calme) { pas(1); pas(1) } } return heure } };
})();
