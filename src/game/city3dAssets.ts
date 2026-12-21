import * as THREE from 'three';
import { AdventureHeroSpec } from './adventureHeroes';

export interface ProceduralTextures {
  road: THREE.CanvasTexture;
  plaza: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  facadeBlue: THREE.CanvasTexture;
  facadeOrange: THREE.CanvasTexture;
  facadePurple: THREE.CanvasTexture;
  facadeEmerald: THREE.CanvasTexture;
  signShopee: THREE.CanvasTexture;
  signGadget: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  skyBackdrop: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D context for procedural texture');
  }
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function createFacadeTexture(
  baseHex: string,
  trimHex: string,
  windowLitHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle horizontal concrete/panel bands
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let y = 0; y < 256; y += 32) {
    ctx.fillRect(0, y, 256, 3);
  }
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 0, 256, 12);
  ctx.fillRect(0, 244, 256, 12);

  // Stylized toy-tech rounded windows
  const cols = 4;
  const rows = 4;
  const padX = 14;
  const padY = 22;
  const cellW = (256 - padX * 2) / cols;
  const cellH = (256 - padY * 2) / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const wx = padX + col * cellW + 7;
      const wy = padY + r * cellH + 8;
      const ww = cellW - 14;
      const wh = cellH - 18;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
      ctx.beginPath();
      ctx.roundRect(wx - 2, wy - 2, ww + 4, wh + 4, 7);
      ctx.fill();

      const lit = (r * 3 + col * 5) % 3 !== 0;
      const grad = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
      if (lit) {
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.35, windowLitHex);
        grad.addColorStop(1, '#38BDF8');
      } else {
        grad.addColorStop(0, '#334155');
        grad.addColorStop(1, '#1E293B');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(wx, wy, ww, wh, 5);
      ctx.fill();

      // Diagonal glass gleam
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.moveTo(wx + 4, wy + 2);
      ctx.lineTo(wx + 13, wy + 2);
      ctx.lineTo(wx + 4, wy + wh - 4);
      ctx.closePath();
      ctx.fill();
    }
  }
  return finalizeTexture(c, maxAnisotropy);
}

