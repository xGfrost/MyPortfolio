import * as THREE from "three";
import { previewFor, projects } from "@/lib/project-data";

type MountOptions = { track: HTMLElement; stage: HTMLElement; canvas: HTMLCanvasElement; onFailure: () => void };
type Grid = { x: number; y: number; w: number; h: number; vw: number; vh: number; c: number; r: number };
type Card = {
  i: number; title: string; link: string; geo: THREE.PlaneGeometry; mat: THREE.ShaderMaterial; mesh: THREE.Mesh; rect: Grid | null;
  fallbackTexture?: THREE.Texture; videoTexture?: THREE.VideoTexture; video?: HTMLVideoElement; videoSrc?: string; failedVideo?: boolean;
};
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const CARD_W = 2.1, CARD_H = 1.32, GAP = .03, STEP = CARD_W + GAP, NX = 28, NY = 3, GZ = 8;
const RIB_A = .14, RIB_B = .63, FOV = 35, SAMPLES = 1200;

const vertexShader = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fragmentShader = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.075),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
}`;

export function mountRibbonScene({ track, stage, canvas, onFailure }: MountOptions): () => void {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch { onFailure(); return () => {}; }
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, .1, 100);
  const textureLoader = new THREE.TextureLoader();
  const placeholder = new THREE.DataTexture(new Uint8Array([19, 19, 19, 255]), 1, 1, THREE.RGBAFormat);
  placeholder.needsUpdate = true;
  const cards: Card[] = projects.map((project, i) => {
    const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
    const mat = new THREE.ShaderMaterial({
      vertexShader, fragmentShader, transparent: true, side: THREE.DoubleSide,
      uniforms: { map: { value: placeholder }, cover: { value: new THREE.Vector2(1, 1) }, aspect: { value: CARD_W / CARD_H }, ready: { value: 0 }, radius: { value: .018 } },
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);
    const video = project.video ? document.createElement("video") : undefined;
    if (video) {
      video.crossOrigin = "anonymous";
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      video.poster = previewFor(project);
    }
    return { i, title: project.title, link: project.link, geo, mat, mesh, rect: null, video, videoSrc: project.video };
  });

  const pts: THREE.Vector3[] = [];
  const PH0 = -1.5, PH1 = Math.PI * 2 + 1.35;
  for (let i = 0; i <= 160; i++) {
    const t = i / 160, ph = mix(PH0, PH1, t), cs = Math.cos(ph), u = 2 * t - 1;
    const depth = cs > 0 ? 7.6 + 16.4 * cs ** .9 : 7.6 + 2.2 * cs;
    const edge = .84 + .5 * span(.14 - t, 0, .14) + .8 * span(t, .84, 1);
    pts.push(new THREE.Vector3(edge * Math.sin(ph) * depth * .561, .5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * .63, -depth));
  }
  const path = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  path.arcLengthDivisions = 1500;
  const pathLength = path.getLength();
  const pathP: THREE.Vector3[] = [], pathT: THREE.Vector3[] = [];
  for (let i = 0; i <= SAMPLES; i++) { const u = i / SAMPLES; pathP.push(path.getPointAt(u)); pathT.push(path.getTangentAt(u)); }
  const op = new THREE.Vector3(), ot = new THREE.Vector3(), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), vp = new THREE.Vector3();
  const at = (s: number) => {
    const f = clamp(s / pathLength) * SAMPLES, i = Math.min(SAMPLES - 1, Math.floor(f)), k = f - i;
    op.lerpVectors(pathP[i], pathP[i + 1], k);
    ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
  };
  const poseRibbon = (card: Card, head: number) => {
    const pos = card.geo.attributes.position as THREE.BufferAttribute, centre = head - card.i * STEP;
    for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) {
      const k = iy * (NX + 1) + ix, lu = ix / NX - .5, lv = .5 - iy / NY;
      at(centre + lu * CARD_W);
      up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
      vp.copy(op).addScaledVector(up, lv * CARD_H);
      pos.setXYZ(k, vp.x, vp.y, vp.z);
    }
    pos.needsUpdate = true;
  };
  let W = 1, H = 1, asp = 1, cols = 3, rows = 2, tanH = .3153;
  let grids: Grid[] = [];
  const resize = () => {
    W = stage.clientWidth; H = stage.clientHeight; asp = W / H;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    camera.aspect = asp;
    camera.fov = asp < 16 / 9 ? Math.atan(.561 / asp) * 360 / Math.PI : FOV;
    camera.updateProjectionMatrix();
    tanH = Math.tan(camera.fov * Math.PI / 360);
    cols = asp < .9 ? 2 : 3; rows = asp < .9 ? 3 : 2;
    grids = cards.map((_, i) => {
      const vh = 2 * GZ * tanH, vw = vh * asp, gw = Math.min(vw * (cols === 3 ? .74 : .92), cols === 2 ? vh * .92 : Infinity), gap = gw * (cols === 2 ? .025 : .017);
      const cw = (gw - gap * (cols - 1)) / cols, ch = cw / (CARD_W / CARD_H), gh = ch * rows + gap * 1.6 * (rows - 1);
      const c = i % cols, r = Math.floor(i / cols);
      return { x: -gw / 2 + cw / 2 + c * (cw + gap), y: gh / 2 - ch / 2 - r * (ch + gap * 1.6) - (cols === 2 ? vh * .05 : 0), w: cw, h: ch, vw, vh, c, r };
    });
    readScroll();
  };
  const poseGrid = (card: Card, q: number) => {
    const g = grids[card.i], pos = card.geo.attributes.position as THREE.BufferAttribute;
    const dx = (g.c - (cols - 1) / 2) * 1.2, dy = g.r < rows / 2 ? 1 : -1;
    const ox = dx * g.vw * .62 * (1 - q), oy = dy * g.vh * (g.c === 1 ? .95 : .34) * (1 - q), tilt = (1 - q) * .22 * (g.c - 1 || .5) * dy;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    for (let iy = 0; iy <= NY; iy++) for (let ix = 0; ix <= NX; ix++) {
      const k = iy * (NX + 1) + ix, x = (ix / NX - .5) * g.w, y = (.5 - iy / NY) * g.h;
      pos.setXYZ(k, g.x + ox + x * cs - y * sn, g.y + oy + x * sn + y * cs, -GZ - (1 - q) * .6 * Math.sin(ix / NX * Math.PI));
    }
    pos.needsUpdate = true;
    card.rect = g;
  };
  const lineOne = stage.querySelector<HTMLElement>("[data-ribbon-line-one]")!;
  const lineTwo = stage.querySelector<HTMLElement>("[data-ribbon-line-two]")!;
  const caption = stage.querySelector<HTMLElement>("[data-ribbon-caption]")!;
  const intro = stage.querySelectorAll<HTMLElement>("[data-ribbon-intro]");
  const identity = stage.querySelector<HTMLElement>("[data-ribbon-identity]")!;
  const rule = stage.querySelector<HTMLElement>("[data-ribbon-rule]")!;
  const name = stage.querySelector<HTMLElement>("[data-ribbon-name]")!;
  let target = 0, p = 0, frame = 0, visible = true, disposed = false, mediaLoaded = false;
  // The mobile browser toolbar can make innerHeight differ from the svh stage.
  const readScroll = () => { target = clamp(-track.getBoundingClientRect().top / Math.max(1, track.offsetHeight - stage.clientHeight)); };
  const render = () => {
    const rise = 1 - out(span(p, 0, .12)), run = mix(-50, 100, span(p, 0, .58));
    lineOne.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`;
    lineTwo.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`;
    caption.style.opacity = String(1 - span(p, .52, .57));
    caption.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;
    intro.forEach(element => { element.style.opacity = String(1 - span(p, 0, .05)); });
    identity.style.opacity = String(1 - span(p, .1, .22));
    rule.style.transform = `scaleX(${ease(span(p, .72, .86))})`;
    const head = mix(0, pathLength + cards.length * STEP, span(p, RIB_A, RIB_B));
    for (const card of cards) {
      const s = head - card.i * STEP, end = pathLength - CARD_W;
      if (s < end) {
        card.mesh.visible = s > CARD_W; card.rect = null;
        if (card.mesh.visible) poseRibbon(card, head);
      } else if (card.i < cols * rows) {
        const st = mix(RIB_A, RIB_B, (end + card.i * STEP) / (pathLength + cards.length * STEP));
        const q = out(span(p, st, st + .13));
        card.mesh.visible = q > .001;
        if (card.mesh.visible) poseGrid(card, q);
      } else { card.mesh.visible = false; card.rect = null; }
    }
    renderer.render(scene, camera);
  };
  const pauseVideos = () => cards.forEach(card => { if (card.video && !card.video.paused) card.video.pause(); });
  const syncVideos = () => cards.forEach(card => {
    const video = card.video;
    if (!video || card.failedVideo) return;
    if (!card.mesh.visible) { if (!video.paused) video.pause(); return; }
    if (!video.src && card.videoSrc) { video.src = card.videoSrc; video.load(); }
    if (video.readyState >= 2 && video.paused) void video.play().catch(() => {});
  });
  const loop = () => {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    p += (target - p) * .09;
    if (Math.abs(target - p) < .00005) p = target;
    render();
    syncVideos();
    frame = requestAnimationFrame(loop);
  };
  const resume = () => { if (!frame && visible && !document.hidden && !disposed) frame = requestAnimationFrame(loop); };
  const intersection = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) resume(); else { cancelAnimationFrame(frame); frame = 0; pauseVideos(); } }, { rootMargin: "100px" });
  const hover = (event: PointerEvent) => {
    let hit: Card | null = null;
    if (p > .86) {
      const nx = event.clientX / W - .5, ny = .5 - event.clientY / H;
      for (const card of cards) {
        const g = card.rect;
        if (g && Math.abs(nx * g.vw - g.x) < g.w / 2 && Math.abs(ny * g.vh - g.y) < g.h / 2) hit = card;
      }
    }
    name.style.opacity = hit ? "1" : "0";
    stage.style.cursor = hit ? "pointer" : "";
    if (hit) {
      name.textContent = hit.title;
      name.style.transform = `translate(${event.clientX + 14}px,${event.clientY + 16}px)`;
    }
  };
  const click = (event: MouseEvent) => {
    if (p <= .86) return;
    const nx = event.clientX / W - .5, ny = .5 - event.clientY / H;
    const hit = cards.find(card => { const g = card.rect; return g && Math.abs(nx * g.vw - g.x) < g.w / 2 && Math.abs(ny * g.vh - g.y) < g.h / 2; });
    if (hit) window.open(hit.link, "_blank", "noopener,noreferrer");
  };
  const contextLost = (event: Event) => { event.preventDefault(); cleanup(); onFailure(); };
  const visibility = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; pauseVideos(); } else resume(); };
  canvas.addEventListener("webglcontextlost", contextLost);
  stage.addEventListener("pointermove", hover);
  stage.addEventListener("click", click);
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("resize", resize);
  resize();
  readScroll();
  intersection.observe(track);
  resume();
  // The local project files are screenshots. They become textures only while the hero is in view.
  const loadMedia = () => {
    if (mediaLoaded || disposed) return;
    mediaLoaded = true;
    cards.forEach((card, i) => {
      textureLoader.load(previewFor(projects[i]), texture => {
        if (disposed) { texture.dispose(); return; }
        texture.colorSpace = THREE.NoColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
        const image = texture.image as HTMLImageElement;
        const imageAspect = image.width / image.height, cardAspect = CARD_W / CARD_H;
        if (!card.videoTexture) {
          card.mat.uniforms.cover.value.set(imageAspect > cardAspect ? cardAspect / imageAspect : 1, imageAspect > cardAspect ? 1 : imageAspect / cardAspect);
          card.mat.uniforms.map.value = texture;
        }
        card.mat.uniforms.ready.value = 1;
        card.fallbackTexture = texture;
        resume();
      }, undefined, () => { /* The dark shader placeholder remains visible. */ });
      if (card.video) {
        const video = card.video;
        video.addEventListener("loadeddata", () => {
          if (disposed || card.videoTexture) return;
          const texture = new THREE.VideoTexture(video);
          texture.colorSpace = THREE.NoColorSpace;
          texture.minFilter = THREE.LinearFilter;
          texture.magFilter = THREE.LinearFilter;
          texture.generateMipmaps = false;
          const videoAspect = video.videoWidth / video.videoHeight, cardAspect = CARD_W / CARD_H;
          card.mat.uniforms.cover.value.set(videoAspect > cardAspect ? cardAspect / videoAspect : 1, videoAspect > cardAspect ? 1 : videoAspect / cardAspect);
          card.mat.uniforms.map.value = texture;
          card.mat.uniforms.ready.value = 1;
          card.videoTexture = texture;
          resume();
        });
        video.addEventListener("error", () => {
          card.failedVideo = true;
          video.pause();
          card.videoTexture?.dispose();
          card.videoTexture = undefined;
          card.mat.uniforms.map.value = card.fallbackTexture ?? placeholder;
          card.mat.uniforms.ready.value = card.fallbackTexture ? 1 : 0;
          const image = card.fallbackTexture?.image as HTMLImageElement | undefined;
          if (image) {
            const imageAspect = image.width / image.height, cardAspect = CARD_W / CARD_H;
            card.mat.uniforms.cover.value.set(imageAspect > cardAspect ? cardAspect / imageAspect : 1, imageAspect > cardAspect ? 1 : imageAspect / cardAspect);
          }
        });
      }
    });
  };
  const mediaObserver = new IntersectionObserver(entries => { if (entries[0].isIntersecting) { loadMedia(); mediaObserver.disconnect(); } }, { rootMargin: "150px" });
  mediaObserver.observe(track);
  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    intersection.disconnect();
    mediaObserver.disconnect();
    canvas.removeEventListener("webglcontextlost", contextLost);
    stage.removeEventListener("pointermove", hover);
    stage.removeEventListener("click", click);
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("scroll", readScroll);
    window.removeEventListener("resize", resize);
    cards.forEach(card => {
      card.video?.pause();
      card.video?.removeAttribute("src");
      card.geo.dispose();
      card.mat.dispose();
      card.videoTexture?.dispose();
      card.fallbackTexture?.dispose();
    });
    placeholder.dispose();
    renderer.dispose();
  };
  return cleanup;
}
