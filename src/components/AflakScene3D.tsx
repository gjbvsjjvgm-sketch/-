import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Eye, EyeOff, Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { CORRIDOR_COUNTRIES } from '../data/aflakData';

export type CameraPresetId = 'overview' | 'hub' | 'orbits' | 'top';

interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'overview', label: 'النظرة الشاملة', position: [6.8, 4.3, 7.6], target: [0, 1.35, 0] },
  { id: 'hub', label: 'برج الرياض', position: [3.6, 2.2, 4.1], target: [0, 1.65, 0] },
  { id: 'orbits', label: 'المسارات الفلكية', position: [7.8, 2.9, -4.6], target: [0, 1.2, 0] },
  { id: 'top', label: 'المنظور العلوي', position: [0.2, 9.6, 2.2], target: [0, 0.8, 0] },
];

// Pre-allocated math helpers outside the render loop (Zero GC)
const _targetCamPos = new THREE.Vector3();
const _targetCtrlPos = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _dummyObj = new THREE.Object3D();

function createTravertineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#E6E0D4';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 4) {
      const shade = 220 + Math.sin(y * 0.09) * 10 + ((y * 17) % 12);
      ctx.fillStyle = `rgb(${shade}, ${shade - 6}, ${shade - 18})`;
      ctx.fillRect(0, y, 512, 3);
    }
    ctx.strokeStyle = 'rgba(140, 125, 102, 0.16)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 42; i++) {
      ctx.beginPath();
      const y = (i * 19) % 512;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + 6, 340, y - 6, 512, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(3, 7, 18, 0.65)');
    grad.addColorStop(0.55, 'rgba(3, 7, 18, 0.25)');
    grad.addColorStop(1, 'rgba(3, 7, 18, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface AflakScene3DProps {
  selectedCountryId: string | null;
  onSelectCountry: (countryId: string | null) => void;
}

