import * as THREE from 'three';
import { EraId } from '../types/history';

export interface MaterialBank {
  goldBright: THREE.MeshPhysicalMaterial;
  goldBrushed: THREE.MeshPhysicalMaterial;
  bronze: THREE.MeshStandardMaterial;
  sandstone: THREE.MeshStandardMaterial;
  obsidian: THREE.MeshStandardMaterial;
  slateDark: THREE.MeshStandardMaterial;
  ivoryMarble: THREE.MeshStandardMaterial;
  deepBlueInlay: THREE.MeshStandardMaterial;
  globeMat: THREE.MeshStandardMaterial;
  flameGlow: THREE.MeshStandardMaterial;
}

export function createMaterialBank(
  bumpMap: THREE.CanvasTexture,
  globeMap: THREE.CanvasTexture
): MaterialBank {
  return {
    goldBright: new THREE.MeshPhysicalMaterial({
      color: 0xeec95f,
      metalness: 0.96,
      roughness: 0.16,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
    }),
    goldBrushed: new THREE.MeshPhysicalMaterial({
      color: 0xc99c2f,
      metalness: 0.92,
      roughness: 0.32,
      bumpMap,
      bumpScale: 0.015,
    }),
    bronze: new THREE.MeshStandardMaterial({
      color: 0x7c5c26,
      metalness: 0.82,
      roughness: 0.42,
      bumpMap,
      bumpScale: 0.02,
    }),
    sandstone: new THREE.MeshStandardMaterial({
      color: 0x9c7b52,
      metalness: 0.06,
      roughness: 0.84,
      bumpMap,
      bumpScale: 0.04,
    }),
    obsidian: new THREE.MeshStandardMaterial({
      color: 0x0b152a,
      metalness: 0.22,
      roughness: 0.28,
    }),
    slateDark: new THREE.MeshStandardMaterial({
      color: 0x162440,
      metalness: 0.12,
      roughness: 0.72,
      bumpMap,
      bumpScale: 0.03,
    }),
    ivoryMarble: new THREE.MeshStandardMaterial({
      color: 0xdccfb4,
      metalness: 0.05,
      roughness: 0.56,
      bumpMap,
      bumpScale: 0.012,
    }),
    deepBlueInlay: new THREE.MeshStandardMaterial({
      color: 0x0f2a57,
      metalness: 0.42,
      roughness: 0.36,
    }),
    globeMat: new THREE.MeshStandardMaterial({
      map: globeMap,
      metalness: 0.32,
      roughness: 0.45,
    }),
    flameGlow: new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xd98a1c,
      emissiveIntensity: 0.65,
      metalness: 0.55,
      roughness: 0.28,
    }),
  };
}

