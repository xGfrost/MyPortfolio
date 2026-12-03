import * as THREE from "three";

export type MonolithScene = {
  setProgress(progress: number): void;
  getFaceCorners(): Array<{ x: number; y: number }> | null;
  getFrontFace(): { corners: Array<{ x: number; y: number }>; facing: number } | null;
  dispose(): void;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const phase = (value: number, start: number, end: number) =>
  clamp01((value - start) / (end - start));
const smooth = (value: number) => value * value * (3 - 2 * value);
const mix = (a: number, b: number, value: number) => a + (b - a) * value;
const stoneWidth = 2.75;
const stoneHeight = 4.4;
const stoneDepth = .105;

const waterVertex = /* glsl */ `
  uniform float uTime;
  uniform float uWake;
  varying vec3 vWorld;
  varying float vHeight;

  float waves(vec2 p, float t) {
    float broad = sin(dot(p, vec2(.76, .42)) * 1.36 + t * .49) * .022;
    broad += sin(dot(p, vec2(-.31, .95)) * 2.15 - t * .57) * .011;
    float radius = length(p);
    float wake = sin(radius * 5.3 - t * 2.35) * exp(-radius * .47);
    return broad + wake * .014 * uWake;
  }

  void main() {
    vec3 displaced = position;
    displaced.y += waves(position.xz, uTime);
    vHeight = displaced.y;
    vec4 world = modelMatrix * vec4(displaced, 1.);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const waterFragment = /* glsl */ `
  uniform sampler2D uReflection;
  uniform mat4 uReflectionMatrix;
  uniform vec3 uCamera;
  uniform vec3 uSunDirection;
  uniform float uTime;
  uniform float uWake;
  uniform float uReflectionStrength;
  uniform float uLift;
  varying vec3 vWorld;
  varying float vHeight;

  float waves(vec2 p, float t) {
    float broad = sin(dot(p, vec2(.76, .42)) * 1.36 + t * .49) * .022;
    broad += sin(dot(p, vec2(-.31, .95)) * 2.15 - t * .57) * .011;
    float radius = length(p);
    float wake = sin(radius * 5.3 - t * 2.35) * exp(-radius * .47);
    return broad + wake * .014 * uWake;
  }

  void main() {
    float eps = .08;
    float dx = waves(vWorld.xz + vec2(eps, 0.), uTime) - waves(vWorld.xz - vec2(eps, 0.), uTime);
    float dz = waves(vWorld.xz + vec2(0., eps), uTime) - waves(vWorld.xz - vec2(0., eps), uTime);
    vec3 normal = normalize(vec3(-dx, eps * 2., -dz));
    vec2 small = vec2(
      sin(vWorld.x * 8.4 + uTime * 2.1) + sin(vWorld.z * 12.7 - uTime * 1.8),
      sin(vWorld.z * 9.1 + uTime * 1.65) + cos(vWorld.x * 11.8 + uTime * 2.25)
    ) * .006;
    normal = normalize(normal + vec3(small.x, 0., small.y));

    vec3 viewDirection = normalize(uCamera - vWorld);
    float ndv = clamp(dot(normal, viewDirection), 0., 1.);
    float fresnel = .0204 + .9796 * pow(1. - ndv, 5.);
    vec3 deep = vec3(.0005, .0015, .003);
    vec3 surface = vec3(.002, .005, .011);
    vec3 color = mix(deep, surface, clamp(normal.y * .65 + vHeight * .85, 0., 1.));

    vec4 projected = uReflectionMatrix * vec4(vWorld, 1.);
    vec2 reflectionUv = projected.xy / max(projected.w, .001);
    reflectionUv += normal.xz * .009;
    reflectionUv.x += sin(vWorld.z * 18. + uTime * .7) * .002;
    float inside = step(0., reflectionUv.x) * step(reflectionUv.x, 1.) *
                   step(0., reflectionUv.y) * step(reflectionUv.y, 1.);
    vec3 reflection = texture2D(uReflection, reflectionUv).rgb;
    color = mix(color, reflection, inside * uReflectionStrength * (.43 + fresnel * .5) * exp(-length(vWorld.xz) * .105));
    float contact = exp(-dot(vWorld.xz, vWorld.xz) * .22) * (1. - uLift * .8);
    float darkTrail = exp(-abs(vWorld.x) * 1.6) * exp(-max(vWorld.z, 0.) * .22);
    color *= 1. - contact * .22 - darkTrail * .18;

    vec3 reflectedLight = reflect(-normalize(uSunDirection), normal);
    float glint = pow(max(dot(reflectedLight, viewDirection), 0.), 185.);
    float broadGlint = pow(max(dot(reflectedLight, viewDirection), 0.), 48.);
    color += vec3(.35, .48, .7) * (glint * .18 + broadGlint * .003);
    color += vec3(.004, .011, .025) * fresnel;
    float rippleMarks = pow(max(sin(vWorld.z * 47. - uTime * .65) *
      sin(vWorld.x * 19. + vWorld.z * 2.7), 0.), 11.);
    float rippleField = exp(-abs(vWorld.x) * .42) *
      smoothstep(.3, 2.4, vWorld.z) * exp(-max(vWorld.z, 0.) * .07);
    color += vec3(.026, .041, .064) * rippleMarks * rippleField;

    float distanceFog = 1. - exp(-pow(length(uCamera - vWorld) * .008, 2.));
    color = mix(color, vec3(.008, .017, .035), distanceFog);
    gl_FragColor = vec4(color, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const skyVertex = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;

const skyFragment = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vec3 direction = normalize(vDirection);
    float height = direction.y;
    vec3 horizon = vec3(.02, .033, .058);
    vec3 zenith = vec3(.0005, .0012, .003);
    vec3 color = mix(horizon, zenith, smoothstep(0., .64, height));
    float haze = exp(-pow((height - .018) * 17., 2.));
    color += vec3(.015, .032, .06) * haze;
    float rightGlow = exp(-pow((direction.x - .23) * 4.7, 2.) - pow((height - .008) * 18., 2.));
    color += vec3(.075, .105, .145) * rightGlow;
    float horizonSource = exp(-pow((direction.x - .17) * 13., 2.) - pow(height * 52., 2.));
    color += vec3(.24, .28, .33) * horizonSource;
    gl_FragColor = vec4(color, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Mounts a progress-controlled 12-second scene. The final camera pose is stable for DOM projection. */
export function mountMonolithScene(
  canvas: HTMLCanvasElement,
  onFailure: () => void,
): MonolithScene {
  let renderer: THREE.WebGLRenderer;
  let failed = false;
  let disposed = false;
  const fail = () => {
    if (!failed && !disposed) {
      failed = true;
      onFailure();
    }
  };
  const empty: MonolithScene = { setProgress: () => {}, getFaceCorners: () => null, getFrontFace: () => null, dispose: () => {} };

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    fail();
    return empty;
  }

  const allocated: Array<{ dispose(): void }> = [];
  let cleanupPartial: (() => void) | undefined;
  try {

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .9;
  renderer.setClearColor(0x030507, 1);
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x060d1a, .006);
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 320);
  const mirrorCamera = new THREE.PerspectiveCamera(38, 1, .1, 320);
  const cameraTarget = new THREE.Vector3();
  const mirrorTarget = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  const skyGeometry = new THREE.SphereGeometry(180, 24, 12);
  allocated.push(skyGeometry);
  const skyMaterial = new THREE.ShaderMaterial({
    vertexShader: skyVertex,
    fragmentShader: skyFragment,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  allocated.push(skyMaterial);
  const sky = new THREE.Mesh(skyGeometry, skyMaterial);
  sky.frustumCulled = false;
  scene.add(sky);

  const monument = new THREE.Group();
  const environmentPixels = new Uint8Array(256 * 128 * 4);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) {
    const u = x / 256, v = y / 128, offset = (y * 256 + x) * 4;
    const horizon = Math.exp(-(((v - .51) / .085) ** 2));
    const softbox = Math.exp(-(((u - .28) / .055) ** 2) - (((v - .3) / .15) ** 2));
    const rear = Math.exp(-(((u - .71) / .065) ** 2) - (((v - .47) / .13) ** 2));
    environmentPixels[offset] = Math.min(255, 2 + horizon * 7 + softbox * 145 + rear * 48);
    environmentPixels[offset + 1] = Math.min(255, 4 + horizon * 14 + softbox * 179 + rear * 82);
    environmentPixels[offset + 2] = Math.min(255, 8 + horizon * 30 + softbox * 220 + rear * 125);
    environmentPixels[offset + 3] = 255;
  }
  const environment = new THREE.DataTexture(environmentPixels, 256, 128, THREE.RGBAFormat);
  allocated.push(environment);
  environment.colorSpace = THREE.SRGBColorSpace;
  environment.mapping = THREE.EquirectangularReflectionMapping;
  environment.needsUpdate = true;
  const pmrem = new THREE.PMREMGenerator(renderer);
  allocated.push(pmrem);
  const environmentTarget = pmrem.fromEquirectangular(environment);
  allocated.push(environmentTarget);
  pmrem.dispose();
  const stoneGeometry = new THREE.BoxGeometry(stoneWidth, stoneHeight, stoneDepth);
  allocated.push(stoneGeometry);
  const texturePixels = new Uint8Array(128 * 256 * 4);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 128; x++) {
    const offset = (y * 128 + x) * 4;
    const grain = Math.sin(x * 91.7 + y * 43.1) * Math.sin(x * 15.3 - y * 71.9);
    const vein = Math.sin(x * .23 + Math.sin(y * .041) * 2.7) * .12;
    const value = Math.round(125 + grain * 9 + vein * 14);
    texturePixels[offset] = texturePixels[offset + 1] = texturePixels[offset + 2] = value;
    texturePixels[offset + 3] = 255;
  }
  const imperfections = new THREE.DataTexture(texturePixels, 128, 256, THREE.RGBAFormat);
  allocated.push(imperfections);
  imperfections.needsUpdate = true;
  imperfections.colorSpace = THREE.NoColorSpace;
  imperfections.minFilter = THREE.LinearFilter;
  imperfections.magFilter = THREE.LinearFilter;
  const stoneMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x0c1826,
    metalness: .2,
    roughness: .25,
    clearcoat: .8,
    clearcoatRoughness: .18,
    envMap: environmentTarget.texture,
    envMapIntensity: .7,
    bumpMap: imperfections,
    bumpScale: .003,
    side: THREE.FrontSide,
  });
  allocated.push(stoneMaterial);
  const stone = new THREE.Mesh(stoneGeometry, stoneMaterial);
  stone.castShadow = false;
  monument.add(stone);

  // Narrow, subdued bevels make the slab read as a solid object at grazing angles.
  const rimGeometry = new THREE.BoxGeometry(stoneWidth + .012, stoneHeight + .012, stoneDepth - .005);
  allocated.push(rimGeometry);
  const rimMaterial = new THREE.MeshStandardMaterial({
    color: 0x54789e,
    metalness: .7,
    roughness: .17,
    emissive: 0x1a314d,
    emissiveIntensity: .28,
    side: THREE.BackSide,
  });
  allocated.push(rimMaterial);
  const rim = new THREE.Mesh(rimGeometry, rimMaterial);
  monument.add(rim);
  const glintGeometry = new THREE.PlaneGeometry(stoneWidth - .012, stoneHeight - .012);
  allocated.push(glintGeometry);
  const glintMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vUv; void main(){
      float diagonal = exp(-pow((vUv.x + vUv.y - 1.02) * 4.8, 2.));
      float upper = diagonal * (1. - smoothstep(.12,.61,vUv.x)) * smoothstep(.48,.89,vUv.y);
      float lower = diagonal * smoothstep(.52,.91,vUv.x) * (1. - smoothstep(.12,.57,vUv.y));
      float sheen = diagonal * .035 + upper * .23 + lower * .27;
      gl_FragColor=vec4(.28,.42,.61,sheen);
    }`,
  });
  allocated.push(glintMaterial);
  const glint = new THREE.Mesh(glintGeometry, glintMaterial);
  glint.position.z = stoneDepth / 2 + .0015;
  monument.add(glint);
  const frontZ = stoneDepth / 2 + .003;
  const edgeGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-stoneWidth / 2, stoneHeight / 2, frontZ),
    new THREE.Vector3(stoneWidth / 2, stoneHeight / 2, frontZ),
    new THREE.Vector3(stoneWidth / 2, stoneHeight / 2, frontZ),
    new THREE.Vector3(stoneWidth / 2, -stoneHeight / 2, frontZ),
    new THREE.Vector3(stoneWidth / 2, -stoneHeight / 2, frontZ),
    new THREE.Vector3(-stoneWidth / 2, -stoneHeight / 2, frontZ),
    new THREE.Vector3(-stoneWidth / 2, -stoneHeight / 2, frontZ),
    new THREE.Vector3(-stoneWidth / 2, stoneHeight / 2, frontZ),
  ]);
  allocated.push(edgeGeometry);
  const edgeMaterial = new THREE.LineBasicMaterial({ color: 0xa8c9ed, transparent: true, opacity: .65, toneMapped: false });
  allocated.push(edgeMaterial);
  const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
  monument.add(edges);
  scene.add(monument);

  const hazeGeometry = new THREE.PlaneGeometry(14, 3);
  allocated.push(hazeGeometry);
  const hazeMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vUv; void main(){vec2 q=(vUv-.5)*vec2(1.,2.);float a=exp(-dot(q,q)*15.)*.055;gl_FragColor=vec4(.35,.55,.9,a);}`,
  });
  allocated.push(hazeMaterial);
  const haze = new THREE.Mesh(hazeGeometry, hazeMaterial);
  haze.position.set(1.8, .75, -5);
  scene.add(haze);

  const ambient = new THREE.HemisphereLight(0x4d668b, 0x030609, .5);
  const key = new THREE.DirectionalLight(0xb9d9ff, 2.2);
  key.position.set(-5, 8, 7);
  const edge = new THREE.DirectionalLight(0x648fc4, 2.4);
  edge.position.set(4, 4, -4);
  scene.add(ambient, key, edge);

  const reflection = new THREE.WebGLRenderTarget(512, 512, {
    depthBuffer: true,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
  });
  allocated.push(reflection);
  reflection.texture.colorSpace = THREE.LinearSRGBColorSpace;
  const reflectionMatrix = new THREE.Matrix4();
  const bias = new THREE.Matrix4().set(
    .5, 0, 0, .5,
    0, .5, 0, .5,
    0, 0, .5, .5,
    0, 0, 0, 1,
  );
  const sunDirection = key.position.clone().normalize();
  const waterGeometry = new THREE.PlaneGeometry(220, 220, 160, 160);
  allocated.push(waterGeometry);
  waterGeometry.rotateX(-Math.PI / 2);
  const waterMaterial = new THREE.ShaderMaterial({
    vertexShader: waterVertex,
    fragmentShader: waterFragment,
    uniforms: {
      uTime: { value: 0 },
      uWake: { value: 0 },
      uReflection: { value: reflection.texture },
      uReflectionMatrix: { value: reflectionMatrix },
      uCamera: { value: camera.position },
      uSunDirection: { value: sunDirection },
      uReflectionStrength: { value: .78 },
      uLift: { value: 0 },
    },
    side: THREE.DoubleSide,
  });
  allocated.push(waterMaterial);
  const water = new THREE.Mesh(waterGeometry, waterMaterial);
  water.frustumCulled = false;
  scene.add(water);

  let progress = 0;
  let frame = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let slowFrames = 0;
  let fastFrames = 0;
  let faceCorners: Array<{ x: number; y: number }> | null = null;
  let frontFace: ReturnType<MonolithScene["getFrontFace"]> = null;

  const resize = () => {
    if (disposed || failed) return;
    const bounds = canvas.getBoundingClientRect();
    const nextWidth = Math.max(1, Math.round(bounds.width || canvas.clientWidth));
    const nextHeight = Math.max(1, Math.round(bounds.height || canvas.clientHeight));
    const nextDpr = Math.min(window.devicePixelRatio || 1, dpr);
    if (nextWidth === width && nextHeight === height && nextDpr === renderer.getPixelRatio()) return;
    width = nextWidth;
    height = nextHeight;
    renderer.setPixelRatio(nextDpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    mirrorCamera.aspect = camera.aspect;
    mirrorCamera.updateProjectionMatrix();
    const reflectionWidth = Math.max(256, Math.min(1024, Math.round(width * nextDpr * .62)));
    const reflectionHeight = Math.max(256, Math.min(1024, Math.round(height * nextDpr * .62)));
    reflection.setSize(reflectionWidth, reflectionHeight);
    updatePose();
    schedule();
  };

  const updatePose = () => {
    if (disposed || failed || width < 1 || height < 1) return;

    const lift = smooth(phase(progress, .57, .83));
    const turn = smooth(phase(progress, .57, .72));
    const pivot = smooth(phase(progress, .66, .83));
    const approach = smooth(phase(progress, 0, .94));
    const settle = smooth(phase(progress, .83, 1));
    monument.position.set(0, mix(stoneHeight * .5, 3.4, lift), 0);
    monument.rotation.set(0, mix(-.035, Math.PI, turn), -Math.PI * .5 * pivot);
    monument.rotation.x = mix(.055, 0, settle);

    const mobileDistance = Math.max(1, 1.12 / camera.aspect);
    camera.position.set(
      mix(.45, 0, approach),
      mix(1.17, 2.78, approach),
      mix(10.2, 7.1, approach) * mobileDistance,
    );
    cameraTarget.set(0, mix(2.47, 2.75, approach), 0);
    camera.lookAt(cameraTarget);
    camera.updateMatrixWorld();
    stone.updateWorldMatrix(true, false);
    const projectedFace = [
      [-stoneWidth / 2, -stoneHeight / 2], [-stoneWidth / 2, stoneHeight / 2],
      [stoneWidth / 2, stoneHeight / 2], [stoneWidth / 2, -stoneHeight / 2],
    ].map(([x, y]) => {
      const point = stone.localToWorld(new THREE.Vector3(x, y, -stoneDepth / 2 - .001)).project(camera);
      return { x: (point.x + 1) * width / 2, y: (1 - point.y) * height / 2 };
    });
    projectedFace.sort((a, b) => a.y - b.y);
    const top = projectedFace.slice(0, 2).sort((a, b) => a.x - b.x);
    const bottom = projectedFace.slice(2).sort((a, b) => a.x - b.x);
    faceCorners = [top[0], top[1], bottom[1], bottom[0]];
    // The DOM text plane is projected from the same physical front surface as the stone.
    // Preserve corner order through rotation so the text inherits its perspective.
    const frontCorners = [
      [-stoneWidth / 2, stoneHeight / 2], [stoneWidth / 2, stoneHeight / 2],
      [stoneWidth / 2, -stoneHeight / 2], [-stoneWidth / 2, -stoneHeight / 2],
    ].map(([x, y]) => {
      const point = stone.localToWorld(new THREE.Vector3(x, y, stoneDepth / 2 + .004)).project(camera);
      return { x: (point.x + 1) * width / 2, y: (1 - point.y) * height / 2 };
    });
    const center = stone.getWorldPosition(new THREE.Vector3());
    const normal = new THREE.Vector3(0, 0, 1).transformDirection(stone.matrixWorld);
    frontFace = {
      corners: frontCorners,
      facing: normal.dot(camera.position.clone().sub(center).normalize()),
    };
    sky.position.copy(camera.position);
    waterMaterial.uniforms.uTime.value = progress * 12;
    waterMaterial.uniforms.uWake.value = smooth(phase(progress, .12, .36)) *
      (1 - smooth(phase(progress, .6, .94)));
    waterMaterial.uniforms.uLift.value = lift;
    key.position.x = mix(-5, 4, smooth(phase(progress, .31, .56)));
    sunDirection.copy(key.position).normalize();

    mirrorCamera.position.copy(camera.position);
    mirrorCamera.position.y *= -1;
    mirrorTarget.copy(cameraTarget);
    mirrorTarget.y *= -1;
    mirrorCamera.up.copy(up).multiplyScalar(-1);
    mirrorCamera.lookAt(mirrorTarget);
    mirrorCamera.updateMatrixWorld();
    mirrorCamera.projectionMatrix.copy(camera.projectionMatrix);
    mirrorCamera.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    reflectionMatrix.copy(bias).multiply(mirrorCamera.projectionMatrix).multiply(mirrorCamera.matrixWorldInverse);
  };

  const render = () => {
    frame = 0;
    if (disposed || failed || width < 1 || height < 1) return;
    const renderStart = performance.now();
    updatePose();
    try {
      water.visible = false;
      edges.visible = false;
      renderer.clippingPlanes = [new THREE.Plane(up, 0)];
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.setRenderTarget(reflection);
      renderer.clear();
      renderer.render(scene, mirrorCamera);
      renderer.setRenderTarget(null);
      renderer.clippingPlanes = [];
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      water.visible = true;
      edges.visible = true;
      renderer.render(scene, camera);
      const duration = performance.now() - renderStart;
      slowFrames = duration > 26 ? slowFrames + 1 : 0;
      fastFrames = duration < 12 ? fastFrames + 1 : 0;
      if (slowFrames >= 5 && dpr > .8) {
        dpr = Math.max(.8, dpr - .2);
        slowFrames = 0;
        resize();
      } else if (fastFrames >= 24 && dpr < Math.min(window.devicePixelRatio || 1, 1.8)) {
        dpr = Math.min(1.8, window.devicePixelRatio || 1, dpr + .15);
        fastFrames = 0;
        resize();
      }
    } catch {
      renderer.setRenderTarget(null);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      edges.visible = true;
      fail();
    }
  };

  function schedule() {
    if (!frame && !disposed && !failed) frame = window.requestAnimationFrame(render);
  }

  const onContextLost = (event: Event) => {
    event.preventDefault();
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    fail();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);
  const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
  observer?.observe(canvas);
  window.addEventListener("resize", resize, { passive: true });
  cleanupPartial = () => {
    if (frame) window.cancelAnimationFrame(frame);
    observer?.disconnect();
    window.removeEventListener("resize", resize);
    canvas.removeEventListener("webglcontextlost", onContextLost);
  };
  dpr = Math.min(window.devicePixelRatio || 1, 1.8);
  resize();

  return {
    getFaceCorners() { return faceCorners; },
    getFrontFace() { return frontFace; },
    setProgress(value: number) {
      if (disposed || failed) return;
      const next = Number.isFinite(value) ? clamp01(value) : 0;
      if (next !== progress) {
        progress = next;
        updatePose();
        schedule();
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      scene.remove(sky, monument, water, haze, ambient, key, edge);
      hazeGeometry.dispose();
      hazeMaterial.dispose();
      skyGeometry.dispose();
      skyMaterial.dispose();
      stoneGeometry.dispose();
      stoneMaterial.dispose();
      imperfections.dispose();
      environment.dispose();
      environmentTarget.dispose();
      rimGeometry.dispose();
      rimMaterial.dispose();
      glintGeometry.dispose();
      glintMaterial.dispose();
      edgeGeometry.dispose();
      edgeMaterial.dispose();
      waterGeometry.dispose();
      waterMaterial.dispose();
      reflection.dispose();
      renderer.dispose();
    },
  };
  } catch {
    cleanupPartial?.();
    for (const resource of allocated.reverse()) {
      try { resource.dispose(); } catch { /* Preserve the fallback path. */ }
    }
    renderer.dispose();
    fail();
    return empty;
  }
}
