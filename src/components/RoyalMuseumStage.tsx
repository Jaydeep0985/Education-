import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ERA_MAP, ALL_PAGES } from '../data';
import { buildAllMonuments, createMaterialBank } from '../three/monuments';
import {
  createContactShadowTexture,
  createGlobeTexture,
  createPedestalTexture,
  createStoneBumpTexture,
} from '../three/proceduralTextures';
import { EraId } from '../types/history';

export type CameraPreset = 'hero' | 'closeup' | 'gallery';

interface RoyalMuseumStageProps {
  activeEra: EraId;
  activePageNumber: number;
  cameraPreset: CameraPreset;
  autoRotate: boolean;
  onSelectPage: (pageNumber: number) => void;
}

// Pre-allocated scratch helpers outside animation loop (zero GC)
const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

const ERA_ORDER: EraId[] = ['ancient', 'medieval', 'modern', 'art', 'world'];

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export default function RoyalMuseumStage({
  activeEra,
  activePageNumber,
  cameraPreset,
  autoRotate,
  onSelectPage,
}: RoyalMuseumStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const stateRef = useRef({
    activeEra,
    activePageNumber,
    cameraPreset,
    autoRotate,
    transitionActive: false,
    onSelectPage,
  });

  useEffect(() => {
    const prev = stateRef.current;
    const presetChanged = prev.cameraPreset !== cameraPreset;
    stateRef.current = {
      activeEra,
      activePageNumber,
      cameraPreset,
      autoRotate,
      transitionActive: presetChanged ? true : prev.transitionActive,
      onSelectPage,
    };
  }, [activeEra, activePageNumber, cameraPreset, autoRotate, onSelectPage]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050b18);
    scene.fog = new THREE.FogExp2(0x050b18, 0.036);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 4.1, 9.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Mandatory studio PBR environment map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 17.5;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = 0.25;
    controls.target.set(0, 2.05, 0);
    controls.update();

    controls.addEventListener('start', () => {
      stateRef.current.transitionActive = false;
    });

    // Studio 3-point warm/cool lighting rig
    const hemi = new THREE.HemisphereLight(0x8fa8e8, 0x16120c, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe1a8, 2.35);
    keyLight.position.set(7.5, 11.5, 6.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 32;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x94c2ff, 1.15);
    rimLight.position.set(-7, 6, -8);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0xd4af37, 5.5, 18, 2);
    warmFill.position.set(0, 5.5, 4);
    scene.add(warmFill);

    // Procedural Textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const pedestalTex = createPedestalTexture(maxAniso);
    const bumpTex = createStoneBumpTexture();
    const globeTex = createGlobeTexture(maxAniso);
    const shadowTex = createContactShadowTexture();

    const materials = createMaterialBank(bumpTex, globeTex);

    // Grand museum floor & compass pedestal
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(34, 64),
      new THREE.MeshStandardMaterial({
        color: 0x060d1e,
        roughness: 0.78,
        metalness: 0.16,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.52;
    floor.receiveShadow = true;
    scene.add(floor);

    const pedestalSide = new THREE.Mesh(
      new THREE.CylinderGeometry(3.45, 3.85, 0.52, 64),
      materials.slateDark
    );
    pedestalSide.position.y = -0.26;
    pedestalSide.receiveShadow = true;
    scene.add(pedestalSide);

    const pedestalTop = new THREE.Mesh(
      new THREE.CylinderGeometry(3.42, 3.42, 0.04, 64),
      new THREE.MeshStandardMaterial({
        map: pedestalTex,
        roughness: 0.36,
        metalness: 0.42,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    pedestalTop.position.y = -0.01;
    pedestalTop.receiveShadow = true;
    scene.add(pedestalTop);

    const pedestalRim = new THREE.Mesh(
      new THREE.TorusGeometry(3.46, 0.06, 12, 80),
      materials.goldBright
    );
    pedestalRim.rotation.x = Math.PI / 2;
    pedestalRim.position.y = 0.0;
    scene.add(pedestalRim);

    // Contact shadow plane directly beneath monument
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 4.8),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.58,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.025;
    scene.add(contactShadow);

    // Build all 5 composite era monuments
    const monuments = buildAllMonuments(materials);
    const monumentGroup = new THREE.Group();
    scene.add(monumentGroup);
    ERA_ORDER.forEach((era) => {
      const m = monuments[era];
      m.visible = era === stateRef.current.activeEra;
      monumentGroup.add(m);
    });

    // 100 Gilded Visual Note Folio Tablets orbiting the museum ring (InstancedMesh)
    const tabletGeo = new THREE.BoxGeometry(0.32, 0.46, 0.035);
    const tabletMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.72,
      roughness: 0.28,
    });
    const tablets = new THREE.InstancedMesh(tabletGeo, tabletMat, 100);
    tablets.frustumCulled = false;
    tablets.layers.set(1);

    const ringRadius = 6.2;
    for (let i = 0; i < 100; i++) {
      const page = ALL_PAGES[i];
      const angle = (i / 100) * Math.PI * 2;
      const tierY = 0.65 + (i % 2) * 0.42 + Math.sin(angle * 5) * 0.14;
      _dummy.position.set(
        Math.cos(angle) * ringRadius,
        tierY,
        Math.sin(angle) * ringRadius
      );
      _dummy.lookAt(0, tierY, 0);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      tablets.setMatrixAt(i, _dummy.matrix);
      _color.set(page.era === activeEra ? '#F8DF95' : '#263B66');
      tablets.setColorAt(i, _color);
    }
    tablets.instanceMatrix.needsUpdate = true;
    if (tablets.instanceColor) tablets.instanceColor.needsUpdate = true;
    tablets.computeBoundingSphere();
    scene.add(tablets);

    // Subtle floating golden dust particles via Points
    const dustCount = 180;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const r = 2.5 + Math.random() * 14;
      const a = Math.random() * Math.PI * 2;
      dustPos[i * 3] = Math.cos(a) * r;
      dustPos[i * 3 + 1] = 0.2 + Math.random() * 7.5;
      dustPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xf4cf6b,
      size: 0.065,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting on layer 1 (100 clickable tablets)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const handlePointerUp = (e: PointerEvent) => {
      const dx = Math.abs(e.clientX - pointerDownPos.x);
      const dy = Math.abs(e.clientY - pointerDownPos.y);
      if (dx > 6 || dy > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(tablets, false);
      if (hits.length > 0 && hits[0].instanceId !== undefined) {
        stateRef.current.onSelectPage(hits[0].instanceId + 1);
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    let lastEra: EraId = stateRef.current.activeEra;
    let lastPage = stateRef.current.activePageNumber;
    let lastTime = performance.now();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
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

    function updateTabletColors(era: EraId, pageNum: number) {
      for (let i = 0; i < 100; i++) {
        const p = ALL_PAGES[i];
        const isSelected = p.pageNumber === pageNum;
        if (isSelected) {
          _color.set('#FFF5CE');
        } else if (p.era === era) {
          _color.set('#D8AE3B');
        } else {
          _color.set('#1E3259');
        }
        tablets.setColorAt(i, _color);

        const angle = (i / 100) * Math.PI * 2;
        const tierY = 0.65 + (i % 2) * 0.42 + Math.sin(angle * 5) * 0.14 + (isSelected ? 0.35 : 0);
        _dummy.position.set(
          Math.cos(angle) * ringRadius,
          tierY,
          Math.sin(angle) * ringRadius
        );
        _dummy.lookAt(0, tierY, 0);
        _dummy.scale.setScalar(isSelected ? 1.55 : p.era === era ? 1.08 : 0.92);
        _dummy.updateMatrix();
        tablets.setMatrixAt(i, _dummy.matrix);
      }
      tablets.instanceMatrix.needsUpdate = true;
      if (tablets.instanceColor) tablets.instanceColor.needsUpdate = true;
      tablets.computeBoundingSphere();
    }

    updateTabletColors(lastEra, lastPage);

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      elapsed += dt;

      const s = stateRef.current;

      // Update active monument visibility & tablet colors on change
      if (s.activeEra !== lastEra || s.activePageNumber !== lastPage) {
        lastEra = s.activeEra;
        lastPage = s.activePageNumber;
        ERA_ORDER.forEach((era) => {
          monuments[era].visible = era === lastEra;
        });
        updateTabletColors(lastEra, lastPage);
      }

      // Smooth damped camera preset transitions
      if (s.transitionActive) {
        if (s.cameraPreset === 'hero') {
          _targetPos.set(0, 4.1, 9.8);
          _targetLook.set(0, 2.05, 0);
        } else if (s.cameraPreset === 'closeup') {
          _targetPos.set(2.8, 3.0, 5.2);
          _targetLook.set(0, 2.25, 0);
        } else {
          _targetPos.set(0, 6.9, 12.8);
          _targetLook.set(0, 1.35, 0);
        }
        const dampK = 1 - Math.exp(-5.0 * dt);
        camera.position.lerp(_targetPos, dampK);
        controls.target.lerp(_targetLook, dampK);
        if (_vec3.copy(camera.position).distanceTo(_targetPos) < 0.04) {
          s.transitionActive = false;
        }
      }

      // Monument living animations
      const activeObj = monuments[lastEra];
      if (!isSoftwareGl && s.autoRotate) {
        monumentGroup.rotation.y += dt * 0.22;
      }
      const chakra = activeObj.getObjectByName('spinner_chakra');
      if (chakra) chakra.rotation.z += dt * 0.35;
      const wheel = activeObj.getObjectByName('spinner_wheel');
      if (wheel) wheel.rotation.z -= dt * 0.55;
      const globe = activeObj.getObjectByName('spinner_globe');
      if (globe) globe.rotation.y += dt * 0.28;
      const halo = activeObj.getObjectByName('spinner_halo');
      if (halo) halo.rotation.z = Math.sin(elapsed * 0.4) * 0.035;

      dust.rotation.y += dt * 0.02;
      tablets.rotation.y += dt * (s.autoRotate && !isSoftwareGl ? 0.03 : 0);

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    const handleResize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      envTex.dispose();
      pedestalTex.dispose();
      bumpTex.dispose();
      globeTex.dispose();
      shadowTex.dispose();
      tabletGeo.dispose();
      tabletMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (contextLost) {
    const era = ERA_MAP[activeEra];
    return (
      <div className="fixed inset-0 bg-[#050B18] flex items-center justify-center">
        <img
          src={era.imagePath}
          alt={era.guTitle}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-65"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 w-screen h-screen bg-[#050B18] cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D Historical Monument Gallery"
    />
  );
}