function enableShadows(group: THREE.Group) {
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

// 1. ANCIENT INDIA: Ashoka Pillar & 24-Spoke Dharma Chakra
function buildAncientMonument(m: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  g.name = 'ancient_ashoka_chakra';

  // Stepped octagonal plinth (bottom at y = 0)
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.72, 0.26, 8), m.slateDark);
  base1.position.y = 0.13;
  g.add(base1);

  const baseTrim = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.5, 0.08, 8), m.goldBrushed);
  baseTrim.position.y = 0.3;
  g.add(baseTrim);

  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.36, 0.28, 16), m.obsidian);
  base2.position.y = 0.48;
  g.add(base2);

  // Fluted sandstone shaft with gold collar bands
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 2.05, 24), m.sandstone);
  shaft.position.y = 1.62;
  g.add(shaft);

  const collarLow = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 12, 32), m.goldBright);
  collarLow.rotation.x = Math.PI / 2;
  collarLow.position.y = 0.72;
  g.add(collarLow);

  const collarMid = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 12, 32), m.goldBrushed);
  collarMid.rotation.x = Math.PI / 2;
  collarMid.position.y = 1.65;
  g.add(collarMid);

  // Inverted bell lotus capital via LatheGeometry
  const lotusPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.56, 0.02),
    new THREE.Vector2(0.62, 0.12),
    new THREE.Vector2(0.48, 0.34),
    new THREE.Vector2(0.34, 0.56),
    new THREE.Vector2(0.0, 0.56),
  ];
  const bell = new THREE.Mesh(new THREE.LatheGeometry(lotusPts, 28), m.goldBrushed);
  bell.position.y = 2.6;
  bell.rotation.x = Math.PI;
  bell.position.y = 3.16;
  g.add(bell);

  // Abacus drum
  const abacus = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.24, 32), m.deepBlueInlay);
  abacus.position.y = 3.24;
  g.add(abacus);

  const abacusRim = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.035, 10, 40), m.goldBright);
  abacusRim.rotation.x = Math.PI / 2;
  abacusRim.position.y = 3.36;
  g.add(abacusRim);

  // Crown Dharma Chakra (rotating sub-group tagged for gentle spin)
  const chakra = new THREE.Group();
  chakra.name = 'spinner_chakra';
  chakra.position.set(0, 4.35, 0);

  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.085, 16, 48), m.goldBright);
  chakra.add(outerRim);
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.03, 12, 48), m.bronze);
  chakra.add(innerRim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 24), m.goldBright);
  hub.rotation.x = Math.PI / 2;
  chakra.add(hub);

  const spokeGeo = new THREE.CylinderGeometry(0.024, 0.034, 1.62, 8);
  const spokes = new THREE.InstancedMesh(spokeGeo, m.goldBrushed, 12);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 12; i++) {
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, 0, (i / 12) * Math.PI);
    dummy.updateMatrix();
    spokes.setMatrixAt(i, dummy.matrix);
  }
  spokes.instanceMatrix.needsUpdate = true;
  spokes.computeBoundingSphere();
  chakra.add(spokes);

  g.add(chakra);

  // Support yoke holding chakra flush to abacus
  const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.3, 12), m.bronze);
  yoke.position.y = 3.48;
  g.add(yoke);

  enableShadows(g);
  return g;
}

// 2. MEDIEVAL INDIA: Mughal Charbagh Dome Pavilion
function buildMedievalMonument(m: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  g.name = 'medieval_dome_pavilion';

  // Stepped Charbagh marble plinth
  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 3.4), m.slateDark);
  plinth1.position.y = 0.12;
  g.add(plinth1);

  const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.08, 3.18), m.goldBrushed);
  plinthTrim.position.y = 0.28;
  g.add(plinthTrim);

  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.18, 2.96), m.ivoryMarble);
  plinth2.position.y = 0.41;
  g.add(plinth2);

  // Central octagonal pavilion body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 1.38, 8), m.obsidian);
  body.position.y = 1.19;
  g.add(body);

  // Recessed golden arch frames on 4 cardinal sides
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const arch = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.96, 0.12), m.goldBrushed);
    arch.position.set(Math.sin(a) * 1.07, 1.02, Math.cos(a) * 1.07);
    arch.rotation.y = a;
    g.add(arch);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.78, 0.14), m.deepBlueInlay);
    door.position.set(Math.sin(a) * 1.08, 0.92, Math.cos(a) * 1.08);
    door.rotation.y = a;
    g.add(door);
  }

  // Drum & gold cornice
  const cornice = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.15, 0.16, 8), m.goldBright);
  cornice.position.y = 1.94;
  g.add(cornice);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.92, 0.42, 24), m.ivoryMarble);
  drum.position.y = 2.22;
  g.add(drum);

  // Bulbous Double Dome via LatheGeometry
  const domePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.86, 0.0),
    new THREE.Vector2(1.06, 0.36),
    new THREE.Vector2(1.02, 0.72),
    new THREE.Vector2(0.76, 1.08),
    new THREE.Vector2(0.32, 1.38),
    new THREE.Vector2(0.08, 1.56),
    new THREE.Vector2(0.0, 1.58),
  ];
  const dome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 36), m.goldBright);
  dome.position.y = 2.4;
  g.add(dome);

  // Golden Kalasha spire
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.055, 0.52, 12), m.bronze);
  spire.position.y = 4.22;
  g.add(spire);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), m.goldBright);
  orb.position.y = 4.02;
  g.add(orb);

  // 4 corner minarets
  const corners = [
    [-1.24, -1.24],
    [1.24, -1.24],
    [-1.24, 1.24],
    [1.24, 1.24],
  ];
  corners.forEach(([x, z]) => {
    const minBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 2.2, 12), m.ivoryMarble);
    minBase.position.set(x, 1.6, z);
    g.add(minBase);
    const balc = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 8, 18), m.goldBrushed);
    balc.rotation.x = Math.PI / 2;
    balc.position.set(x, 1.9, z);
    g.add(balc);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), m.goldBright);
    cap.position.set(x, 2.72, z);
    g.add(cap);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.24, 8), m.bronze);
    tip.position.set(x, 2.94, z);
    g.add(tip);
  });

  enableShadows(g);
  return g;
}