function createSignTexture(
  bgTop: string,
  bgBot: string,
  label: string,
  subLabel: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 160);
  const grad = ctx.createLinearGradient(0, 0, 0, 160);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBot);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(4, 4, 504, 152, 26);
  ctx.fill();

  ctx.lineWidth = 10;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 62px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(label, 256, 66);

  ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FEF08A';
  ctx.fillText(subLabel, 256, 122);

  return finalizeTexture(c, maxAnisotropy);
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(1, maxLen - 1))}…`;
}

export function createDynamicBillboardTexture(
  headline: string,
  subline: string,
  badgeText: string,
  bgTop: string,
  bgBot: string,
  maxAnisotropy: number,
  isSpotlight = false
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 176);
  const grad = ctx.createLinearGradient(0, 0, 0, 176);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBot);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(6, 6, 500, 164, 24);
  ctx.fill();

  ctx.lineWidth = isSpotlight ? 12 : 9;
  ctx.strokeStyle = isSpotlight ? '#FDE047' : '#FFFFFF';
  ctx.stroke();

  // Top rank badge ribbon
  if (badgeText) {
    ctx.fillStyle = isSpotlight ? '#FACC15' : 'rgba(15,23,42,0.45)';
    ctx.beginPath();
    ctx.roundRect(126, 16, 260, 34, 12);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = isSpotlight ? '#451A03' : '#FEF08A';
    ctx.fillText(truncateText(badgeText, 24), 256, 33);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 46px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(truncateText(headline, 18), 256, 94);

  ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FEF9C3';
  ctx.fillText(truncateText(subline, 28), 256, 140);

  return finalizeTexture(c, maxAnisotropy);
}

export function createCrateBannerSprite(
  labelText: string,
  isGolden = false
): { sprite: THREE.Sprite; texture: THREE.CanvasTexture; material: THREE.SpriteMaterial } {
  const [c, ctx] = makeCanvas(384, 88);
  ctx.fillStyle = isGolden ? '#F59E0B' : '#EA580C';
  ctx.beginPath();
  ctx.roundRect(6, 6, 372, 76, 22);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = isGolden ? '#FEF08A' : '#FFFFFF';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(truncateText(labelText, 20), 192, 44);

  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(3.4, 0.78, 1);
  return { sprite, texture, material };
}

export function createProceduralTextures(
  maxAnisotropy: number,
  goldenHour = false
): ProceduralTextures {
  // 1. Clean bluish-slate road texture with painted stripes
  const [roadC, rCtx] = makeCanvas(256, 256);
  rCtx.fillStyle = '#3B4861';
  rCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 600; i++) {
    rCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.08)';
    rCtx.fillRect((i * 73) % 256, (i * 137) % 256, 4, 4);
  }
  rCtx.fillStyle = '#E2E8F0';
  rCtx.fillRect(8, 0, 8, 256);
  rCtx.fillRect(240, 0, 8, 256);
  rCtx.fillStyle = '#FDE047';
  for (let y = 16; y < 256; y += 64) {
    rCtx.fillRect(122, y, 12, 34);
  }
  const road = finalizeTexture(roadC, maxAnisotropy, 1, 8);

  // 2. Sunny central plaza tiles
  const [plazaC, pCtx] = makeCanvas(256, 256);
  pCtx.fillStyle = '#FEF3C7';
  pCtx.fillRect(0, 0, 256, 256);
  const tile = 64;
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      pCtx.fillStyle = (r + col) % 2 === 0 ? '#FFFBEB' : '#FDE68A';
      pCtx.fillRect(col * tile + 2, r * tile + 2, tile - 4, tile - 4);
      pCtx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
      pCtx.lineWidth = 2;
      pCtx.strokeRect(col * tile + 2, r * tile + 2, tile - 4, tile - 4);
    }
  }
  const plaza = finalizeTexture(plazaC, maxAnisotropy, 4, 4);

  // 3. Park grass turf texture
  const [grassC, gCtx] = makeCanvas(256, 256);
  gCtx.fillStyle = '#34D399';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) {
    gCtx.fillStyle = i % 2 === 0 ? '#10B981' : '#6EE7B7';
    gCtx.beginPath();
    gCtx.arc((i * 59) % 256, (i * 97) % 256, 6 + (i % 5), 0, Math.PI * 2);
    gCtx.fill();
  }
  const grass = finalizeTexture(grassC, maxAnisotropy, 10, 10);

  // 4. Toy-tech colorful facades
  const facadeBlue = createFacadeTexture('#0EA5E9', '#0369A1', '#BAE6FD', maxAnisotropy);
  const facadeOrange = createFacadeTexture('#FB923C', '#C2410C', '#FED7AA', maxAnisotropy);
  const facadePurple = createFacadeTexture('#A78BFA', '#6D28D9', '#DDD6FE', maxAnisotropy);
  const facadeEmerald = createFacadeTexture('#34D399', '#047857', '#A7F3D0', maxAnisotropy);

  // 5. Neon gadget store billboards
  const signShopee = createSignTexture('#FB923C', '#EA580C', 'PROMO VIP', 'PETI SHOPEE 3D', maxAnisotropy);
  const signGadget = createSignTexture('#0EA5E9', '#2563EB', 'GadgetAffiliate', 'CITY ARENA 3D', maxAnisotropy);

  // 6. Soft radial contact shadow
  const [shC, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(15, 23, 42, 0.52)');
  shGrad.addColorStop(0.55, 'rgba(15, 23, 42, 0.22)');
  shGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = finalizeTexture(shC, maxAnisotropy);

  // 7. Bright daytime OR Golden Hour sunset console sky gradient
  const [skyC, skCtx] = makeCanvas(64, 512);
  const skyGrad = skCtx.createLinearGradient(0, 0, 0, 512);
  if (goldenHour) {
    skyGrad.addColorStop(0, '#B45309');
    skyGrad.addColorStop(0.28, '#EA580C');
    skyGrad.addColorStop(0.56, '#F59E0B');
    skyGrad.addColorStop(0.8, '#FDE047');
    skyGrad.addColorStop(1, '#FEF3C7');
  } else {
    skyGrad.addColorStop(0, '#0284C7');
    skyGrad.addColorStop(0.36, '#38BDF8');
    skyGrad.addColorStop(0.68, '#BAE6FD');
    skyGrad.addColorStop(0.88, '#FEF3C7');
    skyGrad.addColorStop(1, '#FDE68A');
  }
  skCtx.fillStyle = skyGrad;
  skCtx.fillRect(0, 0, 64, 512);
  const skyBackdrop = finalizeTexture(skyC, maxAnisotropy);

  return {
    road,
    plaza,
    grass,
    facadeBlue,
    facadeOrange,
    facadePurple,
    facadeEmerald,
    signShopee,
    signGadget,
    contactShadow,
    skyBackdrop,
    dispose: () => {
      road.dispose();
      plaza.dispose();
      grass.dispose();
      facadeBlue.dispose();
      facadeOrange.dispose();
      facadePurple.dispose();
      facadeEmerald.dispose();
      signShopee.dispose();
      signGadget.dispose();
      contactShadow.dispose();
      skyBackdrop.dispose();
    },
  };
}

export interface HeroRigRefs {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  jetFlameLeft: THREE.Mesh;
  jetFlameRight: THREE.Mesh;
  muzzleFlash: THREE.Mesh;
  fanSpinMesh: THREE.Object3D | null;
  shieldRing: THREE.Mesh;
}

function createCuteEyesGroup(y: number, z: number, spacing = 0.2): THREE.Group {
  const g = new THREE.Group();
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.2,
    metalness: 0.1,
  });
  const gleamMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    roughness: 0.7,
    metalness: 0,
  });

  [-spacing, spacing].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), eyeMat);
    eye.position.set(x, y, z);
    g.add(eye);
    const gleam = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), gleamMat);
    gleam.position.set(x + 0.028, y + 0.032, z + 0.072);
    g.add(gleam);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), cheekMat);
    cheek.scale.set(1.25, 0.75, 0.4);
    cheek.position.set(x * 1.45, y - 0.12, z - 0.02);
    g.add(cheek);
  });

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.02, 8, 16, Math.PI),
    eyeMat
  );
  smile.position.set(0, y - 0.11, z + 0.03);
  smile.rotation.z = Math.PI;
  g.add(smile);

  return g;
}

export function buildGadgetHeroRig(hero: AdventureHeroSpec): HeroRigRefs {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hero.primaryColor),
    roughness: 0.26,
    metalness: 0.22,
    clearcoat: 0.7,
    clearcoatRoughness: 0.18,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hero.accentColor),
    roughness: 0.45,
    metalness: 0.45,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.8,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hero.visorColor),
    emissive: new THREE.Color(hero.visorColor),
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.35,
    clearcoat: 1.0,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.42,
    metalness: 0.05,
  });

  // Legs (articulated at hip pivot so bottom rests at y=0)
  const makeLeg = (x: number): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.56, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.24, 6, 12), darkMetalMat);
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    leg.add(thigh);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.44), primaryMat);
    boot.position.set(0, -0.45, 0.07);
    boot.castShadow = true;
    leg.add(boot);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.46), whiteMat);
    sole.position.set(0, -0.53, 0.07);
    leg.add(sole);
    return leg;
  };
  const leftLeg = makeLeg(-0.22);
  const rightLeg = makeLeg(0.22);
  bodyPivot.add(leftLeg, rightLeg);

  // Torso (primary silhouette + chest badge + belt trim)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.52), primaryMat);
  torso.position.y = 0.96;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.09), whiteMat);
  chestPlate.position.set(0, 1.04, 0.27);
  bodyPivot.add(chestPlate);

  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 1), visorMat);
  chestCore.position.set(0, 1.04, 0.34);
  bodyPivot.add(chestCore);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, 0.56), accentMat);
  belt.position.y = 0.64;
  bodyPivot.add(belt);

  // Jetpack on back (clearly visible from PUBG-style 3rd-person camera!)
  const jetpack = new THREE.Group();
  jetpack.position.set(0, 1.02, -0.36);
  const packBody = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.5, 0.26), darkMetalMat);
  packBody.castShadow = true;
  jetpack.add(packBody);

  const nozzleMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.28,
    metalness: 0.85,
  });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const makeThruster = (x: number): THREE.Mesh => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.54, 12), accentMat);
    tank.position.set(x, 0.02, -0.05);
    jetpack.add(tank);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.12, 10), nozzleMat);
    nozzle.position.set(x, -0.28, -0.05);
    jetpack.add(nozzle);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.42, 10), flameMat);
    flame.rotation.x = Math.PI;
    flame.position.set(x, -0.5, -0.05);
    flame.scale.set(0.7, 0.35, 0.7);
    jetpack.add(flame);
    return flame;
  };
  const jetFlameLeft = makeThruster(-0.2);
  const jetFlameRight = makeThruster(0.2);
  bodyPivot.add(jetpack);

  // Left arm (swings naturally)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.5, 1.18, 0);
  const lShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), accentMat);
  leftArm.add(lShoulder);
  const lForearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 6, 10), whiteMat);
  lForearm.position.set(-0.04, -0.26, 0.05);
  lForearm.castShadow = true;
  leftArm.add(lForearm);
  const lGlove = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), primaryMat);
  lGlove.position.set(-0.04, -0.48, 0.08);
  leftArm.add(lGlove);
  bodyPivot.add(leftArm);

  // Right arm (holds Plasma Gadget Blaster forward!)
  const rightArm = new THREE.Group();
  rightArm.position.set(0.5, 1.18, 0);
  const rShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), accentMat);
  rightArm.add(rShoulder);
  const rForearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 6, 10), whiteMat);
  rForearm.rotation.x = Math.PI * 0.42;
  rForearm.position.set(0.06, -0.1, 0.24);
  rightArm.add(rForearm);
  const blasterBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.56), darkMetalMat);
  blasterBody.position.set(0.08, -0.08, 0.56);
  blasterBody.castShadow = true;
  rightArm.add(blasterBody);
  const blasterBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.3, 10), visorMat);
  blasterBarrel.rotation.x = Math.PI * 0.5;
  blasterBarrel.position.set(0.08, -0.06, 0.88);
  rightArm.add(blasterBarrel);
  const muzzleFlash = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.18, 0),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  muzzleFlash.position.set(0.08, -0.06, 1.08);
  muzzleFlash.visible = false;
  rightArm.add(muzzleFlash);
  bodyPivot.add(rightArm);

  // Distinct Head matching each of the 11 GadgetFliate tiers!
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.72, 0);
  let fanSpinMesh: THREE.Object3D | null = null;

  switch (hero.tier) {
    case 1: {
      // Earbuds Mini: round glossy pod + dual earbud stems
      const pod = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 16), primaryMat);
      pod.scale.set(1.12, 0.96, 0.98);
      pod.castShadow = true;
      headGroup.add(pod);
      [-0.46, 0.46].forEach((x) => {
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), whiteMat);
        bud.position.set(x, 0.16, 0.05);
        headGroup.add(bud);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.34, 8), whiteMat);
        stem.position.set(x * 1.06, -0.04, 0.06);
        headGroup.add(stem);
      });
      headGroup.add(createCuteEyesGroup(0.02, 0.41, 0.16));
      break;
    }
    case 2: {
      // Mouse Gaming: sleek arched shell + glowing RGB scroll crest
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.44, 18, 16), primaryMat);
      shell.scale.set(0.96, 0.92, 1.2);
      shell.castShadow = true;
      headGroup.add(shell);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.045, 10, 18), visorMat);
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(0, 0.38, 0.08);
      headGroup.add(wheel);
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.03, 8, 22), visorMat);
      stripe.rotation.x = Math.PI / 2;
      stripe.position.y = -0.08;
      headGroup.add(stripe);
      headGroup.add(createCuteEyesGroup(0.0, 0.48, 0.16));
      break;
    }
    case 3: {
      // Smartwatch Ceria: rounded square watch bezel + crown dial + top strap
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.42), darkMetalMat);
      bezel.castShadow = true;
      headGroup.add(bezel);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.08), primaryMat);
      screen.position.z = 0.21;
      headGroup.add(screen);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 12), visorMat);
      crown.rotation.z = Math.PI / 2;
      crown.position.set(0.44, 0.08, 0);
      headGroup.add(crown);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.34), accentMat);
      strap.position.set(0, 0.44, -0.02);
      headGroup.add(strap);
      headGroup.add(createCuteEyesGroup(0.02, 0.26, 0.16));
      break;
    }
    case 4: {
      // Stik Game Pro: wide controller head + dual grip ears + thumbsticks
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.56, 0.42), primaryMat);
      pad.castShadow = true;
      headGroup.add(pad);
      [-0.48, 0.48].forEach((x) => {
        const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.22, 6, 10), accentMat);
        grip.position.set(x, -0.18, 0.02);
        grip.rotation.z = x < 0 ? 0.35 : -0.35;
        headGroup.add(grip);
      });
      const stickL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.16, 12), darkMetalMat);
      stickL.position.set(-0.26, 0.32, 0);
      const stickR = stickL.clone();
      stickR.position.x = 0.26;
      headGroup.add(stickL, stickR);
      headGroup.add(createCuteEyesGroup(0.02, 0.23, 0.19));
      break;
    }
    case 5: {
      // HP Gaming 5G: sleek slab + glowing visor + rear triple camera module
      const phone = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 0.28), primaryMat);
      phone.castShadow = true;
      headGroup.add(phone);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.06), visorMat);
      screen.position.z = 0.15;
      headGroup.add(screen);
      const camBump = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.08), darkMetalMat);
      camBump.position.set(-0.14, 0.18, -0.17);
      headGroup.add(camBump);
      [0.27, 0.15, 0.06].forEach((ly, i) => {
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10), whiteMat);
        lens.rotation.x = Math.PI / 2;
        lens.position.set(i === 2 ? -0.07 : -0.18, ly, -0.22);
        headGroup.add(lens);
      });
      headGroup.add(createCuteEyesGroup(0.08, 0.19, 0.14));
      break;
    }
    case 6: {
      // Blender Pintar: translucent glass pitcher + emerald base + fruit blade top
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.34, 16), accentMat);
      base.position.y = -0.22;
      base.castShadow = true;
      headGroup.add(base);
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.32, 0.56, 16),
        new THREE.MeshPhysicalMaterial({
          color: 0xa7f3d0,
          transparent: true,
          opacity: 0.75,
          roughness: 0.12,
          metalness: 0.1,
          clearcoat: 1,
        })
      );
      jar.position.y = 0.2;
      headGroup.add(jar);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.14, 16), whiteMat);
      lid.position.y = 0.54;
      headGroup.add(lid);
      headGroup.add(createCuteEyesGroup(-0.16, 0.38, 0.15));
      break;
    }
    case 7: {
      // Rice Cooker Digital: glossy golden rounded pot + top steam handle
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.4, 0.62, 18), primaryMat);
      pot.castShadow = true;
      headGroup.add(pot);
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), whiteMat);
      lid.position.y = 0.3;
      headGroup.add(lid);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 16, Math.PI), darkMetalMat);
      handle.position.y = 0.68;
      headGroup.add(handle);
      headGroup.add(createCuteEyesGroup(0.02, 0.43, 0.17));
      break;
    }
    case 8: {
      // Tablet Belajar: wide smart screen + floating stylus crest
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.22), darkMetalMat);
      tab.castShadow = true;
      headGroup.add(tab);
      const lcd = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.54, 0.06), primaryMat);
      lcd.position.z = 0.11;
      headGroup.add(lcd);
      const stylus = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.8, 8), visorMat);
      stylus.rotation.z = -0.55;
      stylus.position.set(0.32, 0.46, 0.08);
      headGroup.add(stylus);
      headGroup.add(createCuteEyesGroup(0.02, 0.15, 0.18));
      break;
    }
    case 9: {
      // Smart TV 4K: ultra-wide cinema frame + stand ears
      const tv = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.68, 0.24), darkMetalMat);
      tv.castShadow = true;
      headGroup.add(tv);
      const disp = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.54, 0.06), primaryMat);
      disp.position.z = 0.12;
      headGroup.add(disp);
      const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.42, 6), visorMat);
      antL.position.set(-0.24, 0.5, 0);
      antL.rotation.z = 0.35;
      const antR = antL.clone();
      antR.position.x = 0.24;
      antR.rotation.z = -0.35;
      headGroup.add(antL, antR);
      headGroup.add(createCuteEyesGroup(0.02, 0.16, 0.22));
      break;
    }
    case 10: {
      // PC Gaming RGB: tempered tower head + spinning glowing RGB fan!
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.84, 0.62), darkMetalMat);
      tower.castShadow = true;
      headGroup.add(tower);
      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.06), primaryMat);
      frontGlass.position.z = 0.31;
      headGroup.add(frontGlass);
      const fanGroup = new THREE.Group();
      fanGroup.position.set(0, 0.46, 0);
      for (let i = 0; i < 4; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.12), visorMat);
        blade.rotation.y = (i * Math.PI) / 4;
        fanGroup.add(blade);
      }
      headGroup.add(fanGroup);
      fanSpinMesh = fanGroup;
      headGroup.add(createCuteEyesGroup(0.02, 0.36, 0.17));
      break;
    }
    default: {
      // Tier 11: Kulkas Smart Home Royal Crown Hero!
      const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.96, 0.66), primaryMat);
      fridge.castShadow = true;
      headGroup.add(fridge);
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.94, 0.04), darkMetalMat);
      seam.position.set(0, 0, 0.33);
      headGroup.add(seam);
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.28, 0.24, 6),
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          roughness: 0.22,
          metalness: 0.85,
          emissive: 0xca8a04,
          emissiveIntensity: 0.35,
        })
      );
      crown.position.set(0, 0.6, 0);
      headGroup.add(crown);
      headGroup.add(createCuteEyesGroup(0.08, 0.36, 0.19));
      break;
    }
  }

  bodyPivot.add(headGroup);

  // Subtle dash/hero aura ring around feet
  const shieldRing = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.82, 24),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(hero.visorColor),
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  shieldRing.rotation.x = -Math.PI / 2;
  shieldRing.position.y = 0.05;
  root.add(shieldRing);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    jetFlameLeft,
    jetFlameRight,
    muzzleFlash,
    fanSpinMesh,
    shieldRing,
  };
}

export function buildConsoleButtonMesh(accentColor: number): {
  group: THREE.Group;
  capMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  beaconMesh: THREE.Mesh;
} {
  const group = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.85, 0.42, 8),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.38,
      metalness: 0.72,
    })
  );
  base.position.y = 0.21;
  base.receiveShadow = true;
  base.castShadow = true;
  group.add(base);

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.12, 10, 24),
    new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.55,
      roughness: 0.3,
      metalness: 0.3,
    })
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.42;
  group.add(collar);

  const capMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 1.24, 0.54, 16),
    new THREE.MeshPhysicalMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.38,
      roughness: 0.18,
      metalness: 0.2,
      clearcoat: 1,
    })
  );
  capMesh.position.y = 0.66;
  capMesh.castShadow = true;
  group.add(capMesh);

  const ringMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.9, 2.25, 28),
    new THREE.MeshBasicMaterial({
      color: accentColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.06;
  group.add(ringMesh);

  const beaconMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.65, 16, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beaconMesh.position.y = 8.4;
  group.add(beaconMesh);

  return { group, capMesh, ringMesh, beaconMesh };
}

export function buildLootCrateMesh(kind: 'standard' | 'gold' | 'shopee'): {
  group: THREE.Group;
  boxGroup: THREE.Group;
  beacon: THREE.Mesh;
} {
  const group = new THREE.Group();
  const boxGroup = new THREE.Group();
  group.add(boxGroup);

  const bodyColor = kind === 'shopee' ? 0xf97316 : kind === 'gold' ? 0xfacc15 : 0x0ea5e9;
  const strapColor = kind === 'shopee' ? 0xffffff : kind === 'gold' ? 0x92400e : 0xe0f2fe;

  const crateBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 1.1, 1.35),
    new THREE.MeshPhysicalMaterial({
      color: bodyColor,
      roughness: 0.28,
      metalness: kind === 'gold' ? 0.65 : 0.25,
      clearcoat: 0.6,
    })
  );
  crateBody.position.y = 0.58;
  crateBody.castShadow = true;
  boxGroup.add(crateBody);

  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(1.44, 0.26, 1.44),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.42,
      metalness: 0.65,
    })
  );
  lid.position.y = 1.18;
  lid.castShadow = true;
  boxGroup.add(lid);

  const strapMat = new THREE.MeshStandardMaterial({
    color: strapColor,
    roughness: 0.35,
    metalness: 0.4,
  });
  const strapX = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.14, 0.2), strapMat);
  strapX.position.y = 0.6;
  const strapZ = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.14, 1.42), strapMat);
  strapZ.position.y = 0.6;
  boxGroup.add(strapX, strapZ);

  const clasp = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshBasicMaterial({ color: kind === 'shopee' ? 0xfef08a : 0xffffff })
  );
  clasp.position.y = 1.56;
  boxGroup.add(clasp);

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.55, kind === 'standard' ? 11 : 18, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color: bodyColor,
      transparent: true,
      opacity: kind === 'standard' ? 0.16 : 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beacon.position.y = kind === 'standard' ? 6.0 : 9.4;
  group.add(beacon);

  return { group, boxGroup, beacon };
}

export function buildDroneMesh(isBoss: boolean): {
  group: THREE.Group;
  rotors: THREE.Object3D[];
  shieldMesh: THREE.Mesh | null;
  coreMesh: THREE.Mesh;
} {
  const group = new THREE.Group();
  const s = isBoss ? 2.15 : 1.0;

  const hullMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0x3b0764 : 0x1e293b,
    roughness: 0.32,
    metalness: 0.78,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0xf43f5e : 0xa855f7,
    emissive: isBoss ? 0xe11d48 : 0x7e22ce,
    emissiveIntensity: 0.55,
    roughness: 0.28,
    metalness: 0.35,
  });

  const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.72 * s, 1), hullMat);
  body.scale.set(1.15, 0.7, 1.15);
  body.castShadow = true;
  group.add(body);

  const coreMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32 * s, 14, 14), accentMat);
  coreMesh.position.set(0, -0.05 * s, 0.55 * s);
  group.add(coreMesh);

  const rotors: THREE.Object3D[] = [];
  const angles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  angles.forEach((ang) => {
    const rx = Math.cos(ang) * 0.96 * s;
    const rz = Math.sin(ang) * 0.96 * s;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14 * s, 0.12 * s, 1.1 * s), hullMat);
    arm.position.set(rx * 0.5, 0.1 * s, rz * 0.5);
    arm.rotation.y = -ang + Math.PI * 0.5;
    group.add(arm);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.2 * s, 0.16 * s, 10), accentMat);
    hub.position.set(rx, 0.16 * s, rz);
    group.add(hub);

    const rotor = new THREE.Group();
    rotor.position.set(rx, 0.26 * s, rz);
    const blade1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.9 * s, 0.03 * s, 0.11 * s),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    const blade2 = blade1.clone();
    blade2.rotation.y = Math.PI * 0.5;
    rotor.add(blade1, blade2);
    group.add(rotor);
    rotors.push(rotor);
  });

  let shieldMesh: THREE.Mesh | null = null;
  if (isBoss) {
    shieldMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.95 * s, 1),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.28,
        wireframe: true,
      })
    );
    group.add(shieldMesh);
  }

  return { group, rotors, shieldMesh, coreMesh };
}

export interface WavingFlagRig {
  group: THREE.Group;
  flagMesh: THREE.Mesh;
  basePositions: Float32Array;
  flagWidth: number;
  dispose: () => void;
}

export function createMerahPutihTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 170);
  // Official equal horizontal bands: Red (#DC2626) top, White (#FFFFFF) bottom
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(0, 0, 256, 85);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 85, 256, 85);
  // Subtle woven fabric shading
  for (let x = 0; x < 256; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(x, 0, 4, 170);
  }
  const tex = finalizeTexture(c, maxAnisotropy);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function buildIndonesianFlag(
  poleHeight: number,
  flagWidth: number,
  flagHeight: number,
  maxAnisotropy: number
): WavingFlagRig {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  // Marble stepped plinth
  const plinthGeo = new THREE.CylinderGeometry(0.95, 1.3, 0.7, 8);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.45,
    metalness: 0.08,
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = 0.35;
  plinth.receiveShadow = true;
  group.add(plinth);
  disposables.push(plinthGeo, plinthMat);

  // Polished steel flagpole
  const poleGeo = new THREE.CylinderGeometry(0.09, 0.16, poleHeight, 10);
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.85,
  });
  const pole = new THREE.Mesh(poleGeo, poleMat);
  pole.position.y = poleHeight / 2 + 0.5;
  pole.castShadow = true;
  group.add(pole);
  disposables.push(poleGeo, poleMat);

  // Golden finial sphere on top
  const finialGeo = new THREE.SphereGeometry(0.24, 12, 12);
  const finialMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.2,
    metalness: 0.9,
  });
  const finial = new THREE.Mesh(finialGeo, finialMat);
  finial.position.y = poleHeight + 0.65;
  group.add(finial);
  disposables.push(finialGeo, finialMat);

  // Subdivided cloth mesh pinned along pole edge (x = 0)
  const flagGeo = new THREE.PlaneGeometry(flagWidth, flagHeight, 12, 5);
  flagGeo.translate(flagWidth / 2 + 0.12, 0, 0);
  const posAttr = flagGeo.attributes.position as THREE.BufferAttribute;
  const basePositions = new Float32Array(posAttr.array);

  const flagTex = createMerahPutihTexture(maxAnisotropy);
  const flagMat = new THREE.MeshStandardMaterial({
    map: flagTex,
    roughness: 0.65,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0, poleHeight - flagHeight * 0.5 + 0.2, 0);
  flagMesh.castShadow = true;
  group.add(flagMesh);
  disposables.push(flagGeo, flagMat, flagTex);

  return {
    group,
    flagMesh,
    basePositions,
    flagWidth,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export function buildMonasMonument(): {
  group: THREE.Group;
  flameMesh: THREE.Mesh;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const marbleMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.28,
      metalness: 0.06,
      clearcoat: 0.35,
      clearcoatRoughness: 0.35,
    })
  );
  const warmMarbleMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf1ece1,
      roughness: 0.42,
      metalness: 0.05,
    })
  );
  const slateTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.45,
      metalness: 0.35,
    })
  );
  const goldMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.45,
      roughness: 0.14,
      metalness: 0.92,
      clearcoat: 0.85,
    })
  );
  const waterMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.1,
      metalness: 0.12,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.86,
    })
  );

  // Outer reflecting pool ring around Monas
  const poolRimGeo = track(new THREE.TorusGeometry(9.2, 0.48, 12, 48));
  const poolRim = new THREE.Mesh(poolRimGeo, warmMarbleMat);
  poolRim.rotation.x = Math.PI / 2;
  poolRim.position.y = 0.24;
  poolRim.receiveShadow = true;
  group.add(poolRim);

  const poolWaterGeo = track(new THREE.CylinderGeometry(8.95, 8.95, 0.22, 48));
  const poolWater = new THREE.Mesh(poolWaterGeo, waterMat);
  poolWater.position.y = 0.14;
  group.add(poolWater);

  // Stepped square base platform
  const step1Geo = track(new THREE.BoxGeometry(12.2, 0.7, 12.2));
  const step1 = new THREE.Mesh(step1Geo, warmMarbleMat);
  step1.position.y = 0.35;
  step1.receiveShadow = true;
  step1.castShadow = true;
  group.add(step1);

  const step2Geo = track(new THREE.BoxGeometry(10.0, 0.9, 10.0));
  const step2 = new THREE.Mesh(step2Geo, marbleMat);
  step2.position.y = 1.1;
  step2.receiveShadow = true;
  step2.castShadow = true;
  group.add(step2);

  // Iconically flared Monas Cawan (goblet base via LatheGeometry)
  const cawanPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(3.8, 0.0),
    new THREE.Vector2(4.4, 1.3),
    new THREE.Vector2(6.5, 4.1),
    new THREE.Vector2(6.95, 4.55),
    new THREE.Vector2(6.75, 4.85),
    new THREE.Vector2(2.4, 4.85),
    new THREE.Vector2(0.0, 4.85),
  ];
  const cawanGeo = track(new THREE.LatheGeometry(cawanPts, 4));
  cawanGeo.rotateY(Math.PI / 4);
  const cawan = new THREE.Mesh(cawanGeo, marbleMat);
  cawan.position.y = 1.5;
  cawan.castShadow = true;
  cawan.receiveShadow = true;
  group.add(cawan);

  // Decorative dark bronze collar around Pelataran Cawan rim
  const cawanRimGeo = track(new THREE.BoxGeometry(9.95, 0.38, 9.95));
  const cawanRim = new THREE.Mesh(cawanRimGeo, slateTrimMat);
  cawanRim.position.y = 6.25;
  group.add(cawanRim);

  // Tall tapered obelisk shaft (Tugu Monas)
  const shaftGeo = track(new THREE.CylinderGeometry(1.1, 2.25, 29.5, 4));
  shaftGeo.rotateY(Math.PI / 4);
  const shaft = new THREE.Mesh(shaftGeo, marbleMat);
  shaft.position.y = 20.8;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  // Golden subtle vertical accent seam stripe on shaft corners
  const deckGeo = track(new THREE.BoxGeometry(2.75, 0.65, 2.75));
  const deck = new THREE.Mesh(deckGeo, warmMarbleMat);
  deck.position.y = 35.6;
  deck.castShadow = true;
  group.add(deck);

  const railGeo = track(new THREE.BoxGeometry(2.9, 0.42, 2.9));
  const rail = new THREE.Mesh(railGeo, slateTrimMat);
  rail.position.y = 36.1;
  group.add(rail);

  // Sculpted golden Lidah Api Emas (iconic golden flame crown)
  const flamePedestalGeo = track(new THREE.CylinderGeometry(0.9, 1.12, 1.2, 12));
  const flamePedestal = new THREE.Mesh(flamePedestalGeo, slateTrimMat);
  flamePedestal.position.y = 36.85;
  group.add(flamePedestal);

  const flamePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.75, 0.3),
    new THREE.Vector2(1.05, 1.2),
    new THREE.Vector2(0.88, 2.45),
    new THREE.Vector2(0.55, 3.65),
    new THREE.Vector2(0.28, 4.75),
    new THREE.Vector2(0.02, 5.6),
  ];
  const flameGeo = track(new THREE.LatheGeometry(flamePts, 16));
  const flameMesh = new THREE.Mesh(flameGeo, goldMat);
  flameMesh.position.y = 37.35;
  group.add(flameMesh);

  // Warm red-gold monument uplights accent ring
  const glowRingGeo = track(new THREE.TorusGeometry(6.2, 0.14, 8, 32));
  const glowRingMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.72 })
  );
  const glowRing = new THREE.Mesh(glowRingGeo, glowRingMat);
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = 1.6;
  group.add(glowRing);

  return {
    group,
    flameMesh,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export function buildPresidentialPalace(maxAnisotropy: number): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const whiteMarble = track(
    new THREE.MeshStandardMaterial({
      color: 0xfafaf9,
      roughness: 0.42,
      metalness: 0.05,
    })
  );
  const creamTrim = track(
    new THREE.MeshStandardMaterial({
      color: 0xe7e5e4,
      roughness: 0.55,
      metalness: 0.05,
    })
  );
  const roofSlate = track(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.5,
      metalness: 0.28,
    })
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xb45309,
      emissiveIntensity: 0.25,
      roughness: 0.24,
      metalness: 0.88,
    })
  );
  const redCarpetMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.85,
      metalness: 0.02,
    })
  );
  const windowGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.16,
      metalness: 0.35,
      clearcoat: 0.9,
    })
  );

  // Broad marble terrace foundation
  const plinthGeo = track(new THREE.BoxGeometry(38, 1.5, 16));
  const plinth = new THREE.Mesh(plinthGeo, creamTrim);
  plinth.position.y = 0.75;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  // Grand front steps + royal red carpet runner
  const stepsGeo = track(new THREE.BoxGeometry(14, 0.75, 3.2));
  const steps = new THREE.Mesh(stepsGeo, whiteMarble);
  steps.position.set(0, 0.38, 9.2);
  steps.receiveShadow = true;
  group.add(steps);

  const carpetGeo = track(new THREE.BoxGeometry(5.6, 0.16, 12));
  const carpet = new THREE.Mesh(carpetGeo, redCarpetMat);
  carpet.position.set(0, 0.12, 13.5);
  group.add(carpet);

  // Main central neoclassical hall
  const mainBodyGeo = track(new THREE.BoxGeometry(22, 10.5, 11.5));
  const mainBody = new THREE.Mesh(mainBodyGeo, whiteMarble);
  mainBody.position.set(0, 6.75, -0.5);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  group.add(mainBody);

  // Twin side colonnade wings
  const wingGeo = track(new THREE.BoxGeometry(9.5, 7.6, 9.2));
  [-14.2, 14.2].forEach((wx) => {
    const wing = new THREE.Mesh(wingGeo, whiteMarble);
    wing.position.set(wx, 5.3, -1.2);
    wing.castShadow = true;
    wing.receiveShadow = true;
    group.add(wing);

    const wingRoofGeo = track(new THREE.BoxGeometry(10.3, 0.85, 10.0));
    const wingRoof = new THREE.Mesh(wingRoofGeo, roofSlate);
    wingRoof.position.set(wx, 9.45, -1.2);
    group.add(wingRoof);

    // Wing windows
    const winGeo = track(new THREE.BoxGeometry(1.7, 2.8, 0.18));
    [-2.4, 2.4].forEach((ox) => {
      const win = new THREE.Mesh(winGeo, windowGlassMat);
      win.position.set(wx + ox, 5.6, 3.45);
      group.add(win);
    });
  });

  // Grand recessed front windows on main palace block
  const tallWinGeo = track(new THREE.BoxGeometry(1.7, 4.1, 0.2));
  [-7.2, -3.6, 3.6, 7.2].forEach((wx) => {
    const win = new THREE.Mesh(tallWinGeo, windowGlassMat);
    win.position.set(wx, 6.2, 5.3);
    group.add(win);
  });

  // Double ceremonial entrance doorway
  const doorGeo = track(new THREE.BoxGeometry(3.4, 4.8, 0.26));
  const doorMat = track(
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.55, metalness: 0.2 })
  );
  const door = new THREE.Mesh(doorGeo, doorMat);
  door.position.set(0, 3.9, 5.3);
  group.add(door);

  // Portico slab & 8 iconic fluted white columns (Istana Merdeka silhouette)
  const porticoFloorGeo = track(new THREE.BoxGeometry(21.5, 0.5, 4.4));
  const porticoFloor = new THREE.Mesh(porticoFloorGeo, creamTrim);
  porticoFloor.position.set(0, 1.72, 6.8);
  group.add(porticoFloor);

  const colGeo = track(new THREE.CylinderGeometry(0.46, 0.54, 8.8, 12));
  const colPositions = [-9.2, -6.5, -3.8, -1.5, 1.5, 3.8, 6.5, 9.2];
  colPositions.forEach((cx) => {
    const col = new THREE.Mesh(colGeo, whiteMarble);
    col.position.set(cx, 6.2, 7.85);
    col.castShadow = true;
    group.add(col);
  });

  // Entablature frieze beam above columns
  const entabGeo = track(new THREE.BoxGeometry(22.8, 1.25, 13.8));
  const entab = new THREE.Mesh(entabGeo, creamTrim);
  entab.position.set(0, 11.2, 1.6);
  group.add(entab);

  // Triangular neoclassical Pediment (ExtrudeGeometry)
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-11.6, 0);
  pedShape.lineTo(11.6, 0);
  pedShape.lineTo(0, 3.6);
  pedShape.closePath();
  const pedGeo = track(
    new THREE.ExtrudeGeometry(pedShape, {
      depth: 2.2,
      bevelEnabled: true,
      bevelThickness: 0.25,
      bevelSize: 0.2,
      bevelSegments: 2,
    })
  );
  const pediment = new THREE.Mesh(pedGeo, whiteMarble);
  pediment.position.set(0, 11.8, 6.6);
  pediment.castShadow = true;
  group.add(pediment);

  // Golden Garuda-inspired emblem crest on the pediment center
  const crestGeo = track(new THREE.CylinderGeometry(1.15, 1.15, 0.36, 18));
  crestGeo.rotateX(Math.PI / 2);
  const crest = new THREE.Mesh(crestGeo, goldMat);
  crest.position.set(0, 13.15, 9.1);
  group.add(crest);

  // Main sloped-profile roof cap
  const mainRoofGeo = track(new THREE.BoxGeometry(22.6, 1.1, 11.8));
  const mainRoof = new THREE.Mesh(mainRoofGeo, roofSlate);
  mainRoof.position.set(0, 12.2, -0.6);
  group.add(mainRoof);

  // Crisp sign banner: ISTANA PRESIDEN
  const bannerTex = track(
    createDynamicBillboardTexture(
      'ISTANA PRESIDEN',
      'REPUBLIK INDONESIA · KOTA 3D',
      'MERDEKA',
      '#DC2626',
      '#991B1B',
      maxAnisotropy,
      true
    )
  );
  const bannerMat = track(new THREE.MeshBasicMaterial({ map: bannerTex }));
  const bannerGeo = track(new THREE.PlaneGeometry(11.2, 2.75));
  const banner = new THREE.Mesh(bannerGeo, bannerMat);
  banner.position.set(0, 10.65, 9.05);
  group.add(banner);

  return {
    group,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

