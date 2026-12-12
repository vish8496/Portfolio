import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SVGLoader, SVGResult } from 'three/examples/jsm/loaders/SVGLoader.js';

interface FloatingLogo {
  group: THREE.Group;
  logo: THREE.Group;
  ring: THREE.Mesh;
  baseY: number;
  phase: number;
  facing: number;
  spin: number;
  size: number;
}

/** Brand logos (src/assets/tech, from Devicon, MIT) with their main brand colour for the glow. */
const LOGOS: { file: string; glow: number }[] = [
  { file: 'angular',    glow: 0xdd0031 },
  { file: 'html',       glow: 0xe44d26 },
  { file: 'css',        glow: 0x1572b6 },
  { file: 'bootstrap',  glow: 0x7952b3 },
  { file: 'scss',       glow: 0xcb6699 },
  { file: 'typescript', glow: 0x3178c6 },
  { file: 'dotnet',     glow: 0x623697 },
  { file: 'mysql',      glow: 0x00758f },
  { file: 'azure',      glow: 0x0089d6 },
];
const LOGO_SIZE = 2.8;

const BG = 0x04080f;
const TEAL = 0x20c997;
const PURPLE = 0x6161c7;
const ORANGE = 0xe8823a;
const SPACING = 13;

@Component({
    selector: 'app-scene3d',
    template: '<canvas #canvas class="scene-canvas" aria-hidden="true"></canvas><div class="scene-vignette"></div>',
    styles: [`
    :host { position: fixed; inset: 0; z-index: 0; pointer-events: none; }
    .scene-canvas { display: block; width: 100%; height: 100%; }
    .scene-vignette {
      position: absolute; inset: 0;
      background:
        radial-gradient(ellipse at 50% 50%, transparent 35%, rgba(4,8,15,0.55) 100%),
        linear-gradient(180deg, rgba(4,8,15,0.15), rgba(4,8,15,0.35));
    }
  `],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class Scene3dComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvas: ElementRef<HTMLCanvasElement>;

  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(60, 1, 0.1, 220);
  private logos: FloatingLogo[] = [];
  private dust: THREE.Points;
  private galaxy: THREE.Points;
  private lights: THREE.PointLight[] = [];
  private clock = new THREE.Clock();
  private raf = 0;
  private travel = 0;

  private scroll = { target: 0, current: 0, velocity: 0, last: 0 };
  private mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  private cleanups: (() => void)[] = [];
  private disposables: { dispose(): void }[] = [];

  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private mobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;

  constructor(private zone: NgZone) {}

  ngAfterViewInit() {
    this.zone.runOutsideAngular(() => {
      try {
        this.init();
      } catch {
        return; // WebGL unavailable: the site still works on its dark background.
      }
      this.bindEvents();
      this.loop();
    });
  }

  private init() {
    const canvas = this.canvas.nativeElement;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.mobile, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.mobile ? 1.25 : 1.5));
    this.renderer.setClearColor(BG, 1);
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.9;

    this.scene.fog = new THREE.FogExp2(BG, 0.05);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = env;
    this.disposables.push(env, pmrem);

    this.camera.position.set(0, 0, 8);

    this.travel = (LOGOS.length - 1) * SPACING + 14;
    this.addLights();
    this.addLogos();
    this.dust = this.addDust();
    this.galaxy = this.addGalaxy();

    if (!this.mobile) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.75, 0.6, 0.35));
    }
    this.resize();
  }

  private addLights() {
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.15));
    const key = new THREE.DirectionalLight(0xffffff, 0.45);
    key.position.set(3, 5, 6);
    this.scene.add(key);

    [TEAL, PURPLE, ORANGE].forEach((c, i) => {
      const l = new THREE.PointLight(c, 2.2, 30, 1.2);
      l.position.set(i === 0 ? -5 : i === 1 ? 5 : 0, 2, -i * 8);
      this.scene.add(l);
      this.lights.push(l);
    });
  }

  private addLogos() {
    const loader = new SVGLoader();
    const glowTex = this.dotTexture();
    LOGOS.forEach((def, i) => {
      loader.loadAsync(`assets/tech/${def.file}.svg`)
        .then(data => this.buildLogo(data, def.glow, i, glowTex))
        .catch(() => {});
    });
  }

  private buildLogo(data: SVGResult, glow: number, i: number, glowTex: THREE.Texture) {
    const logo = new THREE.Group();
    const materials = new Map<string, THREE.Material>();
    let layer = 0;

    for (const path of data.paths) {
      const fill = (path.userData as any)?.style?.fill as string | undefined;
      if (!fill || fill === 'none' || fill.startsWith('url')) continue;
      const shapes = SVGLoader.createShapes(path);
      if (!shapes.length) continue;

      let mat = materials.get(fill);
      if (!mat) {
        const color = new THREE.Color().setStyle(fill);
        mat = new THREE.MeshPhysicalMaterial({
          color, metalness: 0.3, roughness: 0.28,
          clearcoat: 1, clearcoatRoughness: 0.12,
          emissive: color, emissiveIntensity: 0.22,
          envMapIntensity: 0.9, side: THREE.DoubleSide,
        });
        materials.set(fill, mat);
        this.disposables.push(mat);
      }

      const geo = new THREE.ExtrudeGeometry(shapes, {
        depth: 9, curveSegments: this.mobile ? 6 : 12,
        bevelEnabled: true, bevelThickness: 1.4, bevelSize: 0.7, bevelSegments: 3,
      });
      geo.translate(0, 0, layer * 2.6);
      this.disposables.push(geo);
      logo.add(new THREE.Mesh(geo, mat));
      layer++;
    }

    // Centre on the origin; SVG y points down, so flip it.
    const box = new THREE.Box3().setFromObject(logo);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    logo.children.forEach(m => (m as THREE.Mesh).geometry.translate(-center.x, -center.y, -center.z));
    const k = LOGO_SIZE / Math.max(size.x, size.y);
    logo.scale.set(k, -k, k);

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: glow, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    halo.scale.setScalar(LOGO_SIZE * 2.6);
    halo.position.z = -0.6;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(LOGO_SIZE * 0.82, 0.018, 8, 128),
      new THREE.MeshBasicMaterial({ color: glow, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending })
    );
    ring.rotation.x = Math.PI / 2.6;
    this.disposables.push(halo.material, ring.geometry, ring.material as THREE.Material);

    const group = new THREE.Group();
    group.add(halo, ring, logo);

    const side = i % 2 === 0 ? 1 : -1;
    const x = side * (this.mobile ? 2.4 : 5.4 + (i % 3) * 0.7);
    const y = ((i * 37) % 5 - 2) * 0.55;
    group.position.set(x, y, -5 - i * SPACING);
    this.scene.add(group);

    this.logos.push({ group, logo, ring, baseY: y, phase: i * 1.7, facing: -side * 0.35, spin: 0, size: this.mobile ? 0.7 : 1 });
  }

  private addDust(): THREE.Points {
    const count = this.mobile ? 1400 : 4200;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [new THREE.Color(TEAL), new THREE.Color(PURPLE), new THREE.Color(ORANGE), new THREE.Color(0xffffff)];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 26;
      pos[i * 3 + 2] = 12 - Math.random() * (this.travel + 40);
      const c = palette[Math.random() < 0.5 ? 3 : Math.floor(Math.random() * 3)];
      col.set([c.r, c.g, c.b], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.06, vertexColors: true, transparent: true, opacity: 0.85,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
      map: this.dotTexture(),
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.disposables.push(geo, mat);
    return points;
  }

  private addGalaxy(): THREE.Points {
    const count = this.mobile ? 6000 : 16000;
    const arms = 4;
    const radius = 14;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const inner = new THREE.Color(0xfff1e0);
    const mid = new THREE.Color(TEAL);
    const outer = new THREE.Color(PURPLE);
    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 1.6) * radius;
      const arm = ((i % arms) / arms) * Math.PI * 2;
      const twist = r * 0.55;
      const spread = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * (1.2 + r * 0.12);
      const spreadY = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.8;
      const spreadZ = Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * (1.2 + r * 0.12);
      pos[i * 3] = Math.cos(arm + twist) * r + spread;
      pos[i * 3 + 1] = spreadY;
      pos[i * 3 + 2] = Math.sin(arm + twist) * r + spreadZ;
      const t = r / radius;
      const c = t < 0.35 ? inner.clone().lerp(mid, t / 0.35) : mid.clone().lerp(outer, (t - 0.35) / 0.65);
      if (Math.random() < 0.06) c.set(ORANGE);
      col.set([c.r, c.g, c.b], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.09, vertexColors: true, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, map: this.dotTexture(), fog: false,
    });
    const g = new THREE.Points(geo, mat);
    g.position.set(0, -2.5, -this.travel - 16);
    g.rotation.x = 0.45;
    this.scene.add(g);
    this.disposables.push(geo, mat);
    return g;
  }

  private dotTexture(): THREE.Texture {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.25, 'rgba(255,255,255,0.8)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    this.disposables.push(tex);
    return tex;
  }

  private bindEvents() {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      this.scroll.target = max > 0 ? window.scrollY / max : 0;
      if (this.reduced) this.renderFrame(0);
    };
    const onMove = (e: PointerEvent) => {
      this.mouse.x = e.clientX / window.innerWidth - 0.5;
      this.mouse.y = e.clientY / window.innerHeight - 0.5;
    };
    const onResize = () => this.resize();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize);
    this.cleanups.push(() => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
    });
    onScroll();
  }

  private resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer?.setSize(w, h);
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    if (this.reduced) return;
    this.renderFrame(this.clock.getDelta());
  };

  private renderFrame(dt: number) {
    const t = this.clock.elapsedTime;
    const s = this.scroll;

    const prev = s.current;
    s.current += (s.target - s.current) * (this.reduced ? 1 : 0.06);
    s.velocity += ((s.current - prev) * 60 - s.velocity) * 0.1;

    this.mouse.sx += (this.mouse.x - this.mouse.sx) * 0.05;
    this.mouse.sy += (this.mouse.y - this.mouse.sy) * 0.05;

    const p = s.current;
    const camZ = 8 - p * (this.travel + 6);
    const sway = Math.sin(p * Math.PI * 3) * 0.9;
    this.camera.position.set(sway + this.mouse.sx * 1.6, Math.cos(p * Math.PI * 2) * 0.6 - this.mouse.sy * 1.1, camZ);
    this.camera.lookAt(sway * 0.4, -p * 1.5, camZ - 10);
    this.camera.rotation.z = Math.sin(p * Math.PI * 2) * 0.05 + s.velocity * 0.15;

    const TAU = Math.PI * 2;
    const fast = Math.min(Math.abs(s.velocity) * 40, 8);
    this.logos.forEach(lg => {
      // Spin while scrolling fast, then settle back to facing the viewer.
      if (fast > 0.4) lg.spin += fast * dt;
      else lg.spin += (Math.round(lg.spin / TAU) * TAU - lg.spin) * Math.min(dt * 2.5, 1);
      lg.logo.rotation.y = lg.facing + Math.sin(t * 0.7 + lg.phase) * 0.28 + lg.spin;
      lg.logo.rotation.x = Math.sin(t * 0.5 + lg.phase) * 0.12;
      lg.group.position.y = lg.baseY + Math.sin(t * 0.8 + lg.phase) * 0.35;
      lg.ring.rotation.z += dt * 0.6;
      lg.ring.rotation.y = Math.sin(t * 0.4 + lg.phase) * 0.4;
      // Grow in as the camera approaches, so far logos never sit as dark shapes over the galaxy.
      const d = camZ - lg.group.position.z;
      const near = THREE.MathUtils.smoothstep(-d, -34, -16) * THREE.MathUtils.smoothstep(d, -6, -1);
      lg.group.scale.setScalar(lg.size * Math.max(near, 0.0001));
      lg.group.visible = near > 0.01;
    });

    this.lights.forEach((l, i) => {
      l.position.z = camZ - 6 - i * 4;
      l.position.x = Math.sin(t * 0.5 + i * 2.1) * 6;
      l.position.y = Math.cos(t * 0.4 + i * 1.3) * 3;
    });

    this.dust.rotation.z = t * 0.01;
    this.dust.position.y = Math.sin(t * 0.2) * 0.3;
    this.galaxy.rotation.y = t * 0.05;

    if (this.composer) this.composer.render(dt);
    else this.renderer.render(this.scene, this.camera);
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.raf);
    this.cleanups.forEach(fn => fn());
    this.disposables.forEach(d => d.dispose());
    this.composer?.dispose();
    this.renderer?.dispose();
  }
}
