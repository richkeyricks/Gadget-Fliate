import {
  ArrowLeft,
  Bomb,
  Coins,
  Compass,
  Crosshair,
  Crown,
  Gift,
  Hand,
  Heart,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Shield,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  GRAND_BONUS_CONSTANTS,
  getAdventureHero,
} from '../game/adventureHeroes';
import { soundEngine } from '../game/audio';
import {
  HeroRigRefs,
  WavingFlagRig,
  buildConsoleButtonMesh,
  buildDroneMesh,
  buildGadgetHeroRig,
  buildIndonesianFlag,
  buildLootCrateMesh,
  buildMonasMonument,
  buildPresidentialPalace,
  createCrateBannerSprite,
  createDynamicBillboardTexture,
  createProceduralTextures,
} from '../game/city3dAssets';
import { Adventure3DSummary, OnlineLeaderboardEntry } from '../game/types';

interface CityAdventure3DProps {
  heroTier: number;
  soundEnabled: boolean;
  top10Entries?: OnlineLeaderboardEntry[];
  weeklyRookieEntries?: OnlineLeaderboardEntry[];
  goldenHourActive?: boolean;
  onToggleSound: () => void;
  onFinishAdventure: (summary: Adventure3DSummary, openShopeeAfter?: boolean) => void;
  onCancelExit: () => void;
}

interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

interface ConsoleButtonEntity {
  id: number;
  label: string;
  x: number;
  z: number;
  pressed: boolean;
  pressAnim: number;
  group: THREE.Group;
  capMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  beaconMesh: THREE.Mesh;
}

interface LootCrateEntity {
  id: number;
  kind: 'standard' | 'gold' | 'shopee';
  x: number;
  z: number;
  opened: boolean;
  group: THREE.Group;
  boxGroup: THREE.Group;
  beacon: THREE.Mesh;
}

interface DroneEntity {
  id: number;
  isBoss: boolean;
  x: number;
  y: number;
  z: number;
  homeX: number;
  homeZ: number;
  orbitAngle: number;
  orbitRadius: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  fireCooldown: number;
  hitFlash: number;
  group: THREE.Group;
  rotors: THREE.Object3D[];
  shieldMesh: THREE.Mesh | null;
  coreMesh: THREE.Mesh;
}

interface CoinEntity {
  x: number;
  y: number;
  z: number;
  collected: boolean;
  mesh: THREE.Mesh;
  phase: number;
}

interface ProjectileEntity {
  fromPlayer: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  damage: number;
  mesh: THREE.Mesh;
}

interface ParticleEntity {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  mesh: THREE.Mesh;
}

interface BouncePadEntity {
  x: number;
  z: number;
  mesh: THREE.Mesh;
}

interface RadarPoint {
  x: number;
  z: number;
  color: string;
  kind?: 'button' | 'crate' | 'boss' | 'shop';
}

interface HudSnapshot {
  timeLeft: number;
  hp: number;
  maxHp: number;
  points: number;
  coins: number;
  bombs: number;
  zaps: number;
  shakes: number;
  buttonsPressed: number;
  totalButtons: number;
  cratesOpened: number;
  dronesDefeated: number;
  bossHp: number;
  bossMaxHp: number;
  bossShieldBroken: boolean;
  bossDefeated: boolean;
  foundShopeeCrate: boolean;
  dashReadyPct: number;
  interactPrompt: string | null;
  toastText: string | null;
  contextLost: boolean;
  radarPlayerX: number;
  radarPlayerZ: number;
  radarPlayerYaw: number;
  radarCamYaw: number;
  radarPoints: RadarPoint[];
}

// Reusable scratch math objects (zero GC in render loop)
const _vForward = new THREE.Vector3();
const _vRight = new THREE.Vector3();
const _vMove = new THREE.Vector3();
const _vCamTarget = new THREE.Vector3();
const _vDesiredCam = new THREE.Vector3();
const _vLookAt = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

const WORLD_RADIUS = 96;
const MONAS_COLLIDER_RADIUS = 10.2;
const GRAVITY = 28;