// 3. MODERN INDIA: Swaraj Charkha & Classical Column Frame
function buildModernMonument(m: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  g.name = 'modern_charkha_monument';

  // Beveled dark slate pedestal
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.34, 1.8), m.slateDark);
  base.position.y = 0.17;
  g.add(base);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 1.6), m.goldBrushed);
  trim.position.y = 0.38;
  g.add(trim);

  // Charkha wooden-bronze chassis rail
  const rail = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.22, 0.42), m.bronze);
  rail.position.y = 0.66;
  g.add(rail);

  // Twin side stanchions holding main wheel
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.62, 0.28), m.obsidian);
  postL.position.set(0.88, 1.48, 0.26);
  g.add(postL);
  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.62, 0.28), m.obsidian);
  postR.position.set(0.88, 1.48, -0.26);
  g.add(postR);

  // Rotating Main Charkha Wheel
  const wheel = new THREE.Group();
  wheel.name = 'spinner_wheel';
  wheel.position.set(0.88, 2.08, 0);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.085, 16, 48), m.goldBright);
  wheel.add(rim);
  const rimInner = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.03, 10, 48), m.bronze);
  wheel.add(rimInner);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.72, 16), m.goldBrushed);
  axle.rotation.x = Math.PI / 2;
  wheel.add(axle);

  const spokeGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.84, 8);
  const spokes = new THREE.InstancedMesh(spokeGeo, m.goldBrushed, 8);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 8; i++) {
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, 0, (i / 8) * Math.PI);
    dummy.updateMatrix();
    spokes.setMatrixAt(i, dummy.matrix);
  }
  spokes.instanceMatrix.needsUpdate = true;
  spokes.computeBoundingSphere();
  wheel.add(spokes);
  g.add(wheel);

  // Spindle posts & bobbin assembly
  const spPost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.92, 12), m.bronze);
  spPost1.position.set(-0.98, 1.18, 0.18);
  g.add(spPost1);
  const spPost2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.92, 12), m.bronze);
  spPost2.position.set(-0.98, 1.18, -0.18);
  g.add(spPost2);

  const bobbin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.36, 16), m.ivoryMarble);
  bobbin.rotation.x = Math.PI / 2;
  bobbin.position.set(-0.98, 1.46, 0);
  g.add(bobbin);

  // Drive string curve
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.88, 3.03, 0),
    new THREE.Vector3(-0.98, 1.62, 0),
    new THREE.Vector3(-0.98, 1.3, 0),
    new THREE.Vector3(0.88, 1.13, 0),
  ], true);
  const cord = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 48, 0.018, 8, true), m.ivoryMarble);
  g.add(cord);

  // Support legs connecting rail to plinth
  [-1.08, 1.08].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.62), m.goldBrushed);
    leg.position.set(x, 0.5, 0);
    g.add(leg);
  });

  enableShadows(g);
  return g;
}

