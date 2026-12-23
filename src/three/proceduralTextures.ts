import * as THREE from 'three';

export function createPedestalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Deep midnight navy slate base
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.5);
  bg.addColorStop(0, '#0E1F42');
  bg.addColorStop(0.55, '#09152E');
  bg.addColorStop(1, '#040915');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle marble veins
  ctx.save();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.06)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 28; i++) {
    ctx.beginPath();
    const angle = (i / 28) * Math.PI * 2;
    ctx.moveTo(cx + Math.cos(angle) * 60, cy + Math.sin(angle) * 60);
    ctx.bezierCurveTo(
      cx + Math.cos(angle + 0.15) * 200,
      cy + Math.sin(angle + 0.15) * 200,
      cx + Math.cos(angle - 0.12) * 360,
      cy + Math.sin(angle - 0.12) * 360,
      cx + Math.cos(angle + 0.05) * 490,
      cy + Math.sin(angle + 0.05) * 490
    );
    ctx.stroke();
  }
  ctx.restore();

  // Concentric inlaid royal gold rings
  const ringRadii = [145, 225, 315, 420, 468, 492];
  ringRadii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx % 2 === 0 ? 'rgba(232, 197, 90, 0.72)' : 'rgba(212, 175, 55, 0.34)';
    ctx.lineWidth = idx === 4 ? 5 : idx === 5 ? 3 : 2;
    ctx.stroke();
  });

  // 72 compass degree ticks
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const rIn = isMajor ? 426 : 444;
    const rOut = 464;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
    ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
    ctx.strokeStyle = isMajor ? 'rgba(248, 223, 149, 0.88)' : 'rgba(212, 175, 55, 0.42)';
    ctx.lineWidth = isMajor ? 3 : 1.5;
    ctx.stroke();
  }

  // Stylized 16-petal lotus compass rosette
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 16; i++) {
    ctx.save();
    ctx.rotate((i / 16) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(0, -148);
    ctx.quadraticCurveTo(22, -230, 0, -310);
    ctx.quadraticCurveTo(-22, -230, 0, -148);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(232, 197, 90, 0.38)' : 'rgba(212, 175, 55, 0.18)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createStoneBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 115 + Math.floor(Math.random() * 48);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.needsUpdate = true;
  return texture;
}

export function createGlobeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#09152E';
  ctx.fillRect(0, 0, w, h);

  // Graticule latitude / longitude lines
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.28)';
  ctx.lineWidth = 1.2;
  for (let lat = 1; lat < 6; lat++) {
    const y = (lat / 6) * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  for (let lon = 0; lon < 12; lon++) {
    const x = (lon / 12) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Stylized golden antique continents
  ctx.fillStyle = '#B89135';
  const blobs: Array<[number, number, number, number]> = [
    [220, 170, 95, 70],   // North America
    [285, 315, 50, 92],   // South America
    [525, 165, 65, 42],   // Europe
    [535, 290, 72, 95],   // Africa
    [690, 185, 145, 78],  // Asia
    [700, 275, 36, 48],   // India peninsula accent
    [835, 355, 58, 38],   // Australia
  ];
  blobs.forEach(([x, y, rx, ry], i) => {
    ctx.fillStyle = i === 5 ? '#F5D576' : '#A9842E';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (i % 3 - 1) * 0.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Equator highlight
  ctx.strokeStyle = 'rgba(248, 223, 149, 0.6)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}