export function CityAdventure3D({
  heroTier,
  soundEnabled,
  top10Entries = [],
  weeklyRookieEntries = [],
  goldenHourActive = false,
  onToggleSound,
  onFinishAdventure,
  onCancelExit,
}: CityAdventure3DProps) {
  const hero = getAdventureHero(heroTier);
  const top10Ref = useRef<OnlineLeaderboardEntry[]>(top10Entries);
  top10Ref.current = top10Entries;
  const rookieRef = useRef<OnlineLeaderboardEntry[]>(weeklyRookieEntries);
  rookieRef.current = weeklyRookieEntries;
  const mountRef = useRef<HTMLDivElement | null>(null);
  const summarySentRef = useRef(false);

  // Input refs shared with the Three.js loop without causing re-renders
  const keysRef = useRef<Record<string, boolean>>({});
  const joystickRef = useRef<{ x: number; y: number; active: boolean; pointerId: number | null }>({
    x: 0,
    y: 0,
    active: false,
    pointerId: null,
  });
  const touchLookRef = useRef<{ pointerId: number | null; lastX: number; lastY: number }>({
    pointerId: null,
    lastX: 0,
    lastY: 0,
  });
  const actionsRef = useRef({
    firing: false,
    jumpQueued: false,
    dashQueued: false,
    interactQueued: false,
    camRotateDelta: 0,
    camSnapBehind: false,
  });
  const autoFollowRef = useRef(true);

  const [joystickKnob, setJoystickKnob] = useState({ x: 0, y: 0 });
  const [hudHidden, setHudHidden] = useState(false);
  const [autoFollow, setAutoFollow] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const [summary, setSummary] = useState<Adventure3DSummary | null>(null);
  const [hud, setHud] = useState<HudSnapshot>({
    timeLeft: GRAND_BONUS_CONSTANTS.ROUND_DURATION_SEC,
    hp: hero.maxHp,
    maxHp: hero.maxHp,
    points: 0,
    coins: 0,
    bombs: 0,
    zaps: 0,
    shakes: 0,
    buttonsPressed: 0,
    totalButtons: GRAND_BONUS_CONSTANTS.TOTAL_CONSOLE_BUTTONS,
    cratesOpened: 0,
    dronesDefeated: 0,
    bossHp: 320,
    bossMaxHp: 320,
    bossShieldBroken: false,
    bossDefeated: false,
    foundShopeeCrate: false,
    dashReadyPct: 100,
    interactPrompt: null,
    toastText: 'Jelajahi Monas, Istana Presiden & Menara Toko Affiliate!',
    contextLost: false,
    radarPlayerX: 0,
    radarPlayerZ: 22,
    radarPlayerYaw: Math.PI,
    radarCamYaw: Math.PI,
    radarPoints: [],
  });

  const finishRoundRef = useRef<(reason: Adventure3DSummary['reason']) => void>(() => {});

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    summarySentRef.current = false;

    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(240, container.clientHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setHud((prev) => ({ ...prev, contextLost: true }));
    };
    const onContextRestored = () => {
      setHud((prev) => ({ ...prev, contextLost: false }));
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso, goldenHourActive);
    const dynamicDisposables: Array<{ dispose: () => void }> = [];
    const eventCoinMult = goldenHourActive ? 2 : 1;

    scene.background = textures.skyBackdrop;
    scene.fog = new THREE.FogExp2(
      goldenHourActive ? 0xfde68a : 0xc7e9ff,
      goldenHourActive ? 0.0046 : 0.0052
    );

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.25, 360);

    // 3-Point Sunny Toy-Tech OR Golden Hour Sunset Lighting Rig
    const hemiLight = new THREE.HemisphereLight(
      goldenHourActive ? 0xfef3c7 : 0xbae6fd,
      goldenHourActive ? 0xd97706 : 0xfde68a,
      goldenHourActive ? 1.1 : 1.0
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(goldenHourActive ? 0xfde68a : 0xfff7ed, goldenHourActive ? 1.85 : 1.6);
    keyLight.position.set(goldenHourActive ? 54 : 46, goldenHourActive ? 42 : 66, goldenHourActive ? 28 : 38);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 10;
    keyLight.shadow.camera.far = 220;
    const d = 88;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(goldenHourActive ? 0xfb923c : 0x38bdf8, goldenHourActive ? 0.9 : 0.7);
    rimLight.position.set(-40, 28, -50);
    scene.add(rimLight);

    // ─── Ground Terrain (Extended past playable ring for natural horizon) ───
    const grassGround = new THREE.Mesh(
      new THREE.CircleGeometry(240, 64),
      new THREE.MeshStandardMaterial({
        map: textures.grass,
        roughness: 0.88,
        metalness: 0,
      })
    );
    grassGround.rotation.x = -Math.PI / 2;
    grassGround.receiveShadow = true;
    scene.add(grassGround);

    // Cross boulevard roads (expanded length 192, slightly lifted to prevent Z-fighting)
    const roadMat = new THREE.MeshStandardMaterial({
      map: textures.road,
      roughness: 0.78,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const roadNS = new THREE.Mesh(new THREE.PlaneGeometry(12, 192), roadMat);
    roadNS.rotation.x = -Math.PI / 2;
    roadNS.position.y = 0.03;
    roadNS.receiveShadow = true;
    scene.add(roadNS);

    const roadEWMesh = new THREE.Mesh(new THREE.PlaneGeometry(12, 192), roadMat);
    roadEWMesh.rotation.x = -Math.PI / 2;
    roadEWMesh.rotation.z = Math.PI / 2;
    roadEWMesh.position.y = 0.035;
    roadEWMesh.receiveShadow = true;
    scene.add(roadEWMesh);

    // Grand Ring Boulevard circling Monas & Affiliate District
    const ringRoadMat = new THREE.MeshStandardMaterial({
      color: 0x3b4861,
      roughness: 0.8,
      metalness: 0.05,
    });
    const ringRoad = new THREE.Mesh(new THREE.RingGeometry(45, 55.5, 64), ringRoadMat);
    ringRoad.rotation.x = -Math.PI / 2;
    ringRoad.position.y = 0.025;
    ringRoad.receiveShadow = true;
    scene.add(ringRoad);

    const ringStripe = new THREE.Mesh(
      new THREE.RingGeometry(50.0, 50.45, 64),
      new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide })
    );
    ringStripe.rotation.x = -Math.PI / 2;
    ringStripe.position.y = 0.04;
    scene.add(ringStripe);

    // Red ceremonial carpet avenue connecting Monas directly to Istana Presiden!
    const ceremonyPath = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 46),
      new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        roughness: 0.85,
        metalness: 0.02,
      })
    );
    ceremonyPath.rotation.x = -Math.PI / 2;
    ceremonyPath.position.set(0, 0.05, -36);
    scene.add(ceremonyPath);

    // Grand Merdeka Square plaza surrounding Monas
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(17.5, 18.4, 0.14, 48),
      new THREE.MeshStandardMaterial({
        map: textures.plaza,
        roughness: 0.65,
        metalness: 0.05,
      })
    );
    plaza.position.y = 0.02;
    plaza.receiveShadow = true;
    scene.add(plaza);

    // ─── ICONIC LANDMARK #1: MONAS (Monumen Nasional) at City Center (0, 0) ───
    const monas = buildMonasMonument();
    monas.group.position.set(0, 0, 0);
    scene.add(monas.group);
    dynamicDisposables.push(monas);

    // ─── ICONIC LANDMARK #2: ISTANA PRESIDEN at North Ceremonial Avenue ───
    const colliders: ColliderBox[] = [];
    const palace = buildPresidentialPalace(maxAniso);
    palace.group.position.set(0, 0, -68);
    scene.add(palace.group);
    dynamicDisposables.push(palace);
    colliders.push({
      minX: -19.6,
      maxX: 19.6,
      minZ: -76.6,
      maxZ: -58.5,
      height: 16,
    });

    // ─── ICONIC LANDMARK #3: Animated Waving Indonesian Merah Putih Flags ───
    const flags: WavingFlagRig[] = [];
    const addFlag = (x: number, z: number, poleH: number, fw: number, fh: number) => {
      const flag = buildIndonesianFlag(poleH, fw, fh, maxAniso);
      flag.group.position.set(x, 0, z);
      scene.add(flag.group);
      flags.push(flag);
      dynamicDisposables.push(flag);
    };
    // Tall main ceremonial flag in front of Istana Presiden
    addFlag(0, -49, 17, 7.2, 4.6);
    // 4 flanking flags lining the Monas–Istana Merdeka Boulevard
    addFlag(-11.5, -22, 11.5, 4.4, 2.8);
    addFlag(11.5, -22, 11.5, 4.4, 2.8);
    addFlag(-11.5, -40, 11.5, 4.4, 2.8);
    addFlag(11.5, -40, 11.5, 4.4, 2.8);

    // ─── Deduplicate Registered Affiliate Shops (Top 10 Monthly + Weekly Rookies) ───
    const registeredShops: Array<{
      entry: OnlineLeaderboardEntry;
      badgeLabel: string;
    }> = [];
    const seenUserIds = new Set<string>();
    top10Ref.current.forEach((entry, idx) => {
      if (entry.userId && !seenUserIds.has(entry.userId)) {
        seenUserIds.add(entry.userId);
        registeredShops.push({
          entry,
          badgeLabel: `JUARA #${idx + 1}${entry.spotlightActive ? ' · SPOTLIGHT' : ''}`,
        });
      }
    });
    rookieRef.current.forEach((entry, idx) => {
      if (entry.userId && !seenUserIds.has(entry.userId)) {
        seenUserIds.add(entry.userId);
        registeredShops.push({
          entry,
          badgeLabel: `PEMULA #${idx + 1}${entry.spotlightActive ? ' · SPOTLIGHT' : ''}`,
        });
      }
    });

    // ─── Modular Toy-Tech Affiliate Store Towers + Colliders ───
    const facades = [
      textures.facadeBlue,
      textures.facadeOrange,
      textures.facadePurple,
      textures.facadeEmerald,
    ];
    const roofColors = [0x0369a1, 0xc2410c, 0x6d28d9, 0x047857];
    const shopRadarPoints: RadarPoint[] = [];

    const addBuilding = (
      x: number,
      z: number,
      w: number,
      h: number,
      dSize: number,
      styleIdx: number,
      options?: {
        withSign?: 'gadget' | 'shopee';
        shopSlotIndex?: number;
        faceAngle?: number;
      }
    ) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(x, 0, z);
      if (options?.faceAngle) bGroup.rotation.y = options.faceAngle;

      const main = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, dSize),
        new THREE.MeshStandardMaterial({
          map: facades[styleIdx % facades.length],
          roughness: 0.55,
          metalness: 0.12,
        })
      );
      main.position.y = h / 2;
      main.castShadow = true;
      main.receiveShadow = true;
      bGroup.add(main);

      // Stepped roof trim & colorful parapet (multi-part silhouette)
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.7, 0.7, dSize + 0.7),
        new THREE.MeshStandardMaterial({
          color: roofColors[styleIdx % roofColors.length],
          roughness: 0.35,
          metalness: 0.35,
        })
      );
      trim.position.y = h + 0.35;
      bGroup.add(trim);

      const rooftopUnit = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.44, 1.45, dSize * 0.44),
        new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          roughness: 0.5,
          metalness: 0.4,
        })
      );
      rooftopUnit.position.set(0, h + 1.25, 0);
      bGroup.add(rooftopUnit);

      // Ground storefront awning
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.6, 0.38, dSize + 0.6),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.4,
          metalness: 0.15,
        })
      );
      awning.position.y = 3.2;
      bGroup.add(awning);

      if (options?.withSign) {
        const slotIdx = options.shopSlotIndex;
        const reg = slotIdx !== undefined ? registeredShops[slotIdx] : undefined;
        let signTex: THREE.CanvasTexture;
        let isSpotlight = false;

        if (reg) {
          isSpotlight = Boolean(reg.entry.spotlightActive);
          const headline = reg.entry.shopName || reg.entry.playerName || 'TOKO JUARA';
          const subline =
            reg.entry.shopProducts?.[0]?.title || reg.entry.adTitle || 'Promo Affiliate Pilihan!';
          const dynTex = createDynamicBillboardTexture(
            headline,
            subline,
            reg.badgeLabel,
            isSpotlight ? '#D97706' : options.withSign === 'shopee' ? '#FB923C' : '#0EA5E9',
            isSpotlight ? '#92400E' : options.withSign === 'shopee' ? '#C2410C' : '#1D4ED8',
            maxAniso,
            isSpotlight
          );
          dynamicDisposables.push(dynTex);
          signTex = dynTex;
          shopRadarPoints.push({ x, z, color: isSpotlight ? '#facc15' : '#38bdf8', kind: 'shop' });
        } else if (slotIdx !== undefined) {
          const slotTex = createDynamicBillboardTexture(
            `SLOT TOKO #${slotIdx + 1}`,
            'Daftar & Tembus Top 10 / Pemula!',
            'GADGETAFFILIATE TOWER',
            options.withSign === 'shopee' ? '#EA580C' : '#0284C7',
            options.withSign === 'shopee' ? '#9A3412' : '#1E3A8A',
            maxAniso,
            false
          );
          dynamicDisposables.push(slotTex);
          signTex = slotTex;
        } else {
          signTex = options.withSign === 'shopee' ? textures.signShopee : textures.signGadget;
        }

        // Gold neon crown trim for spotlight affiliate stores
        if (isSpotlight) {
          const crown = new THREE.Mesh(
            new THREE.BoxGeometry(w + 0.9, 0.4, dSize + 0.9),
            new THREE.MeshBasicMaterial({ color: 0xfde047 })
          );
          crown.position.y = h + 0.9;
          bGroup.add(crown);
        }

        const signMat = new THREE.MeshBasicMaterial({ map: signTex });
        dynamicDisposables.push(signMat);
        const signBoard = new THREE.Mesh(
          new THREE.PlaneGeometry(Math.min(w * 0.92, 9.2), 3.1),
          signMat
        );
        signBoard.position.set(0, Math.min(h - 1.5, 9.2), dSize / 2 + 0.14);
        bGroup.add(signBoard);
        const signBack = signBoard.clone();
        signBack.rotation.y = Math.PI;
        signBack.position.z = -(dSize / 2 + 0.14);
        bGroup.add(signBack);
      }

      scene.add(bGroup);
      colliders.push({
        minX: x - w / 2 - 0.7,
        maxX: x + w / 2 + 0.7,
        minZ: z - dSize / 2 - 0.7,
        maxZ: z + dSize / 2 + 0.7,
        height: h + 1.5,
      });
    };

    // 10 Registered Affiliate Shop Towers lining Grand Avenues & Ring Boulevard
    const affiliateSlots: Array<[number, number, number, number, number, number, 'gadget' | 'shopee']> = [
      [-26, -26, 11.5, 19, 10, 0, 'gadget'],
      [26, -26, 11.5, 22, 10, 1, 'shopee'],
      [-26, 26, 11, 17, 10, 3, 'shopee'],
      [26, 26, 11, 20, 10, 2, 'gadget'],
      [-64, -26, 11, 16, 10, 2, 'shopee'],
      [64, -26, 11, 18, 10, 0, 'gadget'],
      [-64, 26, 11, 15, 10, 1, 'gadget'],
      [64, 26, 11, 17, 10, 3, 'shopee'],
      [-36, -62, 11, 15, 9.5, 0, 'shopee'],
      [36, -62, 11, 16, 9.5, 2, 'gadget'],
    ];
    affiliateSlots.forEach(([x, z, w, h, dSz, st, sign], idx) => {
      addBuilding(x, z, w, h, dSz, st, { withSign: sign, shopSlotIndex: idx });
    });

    // Extra civic skyline towers in southern district for depth
    addBuilding(-32, 66, 10, 14, 9.5, 1);
    addBuilding(32, 66, 10, 16, 9.5, 3);
    addBuilding(-66, -54, 10, 13, 9, 0);
    addBuilding(66, -54, 10, 14, 9, 2);
    addBuilding(-66, 54, 10, 15, 9, 3);
    addBuilding(66, 54, 10, 12, 9, 1);

    // Distant perimeter skyline ring (36 towers fading smoothly into sky fog)
    const distantCount = 36;
    const distTowerGeo = new THREE.BoxGeometry(12, 30, 12);
    const distTowerMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.75,
      metalness: 0.1,
    });
    const distTowers = new THREE.InstancedMesh(distTowerGeo, distTowerMat, distantCount);
    const palette = [0x38bdf8, 0xfdba74, 0xc4b5fd, 0x6ee7b7, 0xfde68a];
    for (let i = 0; i < distantCount; i++) {
      const ang = (i / distantCount) * Math.PI * 2 + 0.08;
      const rad = 118 + (i % 3) * 14;
      const hScale = 0.7 + ((i * 37) % 100) / 100 * 1.25;
      _dummy.position.set(Math.cos(ang) * rad, 15 * hScale, Math.sin(ang) * rad);
      _dummy.rotation.set(0, ang, 0);
      _dummy.scale.set(0.95 + (i % 2) * 0.4, hScale, 0.95 + ((i + 1) % 2) * 0.35);
      _dummy.updateMatrix();
      distTowers.setMatrixAt(i, _dummy.matrix);
      _color.setHex(palette[i % palette.length]);
      distTowers.setColorAt(i, _color);
    }
    distTowers.instanceMatrix.needsUpdate = true;
    if (distTowers.instanceColor) distTowers.instanceColor.needsUpdate = true;
    distTowers.computeBoundingSphere();
    scene.add(distTowers);

    // ─── Instanced Stylized Trees & Natural Perimeter Park Ring ───
    const treePositions: Array<[number, number, number]> = [];
    for (let i = 0; i < 64; i++) {
      const ang = (i / 64) * Math.PI * 2;
      const rad = WORLD_RADIUS + 4 + (i % 3) * 3.5;
      treePositions.push([Math.cos(ang) * rad, Math.sin(ang) * rad, 0.92 + (i % 5) * 0.09]);
    }
    // Inner boulevard park trees around Merdeka Square & Istana garden
    [
      [-15, -16, 0.9], [15, -16, 0.92], [-15, 16, 0.9], [15, 16, 0.88],
      [-18, -32, 0.86], [18, -32, 0.86], [-23, -52, 0.92], [23, -52, 0.92],
      [-18, 36, 0.88], [18, 36, 0.88], [-38, -12, 0.85], [38, -12, 0.85],
      [-38, 12, 0.85], [38, 12, 0.85], [-16, -64, 0.95], [16, -64, 0.95],
    ].forEach(([tx, tz, sc]) => treePositions.push([tx, tz, sc]));

    const trunkGeo = new THREE.CylinderGeometry(0.32, 0.45, 2.2, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9, metalness: 0 });
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
    const crownGeo = new THREE.DodecahedronGeometry(1.7, 1);
    const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0 });
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treePositions.length);
    const leafTints = [0x10b981, 0x22c55e, 0x34d399, 0x4ade80];
    treePositions.forEach(([tx, tz, sc], i) => {
      _dummy.position.set(tx, 1.1 * sc, tz);
      _dummy.rotation.set(0, i * 0.7, 0);
      _dummy.scale.setScalar(sc);
      _dummy.updateMatrix();
      trunks.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(tx, 3.0 * sc, tz);
      _dummy.scale.set(sc * 1.05, sc * 0.92, sc * 1.05);
      _dummy.updateMatrix();
      crowns.setMatrixAt(i, _dummy.matrix);
      _color.setHex(leafTints[i % leafTints.length]);
      crowns.setColorAt(i, _color);
    });
    trunks.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    crowns.computeBoundingSphere();
    scene.add(trunks, crowns);

    // ─── Instanced Boulevard Street Lamps ───
    const lampCoords: Array<[number, number]> = [
      [-7.2, -26], [7.2, -26], [-7.2, -44], [7.2, -44],
      [-7.2, 26], [7.2, 26], [-7.2, 46], [7.2, 46],
      [-26, -7.2], [-26, 7.2], [26, -7.2], [26, 7.2],
      [-42, -7.2], [-42, 7.2], [42, -7.2], [42, 7.2],
      [-64, -7.2], [-64, 7.2], [64, -7.2], [64, 7.2],
      [-36, -36], [36, -36], [-36, 36], [36, 36],
    ];
    const lampPoleGeo = new THREE.CylinderGeometry(0.11, 0.16, 5.4, 8);
    const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.8 });
    const lampBulbGeo = new THREE.SphereGeometry(0.42, 10, 10);
    const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const poles = new THREE.InstancedMesh(lampPoleGeo, lampPoleMat, lampCoords.length);
    const bulbs = new THREE.InstancedMesh(lampBulbGeo, lampBulbMat, lampCoords.length);
    lampCoords.forEach(([lx, lz], i) => {
      _dummy.position.set(lx, 2.7, lz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      poles.setMatrixAt(i, _dummy.matrix);
      _dummy.position.set(lx, 5.6, lz);
      _dummy.updateMatrix();
      bulbs.setMatrixAt(i, _dummy.matrix);
    });
    poles.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    poles.computeBoundingSphere();
    bulbs.computeBoundingSphere();
    scene.add(poles, bulbs);

    // ─── Jump Bounce Pads around Monas Plaza & Ring Boulevard ───
    const bouncePads: BouncePadEntity[] = [];
    const padCoords: Array<[number, number]> = [
      [-14.5, 0], [14.5, 0], [0, -14.5], [0, 14.5],
      [-50, 0], [50, 0], [0, 50], [0, -44],
    ];
    padCoords.forEach(([px, pz]) => {
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.8, 0.28, 18),
        new THREE.MeshPhysicalMaterial({
          color: 0x22d3ee,
          emissive: 0x06b6d4,
          emissiveIntensity: 0.5,
          roughness: 0.2,
          metalness: 0.3,
          clearcoat: 0.9,
        })
      );
      mesh.position.set(px, 0.14, pz);
      scene.add(mesh);
      bouncePads.push({ x: px, z: pz, mesh });
    });

    // ─── 3 Interactive Console City Buttons (Break Mega Drone Shield!) ───
    const buttonConfigs: Array<{ label: string; x: number; z: number; color: number }> = [
      { label: 'Tombol Barat Ring', x: -56, z: 0, color: 0x22d3ee },
      { label: 'Tombol Timur Ring', x: 56, z: 0, color: 0xfacc15 },
      { label: 'Tombol Selatan Merdeka', x: 0, z: 62, color: 0xf43f5e },
    ];
    const consoleButtons: ConsoleButtonEntity[] = buttonConfigs.map((cfg, idx) => {
      const built = buildConsoleButtonMesh(cfg.color);
      built.group.position.set(cfg.x, 0, cfg.z);
      scene.add(built.group);
      return {
        id: idx + 1,
        label: cfg.label,
        x: cfg.x,
        z: cfg.z,
        pressed: false,
        pressAnim: 0,
        ...built,
      };
    });

    // ─── Supply-Drop Loot Crates (Standard, Gold, and Special Shopee 3D Crates!) ───
    const crateConfigs: Array<{ kind: 'standard' | 'gold' | 'shopee'; x: number; z: number; shopIdx?: number }> = [
      { kind: 'shopee', x: -16, z: -29, shopIdx: 0 },
      { kind: 'shopee', x: 16, z: -29, shopIdx: 1 },
      { kind: 'shopee', x: 0, z: 38, shopIdx: 2 },
      { kind: 'gold', x: -40, z: -40 },
      { kind: 'gold', x: 40, z: -40 },
      { kind: 'gold', x: 0, z: -44 },
      { kind: 'standard', x: -17, z: 31 },
      { kind: 'standard', x: 17, z: 31 },
      { kind: 'standard', x: 42, z: 36 },
      { kind: 'standard', x: -42, z: 36 },
    ];
    if (goldenHourActive) {
      crateConfigs.push(
        { kind: 'shopee', x: -34, z: 0, shopIdx: 3 },
        { kind: 'shopee', x: 34, z: 0, shopIdx: 4 }
      );
    }
    const lootCrates: LootCrateEntity[] = crateConfigs.map((cfg, idx) => {
      const built = buildLootCrateMesh(cfg.kind);
      built.group.position.set(cfg.x, 0, cfg.z);
      if (cfg.kind === 'shopee') {
        const reg = cfg.shopIdx !== undefined ? registeredShops[cfg.shopIdx] : undefined;
        const label = reg
          ? reg.entry.shopName || reg.entry.playerName
          : goldenHourActive
            ? 'PETI EMAS SHOPEE'
            : 'PETI SHOPEE 3D';
        const banner = createCrateBannerSprite(label, goldenHourActive || Boolean(reg?.entry.spotlightActive));
        banner.sprite.position.set(0, 2.55, 0);
        built.boxGroup.add(banner.sprite);
        dynamicDisposables.push(banner.texture, banner.material);
      }
      scene.add(built.group);
      return {
        id: idx + 1,
        kind: cfg.kind,
        x: cfg.x,
        z: cfg.z,
        opened: false,
        ...built,
      };
    });

    // ─── Floating Collectible Coins along Boulevards & Ring Road ───
    const coinGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.14, 14);
    coinGeo.rotateZ(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.3,
      roughness: 0.22,
      metalness: 0.85,
    });
    const coinsList: CoinEntity[] = [];
    const addCoinLine = (x1: number, z1: number, x2: number, z2: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 0.5 : i / (count - 1);
        const cx = x1 + (x2 - x1) * t;
        const cz = z1 + (z2 - z1) * t;
        const mesh = new THREE.Mesh(coinGeo, coinMat);
        mesh.position.set(cx, 1.35, cz);
        scene.add(mesh);
        coinsList.push({ x: cx, y: 1.35, z: cz, collected: false, mesh, phase: i * 0.6 });
      }
    };
    addCoinLine(0, -18, 0, -42, 5);
    addCoinLine(-18, 0, -44, 0, 5);
    addCoinLine(18, 0, 44, 0, 5);
    addCoinLine(0, 27, 0, 54, 5);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const cx = Math.cos(ang) * 50;
      const cz = Math.sin(ang) * 50;
      const mesh = new THREE.Mesh(coinGeo, coinMat);
      mesh.position.set(cx, 1.35, cz);
      scene.add(mesh);
      coinsList.push({ x: cx, y: 1.35, z: cz, collected: false, mesh, phase: i * 0.5 });
    }

    // ─── Patrol Drones + Mega Drone Boss hovering above Monas–Istana Avenue ───
    const drones: DroneEntity[] = [];
    const patrolSpots: Array<[number, number, number]> = [
      [-36, 0, 7.0],
      [36, 0, 7.0],
      [0, 42, 7.0],
      [-48, -28, 6.5],
      [48, -28, 6.5],
      [0, -24, 6.8],
    ];
    patrolSpots.forEach(([hx, hz, rad], i) => {
      const built = buildDroneMesh(false);
      built.group.position.set(hx, 3.8, hz);
      scene.add(built.group);
      drones.push({
        id: i + 1,
        isBoss: false,
        x: hx,
        y: 3.8,
        z: hz,
        homeX: hx,
        homeZ: hz,
        orbitAngle: i * 1.1,
        orbitRadius: rad,
        hp: 70,
        maxHp: 70,
        alive: true,
        fireCooldown: 1.7 + i * 0.35,
        hitFlash: 0,
        ...built,
      });
    });
    const bossBuilt = buildDroneMesh(true);
    bossBuilt.group.position.set(0, 8.8, -34);
    scene.add(bossBuilt.group);
    const bossDrone: DroneEntity = {
      id: 99,
      isBoss: true,
      x: 0,
      y: 8.8,
      z: -34,
      homeX: 0,
      homeZ: -34,
      orbitAngle: 0,
      orbitRadius: 9.5,
      hp: 320,
      maxHp: 320,
      alive: true,
      fireCooldown: 1.9,
      hitFlash: 0,
      ...bossBuilt,
    };
    drones.push(bossDrone);

    // ─── Build Playable GadgetFliate 3D Hero Rig ───
    // Spawn south of Monas facing north for dramatic Monas → Flag → Istana → Boss vista!
    const heroRig: HeroRigRefs = buildGadgetHeroRig(hero);
    heroRig.root.position.set(0, 0, 22);
    scene.add(heroRig.root);

    // Soft radial contact shadow under hero
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 2.1),
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.58,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.08;
    scene.add(shadowPlane);

    // Pre-warm shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ─── Mutable Game State ───
    const player = {
      x: 0,
      y: 0,
      z: 22,
      vx: 0,
      vy: 0,
      vz: 0,
      facingYaw: Math.PI, // Facing north (-Z) toward Monas, Merah Putih & Istana!
      onGround: true,
      hp: hero.maxHp,
      maxHp: hero.maxHp,
      hurtCooldown: 0,
      dashCooldown: 0,
      dashActiveTimer: 0,
      fireTimer: 0,
      muzzleTimer: 0,
      walkPhase: 0,
      squashY: 1,
    };

    const camState = {
      yaw: Math.PI, // Behind player facing -Z
      pitch: 0.24,
      shake: 0,
      manualPauseTimer: 0,
      reverseHoldTimer: 0,
      currentPos: new THREE.Vector3(0, 6.8, 32.5),
      currentLook: new THREE.Vector3(0, 2.6, 14),
    };

    const stats = {
      timeLeft: GRAND_BONUS_CONSTANTS.ROUND_DURATION_SEC,
      points: 0,
      coins: 0,
      bombs: 0,
      zaps: 0,
      shakes: 0,
      buttonsPressed: 0,
      cratesOpened: 0,
      dronesDefeated: 0,
      bossDefeated: false,
      foundShopeeCrate: false,
      toastText: goldenHourActive
        ? 'JAM EMAS 2x! Jelajahi Monas, Istana & Menara Toko!'
        : ('Jelajahi Monas, Istana Presiden & Menara Toko Affiliate!' as string | null),
      toastTimer: 4.5,
      ended: false,
    };

    const projectiles: ProjectileEntity[] = [];
    const particles: ParticleEntity[] = [];
    const playerBoltGeo = new THREE.SphereGeometry(0.24, 8, 8);
    const enemyBoltGeo = new THREE.SphereGeometry(0.32, 8, 8);
    const playerBoltMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const enemyBoltMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const sparkGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);

    const setToast = (text: string, sec = 2.8) => {
      stats.toastText = text;
      stats.toastTimer = sec;
    };

    const spawnBurst = (x: number, y: number, z: number, colorHex: number, count = 12, speed = 7) => {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex });
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(sparkGeo, mat);
        mesh.position.set(x, y, z);
        scene.add(mesh);
        const ang = Math.random() * Math.PI * 2;
        const elev = (Math.random() - 0.15) * speed;
        particles.push({
          pos: new THREE.Vector3(x, y, z),
          vel: new THREE.Vector3(
            Math.cos(ang) * speed * (0.5 + Math.random() * 0.7),
            Math.abs(elev) + 2.5,
            Math.sin(ang) * speed * (0.5 + Math.random() * 0.7)
          ),
          life: 0.55 + Math.random() * 0.35,
          maxLife: 0.9,
          mesh,
        });
      }
    };

    const finishRound = (reason: Adventure3DSummary['reason']) => {
      if (stats.ended || summarySentRef.current) return;
      stats.ended = true;
      summarySentRef.current = true;
      const result: Adventure3DSummary = {
        heroTier: hero.tier,
        pointsEarned: Math.floor(stats.points),
        coinsEarned: Math.floor(stats.coins),
        bombsEarned: stats.bombs,
        zapsEarned: stats.zaps,
        shakesEarned: stats.shakes,
        buttonsPressed: stats.buttonsPressed,
        totalButtons: consoleButtons.length,
        cratesOpened: stats.cratesOpened,
        dronesDefeated: stats.dronesDefeated,
        bossDefeated: stats.bossDefeated,
        foundShopeeCrate: stats.foundShopeeCrate,
        isGoldenHour: goldenHourActive,
        reason,
      };
      setSummary(result);
    };
    finishRoundRef.current = finishRound;

    const triggerInteract = () => {
      // Check nearest unpressed button
      for (const btn of consoleButtons) {
        if (!btn.pressed && Math.hypot(player.x - btn.x, player.z - btn.z) < 6.2) {
          btn.pressed = true;
          stats.buttonsPressed += 1;
          stats.points += 350;
          stats.coins += Math.round(12 * hero.coinMultiplier * eventCoinMult);
          soundEngine.playConsoleButton();
          spawnBurst(btn.x, 1.3, btn.z, 0xfef08a, 18, 9);
          camState.shake = Math.max(camState.shake, 0.35);

          if (stats.buttonsPressed >= consoleButtons.length) {
            setToast('PERISAI MEGA DRONE HANCUR! Tembak Boss sekarang!', 4.0);
            spawnBurst(bossDrone.x, bossDrone.y, bossDrone.z, 0x38bdf8, 28, 13);
            if (bossDrone.shieldMesh) bossDrone.shieldMesh.visible = false;
          } else {
            setToast(`${btn.label} AKTIF! (${stats.buttonsPressed}/3) +350 Poin!`, 3.0);
          }
          return;
        }
      }

      // Check nearest unopened loot crate
      for (const cr of lootCrates) {
        if (!cr.opened && Math.hypot(player.x - cr.x, player.z - cr.z) < 6.0) {
          cr.opened = true;
          stats.cratesOpened += 1;
          cr.boxGroup.visible = false;
          cr.beacon.visible = false;
          soundEngine.playCrateOpen();
          const burstColor = cr.kind === 'shopee' ? 0xf97316 : cr.kind === 'gold' ? 0xfacc15 : 0x38bdf8;
          spawnBurst(cr.x, 1.1, cr.z, burstColor, 18, 8.5);
          if (cr.kind === 'shopee') {
            stats.foundShopeeCrate = true;
            stats.points += Math.round(500 * (goldenHourActive ? 1.5 : 1));
            stats.coins += Math.round(20 * hero.coinMultiplier * eventCoinMult);
            stats.bombs += 1;
            setToast(
              goldenHourActive
                ? 'PETI EMAS SHOPEE! Koin 2x, +750 Poin & +1 Bom!'
                : 'PETI SHOPEE 3D DITEMUKAN! +500 Poin, +1 Bom & Promo!',
              3.8
            );
          } else if (cr.kind === 'gold') {
            stats.points += 320;
            stats.coins += Math.round(16 * hero.coinMultiplier * eventCoinMult);
            stats.zaps += 1;
            setToast('Peti Emas! +320 Poin & +1 Gabung Kilat!', 3.0);
          } else {
            stats.points += 160;
            stats.coins += Math.round(8 * hero.coinMultiplier * eventCoinMult);
            if (Math.random() < 0.5) {
              stats.shakes += 1;
              setToast('Peti Loot! +160 Poin & +1 Guncang!', 2.6);
            } else {
              stats.bombs += 1;
              setToast('Peti Loot! +160 Poin & +1 Bom!', 2.6);
            }
          }
          return;
        }
      }
    };

    const fireBlaster = () => {
      if (player.fireTimer > 0) return;
      player.fireTimer = hero.fireCooldownSec;
      player.muzzleTimer = 0.08;
      soundEngine.playLaser();
      camState.shake = Math.max(camState.shake, 0.06);

      // Soft auto-aim toward closest visible drone inside forward cone (console feel!)
      _vDir.set(Math.sin(player.facingYaw), 0, Math.cos(player.facingYaw)).normalize();
      let bestDrone: DroneEntity | null = null;
      let bestDist = 38;
      for (const dr of drones) {
        if (!dr.alive) continue;
        const dx = dr.x - player.x;
        const dy = dr.y - (player.y + 1.4);
        const dz = dr.z - player.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist < bestDist) {
          const flatLen = Math.max(0.01, Math.hypot(dx, dz));
          const dot = (dx / flatLen) * _vDir.x + (dz / flatLen) * _vDir.z;
          if (dot > 0.35 || dist < 10) {
            bestDist = dist;
            bestDrone = dr;
          }
        }
      }

      const startPos = new THREE.Vector3(player.x, player.y + 1.35, player.z).addScaledVector(_vDir, 0.9);
      const vel = new THREE.Vector3();
      if (bestDrone) {
        vel.set(bestDrone.x - startPos.x, bestDrone.y - startPos.y, bestDrone.z - startPos.z).normalize().multiplyScalar(42);
      } else {
        vel.copy(_vDir).multiplyScalar(42);
      }

      const mesh = new THREE.Mesh(playerBoltGeo, playerBoltMat);
      mesh.position.copy(startPos);
      scene.add(mesh);
      projectiles.push({
        fromPlayer: true,
        pos: startPos,
        vel,
        life: 1.1,
        damage: hero.blasterDamage,
        mesh,
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (e.code === 'Space') actionsRef.current.jumpQueued = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') actionsRef.current.dashQueued = true;
      if (e.code === 'KeyE') actionsRef.current.interactQueued = true;
      if (e.code === 'KeyF') actionsRef.current.firing = true;
      if (e.code === 'KeyR') actionsRef.current.camSnapBehind = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
      if (e.code === 'KeyF') actionsRef.current.firing = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const onResize = () => {
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // ─── Main Simulation & Render Loop ───
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let hudSyncTimer = 0;
    let disposed = false;

    let firstFrameDone = false;
    const markReadyIfFirst = () => {
      if (!firstFrameDone) {
        firstFrameDone = true;
        setSceneReady(true);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      if (!stats.ended) {
        stats.timeLeft = Math.max(0, stats.timeLeft - dt);
        if (stats.timeLeft <= 0) {
          finishRound('timeout');
        }

        if (stats.toastTimer > 0) {
          stats.toastTimer -= dt;
          if (stats.toastTimer <= 0) stats.toastText = null;
        }

        // Camera relative movement vector
        const keys = keysRef.current;
        let moveX = joystickRef.current.x;
        let moveY = joystickRef.current.y;
        if (keys.KeyA || keys.ArrowLeft) moveX -= 1;
        if (keys.KeyD || keys.ArrowRight) moveX += 1;
        if (keys.KeyW || keys.ArrowUp) moveY -= 1;
        if (keys.KeyS || keys.ArrowDown) moveY += 1;
        const mag = Math.hypot(moveX, moveY);
        if (mag > 1) {
          moveX /= mag;
          moveY /= mag;
        }

        // Camera basis on XZ plane
        _vForward.set(Math.sin(camState.yaw), 0, Math.cos(camState.yaw));
        _vRight.set(-Math.cos(camState.yaw), 0, Math.sin(camState.yaw));
        _vMove.set(0, 0, 0).addScaledVector(_vForward, -moveY).addScaledVector(_vRight, moveX);

        player.dashCooldown = Math.max(0, player.dashCooldown - dt);
        player.dashActiveTimer = Math.max(0, player.dashActiveTimer - dt);
        player.hurtCooldown = Math.max(0, player.hurtCooldown - dt);
        player.fireTimer = Math.max(0, player.fireTimer - dt);
        player.muzzleTimer = Math.max(0, player.muzzleTimer - dt);

        if (actionsRef.current.dashQueued && player.dashCooldown <= 0) {
          actionsRef.current.dashQueued = false;
          player.dashCooldown = 1.9;
          player.dashActiveTimer = 0.24;
          soundEngine.playDash();
          const dashDirX = _vMove.lengthSq() > 0.01 ? _vMove.x : Math.sin(player.facingYaw);
          const dashDirZ = _vMove.lengthSq() > 0.01 ? _vMove.z : Math.cos(player.facingYaw);
          player.vx = dashDirX * hero.dashSpeed;
          player.vz = dashDirZ * hero.dashSpeed;
          spawnBurst(player.x, player.y + 0.8, player.z, 0xfde047, 10, 6);
        } else {
          actionsRef.current.dashQueued = false;
        }

        const speedTarget = player.dashActiveTimer > 0 ? hero.dashSpeed : hero.speed;
        if (player.dashActiveTimer <= 0) {
          player.vx = THREE.MathUtils.damp(player.vx, _vMove.x * speedTarget, 12, dt);
          player.vz = THREE.MathUtils.damp(player.vz, _vMove.z * speedTarget, 12, dt);
        }

        if (_vMove.lengthSq() > 0.04) {
          const targetYaw = Math.atan2(_vMove.x, _vMove.z);
          let diff = targetYaw - player.facingYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          player.facingYaw += diff * Math.min(1, dt * 13);
        }

        if (actionsRef.current.jumpQueued && player.onGround) {
          player.vy = hero.jumpForce;
          player.onGround = false;
          player.squashY = 1.24;
          soundEngine.playJump();
        }
        actionsRef.current.jumpQueued = false;

        if (actionsRef.current.interactQueued) {
          actionsRef.current.interactQueued = false;
          triggerInteract();
        }

        if (actionsRef.current.firing) {
          fireBlaster();
        }

        // Integrate physics + collide against city buildings
        player.vy -= GRAVITY * dt;
        const nextX = player.x + player.vx * dt;
        const nextZ = player.z + player.vz * dt;
        let resolvedX = nextX;
        let resolvedZ = nextZ;

        // Animate Monas golden flame shimmer & waving Indonesian Merah Putih flags
        monas.flameMesh.rotation.y = elapsed * 0.45;
        for (let fi = 0; fi < flags.length; fi++) {
          const fl = flags[fi];
          const posAttr = fl.flagMesh.geometry.attributes.position as THREE.BufferAttribute;
          const arr = posAttr.array as Float32Array;
          const base = fl.basePositions;
          for (let vi = 0; vi < arr.length; vi += 3) {
            const bx = base[vi];
            const by = base[vi + 1];
            const factor = Math.max(0, bx / fl.flagWidth);
            const wave =
              Math.sin(bx * 1.15 - elapsed * 5.4 + fi * 0.9) * 0.48 * factor +
              Math.cos(by * 0.85 - elapsed * 3.2 + fi) * 0.12 * factor;
            arr[vi + 2] = wave;
          }
          posAttr.needsUpdate = true;
        }

        // Manual keyboard / HUD camera rotation (Q = left, C = right, R = snap behind)
        camState.manualPauseTimer = Math.max(0, camState.manualPauseTimer - dt);
        if (keys.KeyQ) {
          camState.yaw += dt * 2.1;
          camState.manualPauseTimer = 1.7;
        }
        if (keys.KeyC) {
          camState.yaw -= dt * 2.1;
          camState.manualPauseTimer = 1.7;
        }
        if (actionsRef.current.camRotateDelta !== 0) {
          camState.yaw += actionsRef.current.camRotateDelta;
          actionsRef.current.camRotateDelta = 0;
          camState.manualPauseTimer = 1.7;
        }
        if (actionsRef.current.camSnapBehind) {
          actionsRef.current.camSnapBehind = false;
          camState.manualPauseTimer = 0;
          camState.yaw = player.facingYaw;
        }

        // Smart Auto-Follow Camera:
        // Only bank gently during forward diagonal turns (moveY < -0.15) to avoid
        // any feedback-loop spinning when walking backward (S / joystick down) or strafing.
        camState.reverseHoldTimer = 0;
        if (
          autoFollowRef.current &&
          camState.manualPauseTimer <= 0 &&
          moveY < -0.15 &&
          Math.abs(moveX) > 0.2
        ) {
          let yawDiff = player.facingYaw - camState.yaw;
          while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
          while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
          // Smooth capped turn rate only while jogging forward
          const turnAmount = Math.sin(yawDiff) * Math.min(1, dt * 1.85);
          camState.yaw += turnAmount;
        }

        for (const col of colliders) {
          if (player.y < col.height) {
            const insideX = resolvedX > col.minX && resolvedX < col.maxX;
            const insideZ = resolvedZ > col.minZ && resolvedZ < col.maxZ;
            if (insideX && insideZ) {
              const overlapLeft = Math.abs(resolvedX - col.minX);
              const overlapRight = Math.abs(col.maxX - resolvedX);
              const overlapFront = Math.abs(resolvedZ - col.minZ);
              const overlapBack = Math.abs(col.maxZ - resolvedZ);
              const minO = Math.min(overlapLeft, overlapRight, overlapFront, overlapBack);
              if (minO === overlapLeft) resolvedX = col.minX;
              else if (minO === overlapRight) resolvedX = col.maxX;
              else if (minO === overlapFront) resolvedZ = col.minZ;
              else resolvedZ = col.maxZ;
            }
          }
        }

        // Smooth circular collision around Monas monument & reflecting pool
        const monasDist = Math.hypot(resolvedX, resolvedZ);
        if (monasDist < MONAS_COLLIDER_RADIUS && player.y < 14) {
          const pushScale = monasDist > 0.001 ? MONAS_COLLIDER_RADIUS / monasDist : 1;
          resolvedX = monasDist > 0.001 ? resolvedX * pushScale : 0;
          resolvedZ = monasDist > 0.001 ? resolvedZ * pushScale : MONAS_COLLIDER_RADIUS;
        }

        const radialDist = Math.hypot(resolvedX, resolvedZ);
        if (radialDist > WORLD_RADIUS - 1.2) {
          const clampScale = (WORLD_RADIUS - 1.2) / radialDist;
          resolvedX *= clampScale;
          resolvedZ *= clampScale;
        }
        player.x = resolvedX;
        player.z = resolvedZ;
        player.y += player.vy * dt;

        if (player.y <= 0) {
          if (!player.onGround && player.vy < -5) {
            player.squashY = 0.78;
          }
          player.y = 0;
          player.vy = 0;
          player.onGround = true;
        }

        // Check bounce pads
        for (const pad of bouncePads) {
          pad.mesh.scale.y = 1 + Math.sin(elapsed * 5) * 0.08;
          if (player.onGround && Math.hypot(player.x - pad.x, player.z - pad.z) < 1.65) {
            player.vy = 18.5;
            player.onGround = false;
            player.squashY = 1.32;
            soundEngine.playBouncePad();
            spawnBurst(pad.x, 0.5, pad.z, 0x22d3ee, 10, 5);
          }
        }

        // Coins magnetic pickup
        for (const c of coinsList) {
          if (c.collected) continue;
          c.mesh.rotation.y += dt * 3.2;
          c.mesh.position.y = c.y + Math.sin(elapsed * 3.6 + c.phase) * 0.25;
          const dist = Math.hypot(player.x - c.x, player.z - c.z);
          if (dist < 2.1 && Math.abs(player.y - 0.5) < 2.8) {
            c.collected = true;
            c.mesh.visible = false;
            stats.coins += Math.max(1, Math.round(2 * hero.coinMultiplier * eventCoinMult));
            stats.points += 40 * eventCoinMult;
            soundEngine.playCoinPickup();
            spawnBurst(c.x, 1.3, c.z, 0xfacc15, 5, 4);
          }
        }

        // Animate Console Buttons & Crates
        let prompt: string | null = null;
        for (const btn of consoleButtons) {
          btn.ringMesh.rotation.z += dt * 1.4;
          if (btn.pressed) {
            btn.pressAnim = Math.min(1, btn.pressAnim + dt * 6);
            btn.capMesh.position.y = THREE.MathUtils.lerp(0.66, 0.34, btn.pressAnim);
            btn.beaconMesh.visible = false;
            btn.ringMesh.visible = false;
          } else {
            btn.capMesh.position.y = 0.66 + Math.sin(elapsed * 4 + btn.id) * 0.05;
            if (Math.hypot(player.x - btn.x, player.z - btn.z) < 6.2) {
              prompt = `TEKAN ${btn.label} (2x Klik/E)`;
            }
          }
        }
        for (const cr of lootCrates) {
          if (cr.opened) continue;
          cr.boxGroup.rotation.y += dt * 0.9;
          cr.boxGroup.position.y = Math.sin(elapsed * 3 + cr.id) * 0.14;
          if (!prompt && Math.hypot(player.x - cr.x, player.z - cr.z) < 6.0) {
            prompt =
              cr.kind === 'shopee'
                ? 'BUKA PETI SHOPEE! (2x Klik/E)'
                : cr.kind === 'gold'
                  ? 'BUKA PETI EMAS! (2x Klik/E)'
                  : 'BUKA PETI LOOT (2x Klik/E)';
          }
        }

        // Animate & Update Drones
        const shieldBroken = stats.buttonsPressed >= consoleButtons.length;
        for (const dr of drones) {
          if (!dr.alive) continue;
          dr.rotors.forEach((r) => {
            r.rotation.y += dt * 22;
          });
          dr.orbitAngle += dt * (dr.isBoss ? 0.55 : 0.9);
          dr.x = dr.homeX + Math.cos(dr.orbitAngle) * dr.orbitRadius;
          dr.z = dr.homeZ + Math.sin(dr.orbitAngle) * dr.orbitRadius;
          dr.y = (dr.isBoss ? 8.8 : 3.8) + Math.sin(elapsed * 2.4 + dr.id) * 0.65;
          dr.group.position.set(dr.x, dr.y, dr.z);
          dr.group.lookAt(player.x, player.y + 1.2, player.z);
          if (dr.shieldMesh) {
            dr.shieldMesh.visible = !shieldBroken;
            dr.shieldMesh.rotation.y += dt * 0.8;
            dr.shieldMesh.rotation.x += dt * 0.4;
          }
          if (dr.hitFlash > 0) {
            dr.hitFlash -= dt;
            dr.coreMesh.scale.setScalar(1.3);
          } else {
            dr.coreMesh.scale.setScalar(1);
          }

          // Shoot back gently if player is within range
          const pDist = Math.hypot(player.x - dr.x, player.z - dr.z);
          dr.fireCooldown -= dt;
          if (pDist < (dr.isBoss ? 34 : 24) && dr.fireCooldown <= 0) {
            dr.fireCooldown = dr.isBoss ? 1.65 : 2.35;
            const start = new THREE.Vector3(dr.x, dr.y - 0.2, dr.z);
            const target = new THREE.Vector3(player.x, player.y + 1.1, player.z);
            const vel = target.sub(start).normalize().multiplyScalar(dr.isBoss ? 16 : 13);
            const mesh = new THREE.Mesh(enemyBoltGeo, enemyBoltMat);
            mesh.position.copy(start);
            scene.add(mesh);
            projectiles.push({
              fromPlayer: false,
              pos: start,
              vel,
              life: 2.5,
              damage: dr.isBoss ? 12 : 8,
              mesh,
            });
          }
        }

        // Update projectiles
        for (let i = projectiles.length - 1; i >= 0; i--) {
          const p = projectiles[i];
          p.life -= dt;
          p.pos.addScaledVector(p.vel, dt);
          p.mesh.position.copy(p.pos);

          let remove = p.life <= 0 || p.pos.y < 0;
          if (!remove && p.fromPlayer) {
            for (const dr of drones) {
              if (!dr.alive) continue;
              const hitRad = dr.isBoss ? 2.8 : 1.5;
              if (
                Math.hypot(p.pos.x - dr.x, p.pos.y - dr.y, p.pos.z - dr.z) < hitRad
              ) {
                const dmg = dr.isBoss && !shieldBroken ? Math.max(4, Math.round(p.damage * 0.25)) : p.damage;
                dr.hp -= dmg;
                dr.hitFlash = 0.08;
                soundEngine.playDroneHit();
                spawnBurst(p.pos.x, p.pos.y, p.pos.z, dr.isBoss && !shieldBroken ? 0x38bdf8 : 0xfef08a, 5, 5);
                remove = true;

                if (dr.hp <= 0) {
                  dr.alive = false;
                  dr.group.visible = false;
                  stats.dronesDefeated += 1;
                  soundEngine.playDroneBoom();
                  camState.shake = Math.max(camState.shake, dr.isBoss ? 0.55 : 0.22);
                  spawnBurst(dr.x, dr.y, dr.z, dr.isBoss ? 0xf97316 : 0xa855f7, dr.isBoss ? 34 : 18, dr.isBoss ? 13 : 8);

                  if (dr.isBoss) {
                    stats.bossDefeated = true;
                    stats.points += 1200;
                    stats.coins += Math.round(40 * hero.coinMultiplier * eventCoinMult);
                    stats.bombs += 2;
                    stats.zaps += 1;
                    stats.foundShopeeCrate = true;
                    soundEngine.playBossVictory();
                    setToast('MEGA DRONE KALAH! +1.200 Poin & Hujan Rampasan!', 4);
                    window.setTimeout(() => {
                      if (!disposed) finishRound('victory');
                    }, 900);
                  } else {
                    stats.points += 200;
                    stats.coins += Math.round(8 * hero.coinMultiplier * eventCoinMult);
                    setToast('Drone Hancur! +200 Poin!', 1.8);
                  }
                }
                break;
              }
            }
          } else if (!remove && !p.fromPlayer) {
            if (
              player.hurtCooldown <= 0 &&
              Math.hypot(p.pos.x - player.x, p.pos.y - (player.y + 1.0), p.pos.z - player.z) < 1.15
            ) {
              remove = true;
              player.hurtCooldown = 0.55;
              player.hp = Math.max(0, player.hp - p.damage);
              soundEngine.playPlayerHurt();
              camState.shake = Math.max(camState.shake, 0.26);
              spawnBurst(player.x, player.y + 1.1, player.z, 0xf43f5e, 10, 6);
              if (player.hp <= 0) {
                finishRound('ko');
              }
            }
          }

          if (remove) {
            scene.remove(p.mesh);
            projectiles.splice(i, 1);
          }
        }

        // Sync Hero 3D Procedural Animations
        const flatSpeed = Math.hypot(player.vx, player.vz);
        player.walkPhase += dt * flatSpeed * 1.45;
        const moveRatio = Math.min(1, flatSpeed / hero.speed);
        heroRig.root.position.set(player.x, player.y, player.z);
        heroRig.root.rotation.y = player.facingYaw;

        player.squashY = THREE.MathUtils.damp(player.squashY, 1, 14, dt);
        const invSq = 1 / Math.sqrt(Math.max(0.5, player.squashY));
        heroRig.bodyPivot.scale.set(invSq, player.squashY, invSq);

        heroRig.leftLeg.rotation.x = Math.sin(player.walkPhase) * 0.72 * moveRatio;
        heroRig.rightLeg.rotation.x = -Math.sin(player.walkPhase) * 0.72 * moveRatio;
        heroRig.leftArm.rotation.x = -Math.sin(player.walkPhase) * 0.58 * moveRatio;
        heroRig.rightArm.rotation.x = Math.sin(player.walkPhase) * 0.14 * moveRatio;
        heroRig.headGroup.position.y = 1.72 + Math.abs(Math.sin(player.walkPhase * 2)) * 0.055 * moveRatio;
        heroRig.headGroup.rotation.z = Math.sin(player.walkPhase) * 0.05 * moveRatio;
        if (heroRig.fanSpinMesh) heroRig.fanSpinMesh.rotation.y += dt * 12;

        const flameScale = player.dashActiveTimer > 0 ? 1.85 : !player.onGround ? 1.15 : 0.35 + moveRatio * 0.45;
        heroRig.jetFlameLeft.scale.set(0.85, flameScale * (0.9 + Math.sin(elapsed * 45) * 0.15), 0.85);
        heroRig.jetFlameRight.scale.set(0.85, flameScale * (0.9 + Math.cos(elapsed * 45) * 0.15), 0.85);
        heroRig.muzzleFlash.visible = player.muzzleTimer > 0;
        heroRig.shieldRing.rotation.z += dt * 1.2;

        shadowPlane.position.set(player.x, 0.08, player.z);
        const shScale = THREE.MathUtils.clamp(1 - player.y * 0.055, 0.35, 1.0);
        shadowPlane.scale.setScalar(shScale);

        // Update particles
        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.life -= dt;
          pt.vel.y -= 18 * dt;
          pt.pos.addScaledVector(pt.vel, dt);
          pt.mesh.position.copy(pt.pos);
          pt.mesh.rotation.x += dt * 6;
          pt.mesh.rotation.y += dt * 5;
          pt.mesh.scale.setScalar(Math.max(0.01, pt.life / pt.maxLife));
          if (pt.life <= 0) {
            scene.remove(pt.mesh);
            particles.splice(i, 1);
          }
        }

        // Update smooth PUBG-style 3rd-person Chase Camera (wider view for grand Monas skyline)
        const camDist = player.dashActiveTimer > 0 ? 11.6 : 9.8;
        const camHeight = Math.max(1.8, 4.4 + Math.sin(camState.pitch) * 5.0);
        _vCamTarget.set(player.x, player.y + 2.0, player.z);
        _vDesiredCam.set(
          player.x - Math.sin(camState.yaw) * camDist,
          Math.max(1.8, player.y + camHeight),
          player.z - Math.cos(camState.yaw) * camDist
        );

        camState.currentPos.x = THREE.MathUtils.damp(camState.currentPos.x, _vDesiredCam.x, 9, dt);
        camState.currentPos.y = THREE.MathUtils.damp(camState.currentPos.y, _vDesiredCam.y, 8, dt);
        camState.currentPos.z = THREE.MathUtils.damp(camState.currentPos.z, _vDesiredCam.z, 9, dt);

        _vLookAt.set(
          player.x + Math.sin(camState.yaw) * 5.2,
          player.y + 2.2,
          player.z + Math.cos(camState.yaw) * 5.2
        );
        camState.currentLook.x = THREE.MathUtils.damp(camState.currentLook.x, _vLookAt.x, 12, dt);
        camState.currentLook.y = THREE.MathUtils.damp(camState.currentLook.y, _vLookAt.y, 12, dt);
        camState.currentLook.z = THREE.MathUtils.damp(camState.currentLook.z, _vLookAt.z, 12, dt);

        camState.shake = Math.max(0, camState.shake - dt * 2.2);
        camera.position.copy(camState.currentPos);
        if (camState.shake > 0) {
          camera.position.x += (Math.random() - 0.5) * camState.shake;
          camera.position.y += (Math.random() - 0.5) * camState.shake;
        }
        camera.lookAt(camState.currentLook);

        const targetFov = player.dashActiveTimer > 0 ? 72 : 60;
        if (Math.abs(camera.fov - targetFov) > 0.1) {
          camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 10, dt);
          camera.updateProjectionMatrix();
        }

        // Throttled HUD sync (10Hz so React never causes frame stutters)
        hudSyncTimer += dt;
        if (hudSyncTimer >= 0.1) {
          hudSyncTimer = 0;
          const radarPoints: RadarPoint[] = [...shopRadarPoints];
          for (const btn of consoleButtons) {
            if (!btn.pressed) {
              radarPoints.push({
                x: btn.x,
                z: btn.z,
                color: btn.id === 1 ? '#22d3ee' : btn.id === 2 ? '#facc15' : '#fb7185',
                kind: 'button',
              });
            }
          }
          for (const cr of lootCrates) {
            if (!cr.opened && cr.kind === 'shopee') {
              radarPoints.push({ x: cr.x, z: cr.z, color: '#f97316', kind: 'crate' });
            }
          }
          if (bossDrone.alive) {
            radarPoints.push({ x: bossDrone.x, z: bossDrone.z, color: '#f43f5e', kind: 'boss' });
          }

          setHud({
            timeLeft: Math.ceil(stats.timeLeft),
            hp: Math.ceil(player.hp),
            maxHp: player.maxHp,
            points: Math.floor(stats.points),
            coins: Math.floor(stats.coins),
            bombs: stats.bombs,
            zaps: stats.zaps,
            shakes: stats.shakes,
            buttonsPressed: stats.buttonsPressed,
            totalButtons: consoleButtons.length,
            cratesOpened: stats.cratesOpened,
            dronesDefeated: stats.dronesDefeated,
            bossHp: Math.max(0, Math.ceil(bossDrone.hp)),
            bossMaxHp: bossDrone.maxHp,
            bossShieldBroken: shieldBroken,
            bossDefeated: stats.bossDefeated,
            foundShopeeCrate: stats.foundShopeeCrate,
            dashReadyPct: Math.round((1 - Math.min(1, player.dashCooldown / 1.9)) * 100),
            interactPrompt: prompt,
            toastText: stats.toastText,
            contextLost: false,
            radarPlayerX: player.x,
            radarPlayerZ: player.z,
            radarPlayerYaw: player.facingYaw,
            radarCamYaw: camState.yaw,
            radarPoints,
          });
        }
      }

      renderer.render(scene, camera);
      markReadyIfFirst();

      if (isSoftwareGl) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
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
            frameId = window.setTimeout(tick, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    // Desktop & Mobile canvas pointer controls:
    // - Quick double-click (desktop) / double-tap (mobile): open nearby crate / press button!
    // - Desktop left-click: fire blaster immediately; hold for rapid fire; drag > 7px orbits camera
    // - Right-click drag / Touch drag: pure 360° camera orbit
    let mouseDragState: {
      pointerId: number | null;
      button: number;
      startX: number;
      startY: number;
      isOrbiting: boolean;
    } = { pointerId: null, button: 0, startX: 0, startY: 0, isOrbiting: false };
    let lastQuickTap = { time: 0, x: 0, y: 0 };

    const checkDoubleInteract = (x: number, y: number): boolean => {
      const nowMs = performance.now();
      const dtTap = nowMs - lastQuickTap.time;
      const distTap = Math.hypot(x - lastQuickTap.x, y - lastQuickTap.y);
      if (dtTap > 0 && dtTap < 380 && distTap < 48) {
        lastQuickTap = { time: 0, x: 0, y: 0 };
        actionsRef.current.interactQueued = true;
        return true;
      }
      lastQuickTap = { time: nowMs, x, y };
      return false;
    };

    const onCanvasContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };
    const onCanvasPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button === 0) {
        soundEngine.unlock();
        const didDouble = checkDoubleInteract(e.clientX, e.clientY);
        mouseDragState = {
          pointerId: e.pointerId,
          button: 0,
          startX: e.clientX,
          startY: e.clientY,
          isOrbiting: false,
        };
        if (touchLookRef.current.pointerId === null) {
          touchLookRef.current.pointerId = e.pointerId;
          touchLookRef.current.lastX = e.clientX;
          touchLookRef.current.lastY = e.clientY;
        }
        // Only hold-fire blaster if this tap wasn't consumed as a double-click interact
        if (!didDouble) {
          actionsRef.current.firing = true;
          fireBlaster();
        }
        return;
      }
      if (e.pointerType === 'touch') {
        soundEngine.unlock();
        checkDoubleInteract(e.clientX, e.clientY);
      }
      if (touchLookRef.current.pointerId === null) {
        touchLookRef.current.pointerId = e.pointerId;
        touchLookRef.current.lastX = e.clientX;
        touchLookRef.current.lastY = e.clientY;
        if (e.pointerType === 'mouse') {
          mouseDragState = {
            pointerId: e.pointerId,
            button: e.button,
            startX: e.clientX,
            startY: e.clientY,
            isOrbiting: true,
          };
        }
      }
    };
    const onCanvasPointerMove = (e: PointerEvent) => {
      if (touchLookRef.current.pointerId !== e.pointerId) return;
      const dx = e.clientX - touchLookRef.current.lastX;
      const dy = e.clientY - touchLookRef.current.lastY;
      touchLookRef.current.lastX = e.clientX;
      touchLookRef.current.lastY = e.clientY;

      if (
        e.pointerType === 'mouse' &&
        mouseDragState.pointerId === e.pointerId &&
        mouseDragState.button === 0 &&
        !mouseDragState.isOrbiting
      ) {
        const moved = Math.hypot(e.clientX - mouseDragState.startX, e.clientY - mouseDragState.startY);
        if (moved < 7) return;
        mouseDragState.isOrbiting = true;
        actionsRef.current.firing = false;
      }

      camState.yaw -= dx * 0.0065;
      camState.pitch = THREE.MathUtils.clamp(camState.pitch + dy * 0.004, 0.06, 0.68);
      camState.manualPauseTimer = 1.7;
    };
    const onCanvasPointerUp = (e: PointerEvent) => {
      if (mouseDragState.pointerId === e.pointerId) {
        if (mouseDragState.button === 0) {
          actionsRef.current.firing = false;
        }
        mouseDragState.pointerId = null;
        mouseDragState.isOrbiting = false;
      }
      if (touchLookRef.current.pointerId === e.pointerId) {
        touchLookRef.current.pointerId = null;
      }
    };
    renderer.domElement.addEventListener('contextmenu', onCanvasContextMenu);
    renderer.domElement.addEventListener('pointerdown', onCanvasPointerDown);
    window.addEventListener('pointermove', onCanvasPointerMove);
    window.addEventListener('pointerup', onCanvasPointerUp);
    window.addEventListener('pointercancel', onCanvasPointerUp);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onCanvasPointerMove);
      window.removeEventListener('pointerup', onCanvasPointerUp);
      window.removeEventListener('pointercancel', onCanvasPointerUp);
      renderer.domElement.removeEventListener('contextmenu', onCanvasContextMenu);
      renderer.domElement.removeEventListener('pointerdown', onCanvasPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      dynamicDisposables.forEach((d) => d.dispose());
      textures.dispose();
      renderer.dispose();
    };
  }, [hero, goldenHourActive]);

  // Virtual joystick touch handlers
  const handleJoyStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    joystickRef.current.active = true;
    joystickRef.current.pointerId = e.pointerId;
    handleJoyUpdate(e);
  };

  const handleJoyUpdate = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joystickRef.current.active || joystickRef.current.pointerId !== e.pointerId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const nx = dist > 0.01 ? (dx / dist) * (clamped / maxR) : 0;
    const ny = dist > 0.01 ? (dy / dist) * (clamped / maxR) : 0;
    joystickRef.current.x = nx;
    joystickRef.current.y = ny;
    setJoystickKnob({ x: nx * 30, y: ny * 30 });
  };

  const handleJoyEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joystickRef.current.pointerId === e.pointerId) {
      joystickRef.current.active = false;
      joystickRef.current.pointerId = null;
      joystickRef.current.x = 0;
      joystickRef.current.y = 0;
      setJoystickKnob({ x: 0, y: 0 });
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-sky-300 select-none">
      {/* Isolated WebGL canvas mount — never shares subtree with React HUD */}
      <div ref={mountRef} className="w-full h-full touch-none" />

      {/* Instant 3D City Loading Screen (clears right after first frame renders) */}
      {!sceneReady && !hud.contextLost && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-40 bg-gradient-to-b from-sky-800 via-indigo-900 to-slate-950 flex flex-col items-center justify-center p-6 text-center text-white"
        >
          <div className="w-16 h-16 rounded-3xl bg-amber-400/20 border-2 border-amber-300 flex items-center justify-center mb-4">
            <Compass className="w-8 h-8 text-amber-300 animate-spin" aria-hidden="true" />
          </div>
          <p className="font-display text-2xl font-extrabold text-amber-300">
            Menuju Kota Monas 3D...
          </p>
          <p className="mt-1.5 text-xs font-semibold text-sky-100 max-w-[260px]">
            Menyiapkan Monas, Bendera Merah Putih, Istana Presiden &amp; Menara Toko Affiliate
          </p>
        </div>
      )}

      {/* WebGL Context Lost Notice */}
      {hud.contextLost && (
        <div className="absolute inset-0 z-40 bg-slate-900 flex flex-col items-center justify-center p-6 text-center text-white">
          <p className="font-display text-xl font-extrabold">Koneksi 3D Terputus Sementara</p>
          <p className="mt-2 text-sm text-sky-200">
            Grafis sedang dipulihkan. Anda juga bisa kembali ke mode utama kapan saja.
          </p>
          <button
            type="button"
            onClick={onCancelExit}
            className="mt-4 arcade-btn arcade-btn-amber px-5 py-2.5 rounded-2xl font-extrabold"
          >
            Kembali ke Arena 2D
          </button>
        </div>
      )}

      {/* Top Compact Console HUD (Solid/rgba — NO backdrop-filter over WebGL!) */}
      {!summary && (
        <div className="pointer-events-none absolute top-0 left-0 right-0 z-20 p-2.5 pt-[max(0.6rem,env(safe-area-inset-top))] space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            {/* Left: Timer + HP + Loot */}
            <div className="pointer-events-auto flex flex-col gap-1 rounded-2xl bg-slate-900/85 border-2 border-sky-400/70 px-2.5 py-1.5 text-white shadow-lg">
              <div className="flex items-center gap-2 text-xs font-extrabold tabular-nums">
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{hud.timeLeft}d</span>
                </span>
                <span className="text-white/40">|</span>
                <span className="inline-flex items-center gap-1 text-sky-200">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  <span>{hud.points.toLocaleString('id-ID')}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-amber-200">
                  <Coins className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  <span>+{hud.coins}</span>
                </span>
                {goldenHourActive && (
                  <span className="px-1.5 py-0.5 rounded-md bg-amber-400 text-stone-950 text-[9px] font-black">
                    JAM EMAS 2x
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Heart className="w-3.5 h-3.5 text-rose-400 shrink-0 fill-rose-400" aria-hidden="true" />
                <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden min-w-[96px]">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 to-emerald-400 rounded-full transition-all duration-150"
                    style={{ width: `${Math.max(0, (hud.hp / hud.maxHp) * 100)}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-200 tabular-nums">
                  {hud.buttonsPressed}/{hud.totalButtons} Tbl
                </span>
              </div>
            </div>

            {/* Right: Sound, Hide HUD, Exit */}
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
                className="w-9 h-9 rounded-xl bg-slate-900/85 border-2 border-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-amber-300" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setHudHidden((v) => !v)}
                className="px-2.5 h-9 rounded-xl bg-slate-900/85 border-2 border-white/25 text-[10px] font-extrabold text-sky-200 cursor-pointer"
              >
                {hudHidden ? 'HUD' : 'Luas'}
              </button>
              <button
                type="button"
                onClick={() => finishRoundRef.current('exit')}
                aria-label="Selesai dan klaim rampasan"
                className="px-2.5 h-9 rounded-xl bg-orange-600/95 border-2 border-orange-300 text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pulang</span>
              </button>
            </div>
          </div>

          {/* Boss Shield / HP Compact Bar */}
          {!hud.bossDefeated && (
            <div className="mx-auto max-w-[300px] rounded-xl bg-slate-900/85 border border-rose-400/70 px-2.5 py-1 text-white">
              <div className="flex items-center justify-between text-[10px] font-extrabold">
                <span className="inline-flex items-center gap-1 text-rose-300">
                  <Shield className="w-3 h-3" aria-hidden="true" />
                  <span>
                    {hud.bossShieldBroken ? 'MEGA DRONE (PERISAI HANCUR!)' : `MEGA DRONE · PERISAI (${hud.buttonsPressed}/3)`}
                  </span>
                </span>
                <span className="tabular-nums text-amber-300">
                  {hud.bossHp}/{hud.bossMaxHp}
                </span>
              </div>
              <div className="mt-0.5 h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-150 ${
                    hud.bossShieldBroken ? 'bg-rose-500' : 'bg-sky-400'
                  }`}
                  style={{ width: `${(hud.bossHp / hud.bossMaxHp) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Objective Toast Banner */}
          {hud.toastText && (
            <div className="mx-auto max-w-[360px] rounded-xl bg-amber-400 border-2 border-amber-800 text-stone-950 px-3 py-1 text-center text-[11px] font-extrabold shadow-md">
              {hud.toastText}
            </div>
          )}

          {/* Compact Live Radar Minimap (Left) & Camera Control Cluster (Right) */}
          {!hudHidden && (
            <div className="flex items-start justify-between gap-2 pt-0.5">
              {/* Live 84x84 Radar Minimap (NO backdrop-filter over WebGL) */}
              <div
                aria-label="Peta Radar Kota Monas"
                className="pointer-events-none w-[84px] h-[84px] rounded-2xl bg-slate-900/82 border-2 border-sky-400/65 p-1 shadow-lg shrink-0"
              >
                <svg viewBox="-100 -100 200 200" className="w-full h-full">
                  <circle cx="0" cy="0" r="95" fill="rgba(16,185,129,0.22)" stroke="#38bdf8" strokeWidth="3" />
                  <circle cx="0" cy="0" r="50" fill="none" stroke="rgba(226,232,240,0.45)" strokeWidth="10" />
                  <line x1="-95" y1="0" x2="95" y2="0" stroke="rgba(226,232,240,0.45)" strokeWidth="10" />
                  <line x1="0" y1="-95" x2="0" y2="95" stroke="rgba(226,232,240,0.45)" strokeWidth="10" />
                  {/* Istana Presiden (North) */}
                  <rect x="-22" y="-82" width="44" height="20" rx="4" fill="#ffffff" stroke="#dc2626" strokeWidth="3" />
                  {/* Monas Monument (Center) */}
                  <polygon points="0,-13 11,0 0,13 -11,0" fill="#facc15" stroke="#ffffff" strokeWidth="2.5" />
                  {hud.radarPoints.map((pt, i) => (
                    <circle
                      key={i}
                      cx={pt.x}
                      cy={pt.z}
                      r={pt.kind === 'boss' ? 8.5 : pt.kind === 'button' ? 7 : pt.kind === 'crate' ? 5.5 : 4}
                      fill={pt.color}
                      stroke={pt.kind === 'shop' ? 'none' : '#0f172a'}
                      strokeWidth="1.5"
                    />
                  ))}
                  {/* Player direction arrow */}
                  <g
                    transform={`translate(${hud.radarPlayerX}, ${hud.radarPlayerZ}) rotate(${
                      (Math.atan2(Math.sin(hud.radarPlayerYaw), -Math.cos(hud.radarPlayerYaw)) * 180) / Math.PI
                    })`}
                  >
                    <polygon points="0,-12 8,9 0,4 -8,9" fill="#22d3ee" stroke="#ffffff" strokeWidth="2.2" />
                  </g>
                </svg>
              </div>

              {/* Camera Rotate Controls (Fixes walking backwards & gives full 360° console look) */}
              <div className="pointer-events-auto flex flex-col items-end gap-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Putar kamera ke kiri"
                    onClick={() => {
                      actionsRef.current.camRotateDelta += Math.PI / 4;
                    }}
                    className="w-8 h-8 rounded-xl bg-slate-900/85 border border-white/30 text-white flex items-center justify-center cursor-pointer active:scale-95"
                  >
                    <RotateCcw className="w-4 h-4 text-sky-300" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Luruskan kamera di belakang karakter"
                    onClick={() => {
                      actionsRef.current.camSnapBehind = true;
                    }}
                    className="w-8 h-8 rounded-xl bg-slate-900/85 border border-white/30 text-white flex items-center justify-center cursor-pointer active:scale-95"
                  >
                    <Compass className="w-4 h-4 text-amber-300" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Putar kamera ke kanan"
                    onClick={() => {
                      actionsRef.current.camRotateDelta -= Math.PI / 4;
                    }}
                    className="w-8 h-8 rounded-xl bg-slate-900/85 border border-white/30 text-white flex items-center justify-center cursor-pointer active:scale-95"
                  >
                    <RotateCw className="w-4 h-4 text-sky-300" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !autoFollowRef.current;
                    autoFollowRef.current = next;
                    setAutoFollow(next);
                  }}
                  className={`px-2 py-0.5 rounded-lg border text-[10px] font-black cursor-pointer ${
                    autoFollow
                      ? 'bg-emerald-600/90 border-emerald-300 text-white'
                      : 'bg-slate-900/85 border-white/30 text-slate-300'
                  }`}
                >
                  Kamera: {autoFollow ? 'Auto' : 'Bebas'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subtle center aim reticle */}
      {!summary && !hudHidden && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[44%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 opacity-65"
        >
          <Crosshair className="w-6 h-6 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]" />
        </div>
      )}

      {/* Bottom Console Controls (Collapsible via "Luas" button) */}
      {!summary && !hudHidden && (
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 px-3 pb-[max(0.8rem,env(safe-area-inset-bottom))] flex items-end justify-between gap-2">
          {/* Left Virtual Joystick */}
          <div
            onPointerDown={handleJoyStart}
            onPointerMove={handleJoyUpdate}
            onPointerUp={handleJoyEnd}
            onPointerCancel={handleJoyEnd}
            className="pointer-events-auto relative w-28 h-28 rounded-full bg-slate-900/55 border-2 border-white/40 flex items-center justify-center touch-none cursor-grab active:cursor-grabbing"
          >
            <div className="w-10 h-10 rounded-full bg-white/15 border border-white/30" />
            <div
              className="absolute w-12 h-12 rounded-full bg-gradient-to-b from-sky-300 to-sky-600 border-2 border-white shadow-md"
              style={{
                transform: `translate(${joystickKnob.x}px, ${joystickKnob.y}px)`,
              }}
            />
          </div>

          {/* Right Console Action Cluster */}
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            {hud.interactPrompt && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  actionsRef.current.interactQueued = true;
                }}
                className="arcade-btn arcade-btn-amber px-3.5 py-2 rounded-2xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-lg"
              >
                <Hand className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{hud.interactPrompt}</span>
              </button>
            )}

            <div className="flex items-end gap-2">
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onPointerDown={() => {
                    soundEngine.unlock();
                    actionsRef.current.dashQueued = true;
                  }}
                  className={`w-14 h-12 rounded-2xl border-b-4 text-[10px] font-black flex flex-col items-center justify-center cursor-pointer shadow-md ${
                    hud.dashReadyPct >= 100
                      ? 'bg-emerald-500 border-emerald-800 text-white'
                      : 'bg-slate-700/90 border-slate-900 text-slate-300'
                  }`}
                >
                  <Wind className="w-4 h-4" aria-hidden="true" />
                  <span>{hud.dashReadyPct >= 100 ? 'DASH' : `${hud.dashReadyPct}%`}</span>
                </button>
                <button
                  type="button"
                  onPointerDown={() => {
                    soundEngine.unlock();
                    actionsRef.current.jumpQueued = true;
                  }}
                  className="w-14 h-12 rounded-2xl bg-sky-500 border-b-4 border-sky-800 text-white text-[10px] font-black flex flex-col items-center justify-center cursor-pointer shadow-md active:translate-y-0.5"
                >
                  <span className="text-sm leading-none">▲</span>
                  <span>LOMPAT</span>
                </button>
              </div>

              {/* Big Tactile Fire Blaster Button */}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  soundEngine.unlock();
                  actionsRef.current.firing = true;
                }}
                onPointerUp={() => {
                  actionsRef.current.firing = false;
                }}
                onPointerLeave={() => {
                  actionsRef.current.firing = false;
                }}
                onPointerCancel={() => {
                  actionsRef.current.firing = false;
                }}
                className="w-20 h-20 rounded-full bg-gradient-to-b from-amber-300 via-orange-500 to-rose-600 border-4 border-white shadow-xl text-white flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform touch-none"
              >
                <Crosshair className="w-7 h-7" aria-hidden="true" />
                <span className="text-[10px] font-black tracking-wide">TEMBAK</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle desktop keyboard legend */}
      {!summary && !hudHidden && (
        <div className="pointer-events-none hidden sm:flex absolute bottom-2 left-1/2 -translate-x-1/2 z-10 px-2.5 py-1 rounded-lg bg-slate-900/70 text-[10px] font-bold text-sky-100 gap-2 whitespace-nowrap">
          <span>WASD: Gerak</span>
          <span>Klik/Tahan: Tembak</span>
          <span>Klik 2x/E: Buka Peti/Tombol</span>
          <span>Seret/Q/C: Kamera</span>
          <span>R: Lurus</span>
          <span>Spasi: Lompat</span>
          <span>Shift: Dash</span>
        </div>
      )}

      {/* End-of-Run Loot Summary Overlay */}
      {summary && (
        <div className="absolute inset-0 z-30 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="arcade-panel rounded-3xl p-4 w-full max-w-[360px] text-center space-y-3 animate-pop-bounce">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-100 border border-amber-300 text-orange-700 text-xs font-black">
              {summary.bossDefeated ? (
                <>
                  <Crown className="w-4 h-4" aria-hidden="true" />
                  <span>MEGA DRONE DITAKLUKKAN!</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Petualangan Kota 3D Selesai!</span>
                </>
              )}
            </div>

            <div>
              <p className="text-[11px] font-bold text-stone-500">
                Hero: {hero.name} · {summary.buttonsPressed}/3 Tombol · {summary.cratesOpened} Peti · {summary.dronesDefeated} Drone
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold text-orange-600 tabular-nums">
                +{summary.pointsEarned.toLocaleString('id-ID')} Poin
              </p>
              <p className="text-[11px] font-extrabold text-emerald-700">
                Langsung masuk Akumulasi Tangga 1 Juta Poin!
              </p>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-2">
                <Coins className="w-4 h-4 text-amber-600 mx-auto" aria-hidden="true" />
                <p className="mt-0.5 text-xs font-black text-stone-900 tabular-nums">
                  +{summary.coinsEarned}
                </p>
                <p className="text-[9px] font-bold text-stone-500">Koin</p>
              </div>
              <div className="rounded-xl bg-orange-50 border border-orange-200 p-2">
                <Bomb className="w-4 h-4 text-orange-600 mx-auto" aria-hidden="true" />
                <p className="mt-0.5 text-xs font-black text-stone-900 tabular-nums">
                  +{summary.bombsEarned}
                </p>
                <p className="text-[9px] font-bold text-stone-500">Bom</p>
              </div>
              <div className="rounded-xl bg-sky-50 border border-sky-200 p-2">
                <Zap className="w-4 h-4 text-sky-600 mx-auto" aria-hidden="true" />
                <p className="mt-0.5 text-xs font-black text-stone-900 tabular-nums">
                  +{summary.zapsEarned}
                </p>
                <p className="text-[9px] font-bold text-stone-500">Kilat</p>
              </div>
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2">
                <RefreshCw className="w-4 h-4 text-emerald-600 mx-auto" aria-hidden="true" />
                <p className="mt-0.5 text-xs font-black text-stone-900 tabular-nums">
                  +{summary.shakesEarned}
                </p>
                <p className="text-[9px] font-bold text-stone-500">Guncang</p>
              </div>
            </div>

            {summary.foundShopeeCrate ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => onFinishAdventure(summary, true)}
                  className="arcade-btn arcade-btn-orange w-full min-h-[48px] px-4 py-2.5 rounded-2xl font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Gift className="w-5 h-5" aria-hidden="true" />
                  <span>Klaim Rampasan &amp; Buka Peti Shopee!</span>
                </button>
                <button
                  type="button"
                  onClick={() => onFinishAdventure(summary, false)}
                  className="arcade-btn arcade-btn-stone w-full min-h-[40px] px-4 py-2 rounded-2xl text-xs font-extrabold cursor-pointer"
                >
                  Pulang ke Arena 2D Saja
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onFinishAdventure(summary, false)}
                className="arcade-btn arcade-btn-emerald w-full min-h-[48px] px-4 py-2.5 rounded-2xl font-display text-base font-extrabold cursor-pointer"
              >
                Klaim &amp; Kembali ke Arena 2D!
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