// 4. ART & CULTURE: Dravidian Gopuram & Prabhamandala Arch
function buildArtMonument(m: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  g.name = 'art_gopuram_mandala';

  // Stepped Adhishthana base
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.26, 2.2), m.slateDark);
  plinth.position.y = 0.13;
  g.add(plinth);
  const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.08, 1.96), m.goldBrushed);
  plinthTrim.position.y = 0.3;
  g.add(plinthTrim);

  // 4 diminishing Dravidian storeys (Talas)
  const tiers: Array<[number, number, number, number]> = [
    [2.3, 0.72, 1.4, 0.7],
    [1.86, 0.64, 1.12, 1.38],
    [1.46, 0.56, 0.88, 1.98],
    [1.08, 0.48, 0.68, 2.5],
  ];
  tiers.forEach(([w, h, d, y], i) => {
    const mat = i % 2 === 0 ? m.bronze : m.sandstone;
    const tier = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    tier.position.y = y;
    g.add(tier);

    const molding = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.09, d + 0.14), m.goldBright);
    molding.position.y = y + h / 2;
    g.add(molding);
  });

  // Recessed central Sanctum Doorway
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 1.46), m.obsidian);
  door.position.y = 0.65;
  g.add(door);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.7, 1.42), m.goldBright);
  doorFrame.position.y = 0.68;
  g.add(doorFrame);

  // Barrel-vaulted Sala roof + Kalasha row
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.16, 16), m.goldBright);
  roof.rotation.z = Math.PI / 2;
  roof.position.y = 2.98;
  g.add(roof);

  for (let i = -2; i <= 2; i++) {
    const kalasha = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 10), m.goldBright);
    kalasha.position.set(i * 0.22, 3.38, 0);
    g.add(kalasha);
  }

  // Prabhamandala Golden Flame Arch framing behind
  const archGroup = new THREE.Group();
  archGroup.name = 'spinner_halo';
  archGroup.position.set(0, 2.02, -0.35);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.075, 14, 60), m.goldBright);
  archGroup.add(ring);

  const flameGeo = new THREE.ConeGeometry(0.08, 0.28, 8);
  const flames = new THREE.InstancedMesh(flameGeo, m.flameGlow, 24);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 2.24, Math.sin(a) * 2.24, 0);
    dummy.rotation.set(0, 0, a - Math.PI / 2);
    dummy.updateMatrix();
    flames.setMatrixAt(i, dummy.matrix);
  }
  flames.instanceMatrix.needsUpdate = true;
  flames.computeBoundingSphere();
  archGroup.add(flames);
  g.add(archGroup);

  enableShadows(g);
  return g;
}

// 5. WORLD HISTORY: Antique Armillary Sphere & Globe
function buildWorldMonument(m: MaterialBank): THREE.Group {
  const g = new THREE.Group();
  g.name = 'world_armillary_sphere';

  // Tiered beveled dark slate base
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.72, 0.28, 12), m.slateDark);
  base1.position.y = 0.14;
  g.add(base1);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 0.34, 24), m.bronze);
  base2.position.y = 0.45;
  g.add(base2);

  // Pedestal stem
  const stemPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.45, 0.0),
    new THREE.Vector2(0.24, 0.28),
    new THREE.Vector2(0.18, 0.65),
    new THREE.Vector2(0.32, 0.85),
    new THREE.Vector2(0.0, 0.85),
  ];
  const stem = new THREE.Mesh(new THREE.LatheGeometry(stemPts, 24), m.goldBrushed);
  stem.position.y = 0.6;
  g.add(stem);

  // Armillary cage assembly centered at y = 2.65
  const cage = new THREE.Group();
  cage.name = 'spinner_globe';
  cage.position.set(0, 2.68, 0);

  const outerMeridian = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.065, 14, 60), m.goldBright);
  cage.add(outerMeridian);

  const equatorial = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.05, 12, 60), m.goldBrushed);
  equatorial.rotation.x = Math.PI / 2;
  cage.add(equatorial);

  const ecliptic = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.06, 12, 60), m.deepBlueInlay);
  ecliptic.rotation.set(Math.PI * 0.36, 0.28, 0);
  cage.add(ecliptic);

  const colure = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.032, 10, 48), m.bronze);
  colure.rotation.y = Math.PI / 2;
  cage.add(colure);

  // Rotating tilted globe
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.76, 36, 28), m.globeMat);
  globe.rotation.z = 0.41;
  cage.add(globe);

  // Axis arrow rod
  const axisRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.25, 10), m.goldBright);
  axisRod.rotation.z = 0.41;
  cage.add(axisRod);

  g.add(cage);

  // Support semicircle cradle
  const cradle = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.055, 12, 48, Math.PI), m.bronze);
  cradle.rotation.z = Math.PI;
  cradle.position.y = 2.68;
  g.add(cradle);

  enableShadows(g);
  return g;
}

export function buildAllMonuments(m: MaterialBank): Record<EraId, THREE.Group> {
  return {
    ancient: buildAncientMonument(m),
    medieval: buildMedievalMonument(m),
    modern: buildModernMonument(m),
    art: buildArtMonument(m),
    world: buildWorldMonument(m),
  };
}