export default function AflakScene3D({
  selectedCountryId,
  onSelectCountry,
}: AflakScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<CameraPresetId>('overview');
  const [explodeLevel, setExplodeLevel] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [controlsVisible, setControlsVisible] = useState<boolean>(true);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const explodeTargetRef = useRef<number>(0);
  const isPausedRef = useRef<boolean>(false);
  const presetAnimRef = useRef<{
    active: boolean;
    pos: [number, number, number];
    target: [number, number, number];
  }>({
    active: false,
    pos: CAMERA_PRESETS[0].position,
    target: CAMERA_PRESETS[0].target,
  });
  const onSelectCountryRef = useRef(onSelectCountry);
  onSelectCountryRef.current = onSelectCountry;

  const selectedCountryIdRef = useRef<string | null>(selectedCountryId);
  selectedCountryIdRef.current = selectedCountryId;

  useEffect(() => {
    explodeTargetRef.current = explodeLevel;
  }, [explodeLevel]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const applyPreset = (presetId: CameraPresetId) => {
    const found = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setPreset(presetId);
    presetAnimRef.current = {
      active: true,
      pos: found.position,
      target: found.target,
    };
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      isPausedRef.current = true;
      setIsPaused(true);
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    // Probe software WebGL on the single active context (avoids creating/destroying a second context)
    const isSoftwareGl = (() => {
      try {
        const gl = renderer.getContext();
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-label', 'مجسم معماري ثلاثي الأبعاد لشركة أفلاك للاستقدام بالرياض');
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color('#09101D');
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2('#09101D', 0.038);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS[0].position);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...CAMERA_PRESETS[0].target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 14.5;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.enablePan = false;
    controls.update();

    const cancelPresetOnUserInput = () => {
      presetAnimRef.current.active = false;
    };
    controls.addEventListener('start', cancelPresetOnUserInput);

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4de, 2.2);
    keyLight.position.set(6, 11, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    const d = 4.8;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    // Procedural textures & materials
    const travertineTex = createTravertineTexture();
    travertineTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const shadowTex = createContactShadowTexture();

    const disposables: Array<{ dispose: () => void }> = [envTexture, travertineTex, shadowTex];

    const floorGeo = new THREE.CircleGeometry(18, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0b1322,
      roughness: 0.88,
      metalness: 0.12,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);
    disposables.push(floorGeo, floorMat);

    // Architectural grid rings on floor (offset +0.015 to avoid z-fighting)
    const floorRingGeo = new THREE.RingGeometry(4.45, 4.5, 96);
    const floorRingMat = new THREE.MeshBasicMaterial({
      color: 0xc59b43,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const floorRing = new THREE.Mesh(floorRingGeo, floorRingMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.015;
    scene.add(floorRing);
    disposables.push(floorRingGeo, floorRingMat);

    // Contact shadow grounding plane
    const contactGeo = new THREE.PlaneGeometry(6.8, 6.8);
    const contactMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.68,
    });
    const contactMesh = new THREE.Mesh(contactGeo, contactMat);
    contactMesh.rotation.x = -Math.PI / 2;
    contactMesh.position.y = 0.02;
    scene.add(contactMesh);
    disposables.push(contactGeo, contactMat);

    // Materials with calibrated roughness/metalness contrast
    const travertineMat = new THREE.MeshStandardMaterial({
      map: travertineTex,
      roughness: 0.72,
      metalness: 0.06,
    });
    const darkBasaltMat = new THREE.MeshStandardMaterial({
      color: 0x162033,
      roughness: 0.58,
      metalness: 0.24,
    });
    const brushedBrassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4aa4f,
      metalness: 0.92,
      roughness: 0.18,
      anisotropy: 0.8,
      clearcoat: 0.35,
    });
    const glassTowerMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      metalness: 0.08,
      roughness: 0.06,
      transparent: true,
      opacity: 0.42,
      ior: 1.52,
      reflectivity: 0.9,
      envMapIntensity: 1.45,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      depthWrite: false,
    });
    const tealAccentMat = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.32,
      metalness: 0.38,
    });
    disposables.push(travertineMat, darkBasaltMat, brushedBrassMat, glassTowerMat, tealAccentMat);

    // Composite 10+ Part Architectural Sculpture (THREE.Group)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Part 1 & 2: Grounded Stepped Travertine & Basalt Plinth (bottom-center pivot)
    const plinthGroup = new THREE.Group();
    const baseDiscGeo = new THREE.CylinderGeometry(2.35, 2.55, 0.24, 64);
    const baseDisc = new THREE.Mesh(baseDiscGeo, darkBasaltMat);
    baseDisc.position.y = 0.12;
    baseDisc.castShadow = true;
    baseDisc.receiveShadow = true;
    plinthGroup.add(baseDisc);

    const upperDiscGeo = new THREE.CylinderGeometry(1.82, 1.96, 0.22, 64);
    const upperDisc = new THREE.Mesh(upperDiscGeo, travertineMat);
    upperDisc.position.y = 0.35;
    upperDisc.castShadow = true;
    upperDisc.receiveShadow = true;
    plinthGroup.add(upperDisc);

    const inlayRingGeo = new THREE.TorusGeometry(1.88, 0.03, 16, 80);
    const inlayRing = new THREE.Mesh(inlayRingGeo, brushedBrassMat);
    inlayRing.rotation.x = Math.PI / 2;
    inlayRing.position.y = 0.46;
    plinthGroup.add(inlayRing);
    rootGroup.add(plinthGroup);
    disposables.push(baseDiscGeo, upperDiscGeo, inlayRingGeo);

    // Part 3, 4, 5: Riyadh Architectural Pavilion Core (Twin Beveled Extruded Towers + Glass Crown)
    const coreGroup = new THREE.Group();
    coreGroup.position.y = 0.46;

    const towerShape = new THREE.Shape();
    towerShape.moveTo(-0.36, -0.22);
    towerShape.lineTo(0.36, -0.22);
    towerShape.lineTo(0.28, 0.22);
    towerShape.lineTo(-0.28, 0.22);
    towerShape.closePath();

    const towerGeo = new THREE.ExtrudeGeometry(towerShape, {
      depth: 2.05,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    towerGeo.rotateX(-Math.PI / 2);

    const leftTower = new THREE.Mesh(towerGeo, travertineMat);
    leftTower.position.set(-0.42, 0, 0);
    leftTower.castShadow = true;
    leftTower.receiveShadow = true;
    coreGroup.add(leftTower);

    const rightTower = new THREE.Mesh(towerGeo, darkBasaltMat);
    rightTower.position.set(0.42, 0, 0);
    rightTower.scale.set(0.88, 1.18, 0.88);
    rightTower.castShadow = true;
    rightTower.receiveShadow = true;
    coreGroup.add(rightTower);

    // Fluted glass central atrium connecting both wings
    const glassFinGeo = new THREE.BoxGeometry(0.42, 2.65, 0.36);
    const glassFin = new THREE.Mesh(glassFinGeo, glassTowerMat);
    glassFin.position.set(0, 1.35, 0);
    glassFin.renderOrder = 2;
    coreGroup.add(glassFin);

    // Brass architectural arch bridge & finial spire
    const bridgeGeo = new THREE.BoxGeometry(1.35, 0.1, 0.48);
    const bridgeMesh = new THREE.Mesh(bridgeGeo, brushedBrassMat);
    bridgeMesh.position.set(0, 1.78, 0);
    bridgeMesh.castShadow = true;
    coreGroup.add(bridgeMesh);

    const spirePoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.16, 0.04),
      new THREE.Vector2(0.08, 0.36),
      new THREE.Vector2(0.015, 0.78),
      new THREE.Vector2(0, 0.82),
    ];
    const spireGeo = new THREE.LatheGeometry(spirePoints, 24);
    const spireMesh = new THREE.Mesh(spireGeo, brushedBrassMat);
    spireMesh.position.set(0, 2.68, 0);
    coreGroup.add(spireMesh);

    // Riyadh Hub Beacon sphere
    const hubOrbGeo = new THREE.OctahedronGeometry(0.24, 2);
    const hubOrb = new THREE.Mesh(hubOrbGeo, tealAccentMat);
    hubOrb.position.set(0, 3.68, 0);
    coreGroup.add(hubOrb);

    // Invisible proxy hit sphere for Riyadh Hub raycasting
    const hubProxyGeo = new THREE.SphereGeometry(0.65, 12, 12);
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
    const hubProxy = new THREE.Mesh(hubProxyGeo, proxyMat);
    hubProxy.position.set(0, 2.2, 0);
    hubProxy.layers.set(1);
    hubProxy.userData = { nodeId: 'riyadh', label: 'المقر الرئيسي · الرياض (حي قرطبة)' };
    coreGroup.add(hubProxy);

    rootGroup.add(coreGroup);
    disposables.push(towerGeo, glassFinGeo, bridgeGeo, spireGeo, hubOrbGeo, hubProxyGeo, proxyMat);

    // Part 6, 7, 8: Three Celestial Orbital Rings ("أفلاك")
    const orbitsGroup = new THREE.Group();
    orbitsGroup.position.y = 2.05;
    rootGroup.add(orbitsGroup);

    const ringConfigs = [
      { radius: 3.1, tiltX: 0.42, tiltZ: 0.18, thickness: 0.028 },
      { radius: 3.65, tiltX: -0.35, tiltZ: 0.28, thickness: 0.022 },
      { radius: 4.2, tiltX: 0.22, tiltZ: -0.32, thickness: 0.018 },
    ];

    const orbitRingMeshes: THREE.Mesh[] = [];
    ringConfigs.forEach((cfg) => {
      const rGeo = new THREE.TorusGeometry(cfg.radius, cfg.thickness, 16, 120);
      const rMesh = new THREE.Mesh(rGeo, brushedBrassMat);
      rMesh.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
      orbitsGroup.add(rMesh);
      orbitRingMeshes.push(rMesh);
      disposables.push(rGeo);
    });

    // Part 9: 5 Interactive Corridor Nodes + TubeGeometry Connection Arcs
    const interactiveMeshes: THREE.Object3D[] = [hubProxy];
    const nodeGroups: Array<{
      countryId: string;
      nameAr: string;
      group: THREE.Group;
      mesh: THREE.Mesh;
      ringMesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      radius: number;
      baseAngle: number;
      tiltX: number;
      tiltZ: number;
    }> = [];

    const nodeSphereGeo = new THREE.SphereGeometry(0.16, 24, 24);
    const nodeHaloGeo = new THREE.TorusGeometry(0.28, 0.018, 12, 48);
    const nodeProxyGeo = new THREE.SphereGeometry(0.42, 12, 12);
    disposables.push(nodeSphereGeo, nodeHaloGeo, nodeProxyGeo);

    CORRIDOR_COUNTRIES.forEach((country, idx) => {
      const cfg = ringConfigs[idx % ringConfigs.length];
      const nGroup = new THREE.Group();

      const nMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(country.nodeColor),
        roughness: 0.25,
        metalness: 0.65,
        emissive: new THREE.Color(country.nodeColor),
        emissiveIntensity: 0.18,
      });
      const nMesh = new THREE.Mesh(nodeSphereGeo, nMat);
      nMesh.castShadow = !isSoftwareGl;
      nGroup.add(nMesh);

      const halo = new THREE.Mesh(nodeHaloGeo, brushedBrassMat);
      halo.rotation.x = Math.PI / 2;
      nGroup.add(halo);

      const proxy = new THREE.Mesh(nodeProxyGeo, proxyMat);
      proxy.layers.set(1);
      proxy.userData = { nodeId: country.id, label: `مسار ${country.nameAr}` };
      nGroup.add(proxy);
      interactiveMeshes.push(proxy);

      // Curved TubeGeometry connecting hub center to corridor anchor
      const x = Math.cos(country.orbitAngle) * cfg.radius;
      const z = Math.sin(country.orbitAngle) * cfg.radius;
      const mid = new THREE.Vector3(x * 0.5, 1.15 + idx * 0.12, z * 0.5);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.55, 0),
        mid,
        new THREE.Vector3(x, 0, z),
      ]);
      const arcGeo = new THREE.TubeGeometry(curve, 28, 0.012, 6, false);
      const arcMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(country.nodeColor),
        transparent: true,
        opacity: 0.34,
      });
      const arcMesh = new THREE.Mesh(arcGeo, arcMat);
      orbitsGroup.add(arcMesh);
      orbitsGroup.add(nGroup);

      disposables.push(nMat, arcGeo, arcMat);

      nodeGroups.push({
        countryId: country.id,
        nameAr: country.nameAr,
        group: nGroup,
        mesh: nMesh,
        ringMesh: halo,
        mat: nMat,
        radius: cfg.radius,
        baseAngle: country.orbitAngle,
        tiltX: cfg.tiltX,
        tiltZ: cfg.tiltZ,
      });
    });

    // Part 10: Instanced Architectural Constellation Field (110 octahedra)
    const starCount = 110;
    const starGeo = new THREE.OctahedronGeometry(0.035, 0);
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xe2c785,
      roughness: 0.3,
      metalness: 0.8,
    });
    const starsInstanced = new THREE.InstancedMesh(starGeo, starMat, starCount);
    for (let i = 0; i < starCount; i++) {
      const theta = (i / starCount) * Math.PI * 2 * 3.7;
      const r = 5.4 + ((i * 19) % 40) * 0.16;
      const y = 0.6 + ((i * 23) % 50) * 0.12;
      _dummyObj.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
      _dummyObj.rotation.set(i * 0.5, i * 0.8, 0);
      const s = 0.75 + ((i * 7) % 10) * 0.06;
      _dummyObj.scale.setScalar(s);
      _dummyObj.updateMatrix();
      starsInstanced.setMatrixAt(i, _dummyObj.matrix);
    }
    starsInstanced.instanceMatrix.needsUpdate = true;
    starsInstanced.computeBoundingSphere();
    scene.add(starsInstanced);
    disposables.push(starGeo, starMat);

    // Raycasting (Layer 1 only, throttled pointermove)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    let lastHoverCheck = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updateRayFromEvent = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      updateRayFromEvent(e);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        canvas.style.cursor = 'pointer';
        setHoveredLabel(hits[0].object.userData.label ?? null);
      } else {
        canvas.style.cursor = 'grab';
        setHoveredLabel(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Was a drag, not a click
      updateRayFromEvent(e);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        const nodeId = hits[0].object.userData.nodeId as string;
        if (nodeId === 'riyadh') {
          onSelectCountryRef.current(null);
          applyPreset('hub');
        } else {
          onSelectCountryRef.current(nodeId);
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);

    // Resize observer (deferred to rAF + updateStyle=false to prevent ResizeObserver loop)
    let resizeRafId = 0;
    const handleResize = () => {
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        if (disposed || !container) return;
        const w = container.clientWidth || 800;
        const h = container.clientHeight || 540;
        if (w <= 0 || h <= 0) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation loop with software WebGL afterDraw pacing and viewport visibility gating
    const timer = new THREE.Timer();
    timer.connect(document);
    let frameId = 0;
    let disposed = false;
    let inViewport = true;
    let currentExplode = 0;
    let orbitSpin = 0;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function scheduleNext() {
      if (disposed || !inViewport) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    function tick(timestamp?: number) {
      if (disposed || !inViewport) return;
      timer.update(timestamp);
      const delta = Math.min(timer.getDelta(), 0.1);
      const elapsed = timer.getElapsed();

      if (!isPausedRef.current) {
        orbitSpin += delta * 0.22;
      }

      // Smooth damped exploded separation
      currentExplode = THREE.MathUtils.damp(currentExplode, explodeTargetRef.current, 6, delta);
      coreGroup.position.y = 0.46 + currentExplode * 0.55;
      glassFin.position.y = 1.35 + currentExplode * 0.45;
      spireMesh.position.y = 2.68 + currentExplode * 0.85;
      hubOrb.position.y = 3.68 + currentExplode * 1.15 + Math.sin(elapsed * 1.4) * 0.06;
      hubOrb.rotation.y = elapsed * 0.65;

      orbitsGroup.position.y = 2.05 + currentExplode * 0.65;
      orbitsGroup.rotation.y = orbitSpin * 0.45;

      // Update orbital rings & corridor nodes
      orbitRingMeshes.forEach((rMesh, i) => {
        rMesh.position.y = (i - 1) * currentExplode * 0.48;
      });

      nodeGroups.forEach((node, idx) => {
        const angle = node.baseAngle + orbitSpin * (0.35 + idx * 0.04);
        const x = Math.cos(angle) * node.radius;
        const z = Math.sin(angle) * node.radius;
        const yOffset =
          Math.sin(angle) * Math.sin(node.tiltX) * node.radius * 0.35 +
          ((idx % 3) - 1) * currentExplode * 0.48;
        node.group.position.set(x, yOffset, z);
        node.ringMesh.rotation.z = elapsed * 0.8 + idx;

        const isSelected = selectedCountryIdRef.current === node.countryId;
        const targetScale = isSelected ? 1.45 : 1.0;
        const nextScale = THREE.MathUtils.damp(node.group.scale.x, targetScale, 8, delta);
        node.group.scale.setScalar(nextScale);
        node.mat.emissiveIntensity = isSelected ? 0.75 : 0.18;
      });

      // Smooth damped camera preset transition
      if (presetAnimRef.current.active) {
        _targetCamPos.set(...presetAnimRef.current.pos);
        _targetCtrlPos.set(...presetAnimRef.current.target);
        const lambda = 4.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, lambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, lambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, lambda, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetCtrlPos.x, lambda, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetCtrlPos.y, lambda, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetCtrlPos.z, lambda, delta);

        if (
          camera.position.distanceTo(_targetCamPos) < 0.03 &&
          controls.target.distanceTo(_targetCtrlPos) < 0.03
        ) {
          presetAnimRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      scheduleNext();
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible === inViewport) return;
        inViewport = visible;
        if (inViewport && !disposed) {
          timer.reset();
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
          frameId = requestAnimationFrame(tick);
        } else {
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeRafId);
      clearTimeout(frameId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      timer.dispose();
      controls.removeEventListener('start', cancelPresetOnUserInput);
      controls.dispose();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      disposables.forEach((dItem) => dItem.dispose());
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  const activeCountry = CORRIDOR_COUNTRIES.find((c) => c.id === selectedCountryId) ?? null;

  return (
    <div className="relative w-full h-full min-h-[500px] lg:min-h-[620px] rounded-2xl overflow-hidden bg-[#09101D] border border-white/10">
      {/* Isolated WebGL Mount Container */}
      {!webglUnavailable ? (
        <div ref={mountRef} className="w-full h-full min-h-[500px] lg:min-h-[620px]" />
      ) : (
        <div className="w-full h-full min-h-[500px] lg:min-h-[620px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-[#09101D] to-[#111B2E] text-slate-200">
          <div className="w-24 h-24 rounded-full border border-[#C59B43]/50 flex items-center justify-center mb-4">
            <span className="font-display text-2xl font-bold text-[#E2C785]">أفلاك</span>
          </div>
          <p className="text-base font-semibold text-white">مجسم شركة أفلاك للاستقدام</p>
          <p className="text-sm text-slate-400 mt-1 max-w-sm">
            الرياض · حي قرطبة · شارع خالد بن الوليد · ترخيص مساند 3801238
          </p>
        </div>
      )}

      {/* Quiet Top-Right Floating Readout (No backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-4 right-4 left-4 flex items-center justify-between gap-4">
        <div className="bg-[#0B1220]/90 border border-white/10 rounded-lg px-3.5 py-2 text-xs text-slate-200">
          <span className="text-[#E2C785] font-semibold">نموذج معماري تفاعلي</span>
          <span className="mx-2 text-slate-500" aria-hidden="true">·</span>
          <span className="text-slate-300">
            {hoveredLabel ?? (activeCountry ? `مسار ${activeCountry.nameAr}` : 'اسحب للتدوير أو اختر مساراً')}
          </span>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (Solid/RGBA backing, zero backdrop-filter over WebGL) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[min(92%,640px)] z-10 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setControlsVisible((v) => !v)}
          className="mb-2 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0B1220]/95 border border-white/15 text-xs font-medium text-slate-200 hover:text-white hover:border-[#C59B43]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {controlsVisible ? <EyeOff className="w-3.5 h-3.5 text-[#E2C785]" /> : <Eye className="w-3.5 h-3.5 text-[#E2C785]" />}
          <span>{controlsVisible ? 'إخفاء أدوات العرض' : 'إظهار أدوات العرض'}</span>
        </button>

        {controlsVisible && (
          <div className="w-full bg-[#0B1220]/95 border border-white/15 rounded-xl p-3 shadow-2xl flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="زوايا الكاميرا">
                {CAMERA_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      preset === p.id
                        ? 'bg-[#C59B43] text-[#09101D] font-semibold'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? 'تشغيل الحركة' : 'إيقاف الحركة'}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isPaused ? <Play className="w-3.5 h-3.5 text-[#E2C785]" /> : <Pause className="w-3.5 h-3.5 text-[#E2C785]" />}
                  <span>{isPaused ? 'تشغيل' : 'إيقاف'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExplodeLevel(0);
                    onSelectCountry(null);
                    applyPreset('overview');
                  }}
                  aria-label="إعادة ضبط المشهد"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة ضبط</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2 border-t border-white/10">
              <label
                htmlFor="aflak-explode-range"
                className="inline-flex items-center gap-1.5 text-xs text-slate-300 whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#E2C785]" />
                <span>تفكيك المدارات</span>
              </label>
              <input
                id="aflak-explode-range"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explodeLevel}
                onChange={(e) => setExplodeLevel(parseFloat(e.target.value))}
                className="w-full accent-[#C59B43] cursor-pointer"
              />
              <span className="font-mono-num text-xs text-slate-300 w-10 text-left shrink-0">
                {Math.round(explodeLevel * 100)}%
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
