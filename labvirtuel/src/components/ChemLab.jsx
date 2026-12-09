import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  REAGENTS,
  SHELF_ORDER,
  TP_GROUPS,
  TPS,
  TP_REAGENT_SELECTION,
} from "../data/tpData";

class SimpleOrbitControls {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;
    this.target = new THREE.Vector3();
    this.minDistance = 1;
    this.maxDistance = 100;
    this.maxPolarAngle = Math.PI - 0.05;
    this.enabled = false; // vue verrouillée
    this._spherical = new THREE.Spherical(8, 1.1, 0);
    this._dragging = false;
    this._px = 0;
    this._py = 0;
    domElement.style.touchAction = "none";

    this._onDown = (e) => {
      if (!this.enabled) return;
      this._dragging = true;
      this._px = e.clientX;
      this._py = e.clientY;
    };
    this._onUp = () => {
      this._dragging = false;
    };
    this._onMove = (e) => {
      if (!this._dragging || !this.enabled) return;
      const dx = e.clientX - this._px,
        dy = e.clientY - this._py;
      this._px = e.clientX;
      this._py = e.clientY;
      this._spherical.theta -= dx * 0.0055;
      this._spherical.phi = Math.max(
        0.15,
        Math.min(this.maxPolarAngle, this._spherical.phi - dy * 0.0055),
      );
    };
    this._onWheel = (e) => {
      if (!this.enabled) return;
      e.preventDefault();
      this._spherical.radius = Math.max(
        this.minDistance,
        Math.min(
          this.maxDistance,
          this._spherical.radius * (1 + e.deltaY * 0.001),
        ),
      );
    };

    domElement.addEventListener("pointerdown", this._onDown);
    window.addEventListener("pointerup", this._onUp);
    window.addEventListener("pointermove", this._onMove);
    domElement.addEventListener("wheel", this._onWheel, { passive: false });
  }
  dispose() {
    this.domElement.removeEventListener("pointerdown", this._onDown);
    window.removeEventListener("pointerup", this._onUp);
    window.removeEventListener("pointermove", this._onMove);
    this.domElement.removeEventListener("wheel", this._onWheel);
  }
  syncFromCamera() {
    const offset = this.camera.position.clone().sub(this.target);
    this._spherical.setFromVector3(offset);
  }
  update() {
    const offset = new THREE.Vector3().setFromSpherical(this._spherical);
    this.camera.position.copy(this.target).add(offset);
    this.camera.lookAt(this.target);
  }
}

/* ===== Helpers purs ===== */

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
function easeOutBack(t) {
  const c1 = 1.70158,
    c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
function smoothstep(x, a, b) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/* Minuscules + sans accents */
const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function tween(obj, props, duration, easing = easeInOutQuad, onDone) {
  const start = {};
  const t0 = performance.now();
  for (const k in props) start[k] = obj[k];
  function step(now) {
    let t = Math.min(1, (now - t0) / duration);
    const e = easing(t);
    for (const k in props) obj[k] = start[k] + (props[k] - start[k]) * e;
    if (t < 1) requestAnimationFrame(step);
    else if (onDone) onDone();
  }
  requestAnimationFrame(step);
}

function glassMaterial(tint = 0xf0f7ff) {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    transparent: true,
    opacity: 0.28,
    transmission: 0.0,
    roughness: 0.05,
    metalness: 0.0,
    ior: 1.51,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 0.4,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}
function liquidMaterial(hex) {
  const col = new THREE.Color(hex);
  return new THREE.MeshPhysicalMaterial({
    color: col,
    transparent: true,
    opacity: 0.88,
    transmission: 0.0,
    roughness: 0.05,
    metalness: 0.0,
    ior: 1.333,
    clearcoat: 0.6,
    clearcoatRoughness: 0.05,
    reflectivity: 0.3,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}
function liquidSurfaceMaterial(hex) {
  const col = new THREE.Color(hex);
  return new THREE.MeshPhysicalMaterial({
    color: col.clone().lerp(new THREE.Color(0xffffff), 0.18),
    transparent: true,
    opacity: 0.92,
    transmission: 0.0,
    roughness: 0.02,
    metalness: 0.0,
    ior: 1.333,
    clearcoat: 1.0,
    clearcoatRoughness: 0.01,
    reflectivity: 0.5,
    specularIntensity: 1.2,
    specularColor: new THREE.Color(0xffffff),
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}
function metalMaterial(hex = 0xb9c3d1) {
  return new THREE.MeshStandardMaterial({
    color: hex,
    roughness: 0.35,
    metalness: 0.85,
  });
}
function ceramicMaterial(hex = 0xf2f4f7) {
  return new THREE.MeshStandardMaterial({
    color: hex,
    roughness: 0.5,
    metalness: 0.05,
  });
}
function makeCanvasTexture(draw, w = 256, h = 128) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function makeLabelSprite(text, sub, scale = 1) {
  const tex = makeCanvasTexture(
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(8,13,22,0.82)";
      roundRect(ctx, 4, 4, w - 8, h - 8, 14);
      ctx.fill();
      ctx.strokeStyle = "rgba(148,178,214,0.4)";
      ctx.lineWidth = 2;
      roundRect(ctx, 4, 4, w - 8, h - 8, 14);
      ctx.stroke();
      ctx.fillStyle = "#eaf1fb";
      let size = 30;
      ctx.font = `600 ${size}px Inter, sans-serif`;
      while (ctx.measureText(text).width > w - 30 && size > 14) {
        size -= 2;
        ctx.font = `600 ${size}px Inter, sans-serif`;
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, w / 2, sub ? h * 0.38 : h * 0.5);
      if (sub) {
        ctx.fillStyle = "#37e8c6";
        ctx.font = '400 22px "IBM Plex Mono", monospace';
        ctx.fillText(sub, w / 2, h * 0.7);
      }
    },
    340,
    sub ? 150 : 110,
  );
  const mat = new THREE.SpriteMaterial({
    map: tex,
    depthTest: false,
    transparent: true,
  });
  const spr = new THREE.Sprite(mat);
  spr.scale.set(1.5 * scale, (sub ? 0.66 : 0.5) * scale, 1);
  spr.renderOrder = 10;
  return spr;
}

/* Registre global des colonnes de liquide */
const ALL_LIQUID_COLUMNS = [];

function makeSubdividedDiskGeometry(radius, rings = 14, segments = 36) {
  const geo = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  positions.push(0, 0, 0);
  uvs.push(0.5, 0.5);

  for (let r = 1; r <= rings; r++) {
    const normR = r / rings;
    const rad = normR * radius;
    for (let s = 0; s < segments; s++) {
      const theta = (s / segments) * Math.PI * 2;
      positions.push(Math.cos(theta) * rad, Math.sin(theta) * rad, 0);
      uvs.push(
        0.5 + 0.5 * normR * Math.cos(theta),
        0.5 + 0.5 * normR * Math.sin(theta),
      );
    }
  }

  for (let s = 0; s < segments; s++) {
    const nextS = (s + 1) % segments;
    indices.push(0, 1 + s, 1 + nextS);
  }

  for (let r = 1; r < rings; r++) {
    const ringStart = 1 + (r - 1) * segments;
    const nextRingStart = 1 + r * segments;
    for (let s = 0; s < segments; s++) {
      const nextS = (s + 1) % segments;
      const i0 = ringStart + s;
      const i1 = ringStart + nextS;
      const i2 = nextRingStart + s;
      const i3 = nextRingStart + nextS;
      indices.push(i0, i2, i1);
      indices.push(i1, i2, i3);
    }
  }

  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

class LiquidColumn {
  constructor(radius, maxHeight, hex, baseY = 0.02, options = {}) {
    this.radius = radius;
    this.nominalRadius = radius;
    this.maxHeight = maxHeight;
    this.baseY = baseY;
    this.options = options;
    this.mesh = new THREE.Group();

    const rTop = options.isConical ? options.radiusBottom || radius : radius;
    const rBottom = options.isConical
      ? options.radiusBottom || radius
      : radius * 0.985;

    this.geo = new THREE.CylinderGeometry(rTop, rBottom, 1, 32, 1, true);
    this.geo.translate(0, 0.5, 0);
    this.mat = liquidMaterial(hex);
    this.body = new THREE.Mesh(this.geo, this.mat);
    this.body.castShadow = false;
    this.body.renderOrder = 3;
    this.mesh.add(this.body);

    const bottomGeo = new THREE.CircleGeometry(rBottom, 32);
    this.bottom = new THREE.Mesh(bottomGeo, this.mat);
    this.bottom.rotation.x = Math.PI / 2;
    this.bottom.position.y = this.baseY;
    this.bottom.renderOrder = 3;
    this.mesh.add(this.bottom);

    this.surfMat = liquidSurfaceMaterial(hex);
    this.surfaceGeo = makeSubdividedDiskGeometry(radius * 0.995, 14, 36);

    const pos = this.surfaceGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const r = Math.sqrt(x * x + y * y);
      const normR = Math.min(1, r / (radius * 0.995));
      pos.setZ(i, (Math.pow(normR, 4) * 0.18 - 0.02) * radius);
    }
    pos.needsUpdate = true;
    this.surfaceGeo.computeVertexNormals();

    this.surface = new THREE.Mesh(this.surfaceGeo, this.surfMat);
    this.surface.rotation.x = -Math.PI / 2;
    this.surface.renderOrder = 4;
    this.mesh.add(this.surface);

    this._restPos = this.surfaceGeo.attributes.position.array.slice();
    this._phase = Math.random() * 100;
    this.disturbance = 0.25;
    this.setColor(hex);

    this.setFraction(0);
    ALL_LIQUID_COLUMNS.push(this);
  }

  setFraction(f) {
    f = Math.max(0.0001, Math.min(1, f));
    const h = f * this.maxHeight;
    this.currentHeight = h;

    if (
      this.options.isConical &&
      this.options.radiusBottom &&
      this.options.radiusTop
    ) {
      const rBot = this.options.radiusBottom;
      const rTop = rBot + (this.options.radiusTop - rBot) * f;
      this.geo.dispose();
      this.geo = new THREE.CylinderGeometry(rTop, rBot, 1, 32, 1, true);
      this.geo.translate(0, 0.5, 0);
      this.body.geometry = this.geo;
      const s = rTop / this.nominalRadius;
      this.surface.scale.set(s, s, 1);
    }

    if (this.options.invertedFill) {
      const bottomOfLiquid = this.baseY + this.maxHeight - h;
      this.body.scale.y = h;
      this.body.position.y = bottomOfLiquid;
      this.bottom.position.y = bottomOfLiquid;
      this.surface.position.y = this.baseY + this.maxHeight;
    } else {
      this.body.scale.y = h;
      this.body.position.y = this.baseY;
      this.surface.position.y = this.baseY + h;
      this.bottom.position.y = this.baseY;
    }

    const vis = f > 0.002;
    this.body.visible = vis;
    this.surface.visible = vis;
    this.bottom.visible = vis;
  }

  setColor(hex) {
    const col = new THREE.Color(hex);
    // Teintes plus saturées et plus foncées (l'eau quasi incolore reste claire)
    const hsl = {};
    col.getHSL(hsl);
    if (hsl.s > 0.15) {
      hsl.s = Math.min(1, hsl.s * 1.4 + 0.1);
      hsl.l = Math.min(hsl.l, 0.58);
      col.setHSL(hsl.h, hsl.s, hsl.l);
    }
    this.mat.color.copy(col);
    this.mat.opacity = 0.82;
    if (this.mat.attenuationColor) this.mat.attenuationColor.copy(col);
    this.surfMat.color.copy(col).lerp(new THREE.Color(0xffffff), 0.12);
    if (this.surfMat.attenuationColor) this.surfMat.attenuationColor.copy(col);
  }

  topY() {
    if (this.options && this.options.invertedFill)
      return this.baseY + this.maxHeight;
    return this.baseY + (this.currentHeight || this.body.scale.y);
  }

  disturb(amount = 0.2) {
    this.disturbance = Math.min(0.6, this.disturbance + amount);
  }

  updateRipple(t, dt, hasSwirl = false) {
    if (!this.surface.visible) return;
    if (this.options && this.options.invertedFill) return;
    const posAttr = this.surfaceGeo.attributes.position;
    const arr = posAttr.array;
    const rest = this._restPos;
    const R = this.nominalRadius || this.radius || 0.5;

    const baseAmp = R * 0.02;
    const disturbAmp = R * 0.16 * this.disturbance;
    const tt = t * 3.4 + this._phase;
    const sloshX = Math.sin(tt * 0.85) * (R * 0.016);
    const sloshY = Math.cos(tt * 0.72) * (R * 0.016);

    for (let i = 0; i < arr.length; i += 3) {
      const x = rest[i];
      const y = rest[i + 1];
      const r = Math.sqrt(x * x + y * y);
      const normR = Math.min(1, r / (R * 1.01));
      const theta = Math.atan2(y, x);
      const edgeFalloff = Math.max(0, 1 - Math.pow(normR, 2.4));

      const wave =
        Math.sin(r * 20 - tt * 4.8) * 0.75 +
        Math.sin(x * 12 + tt * 2.8) * 0.35 +
        Math.cos(y * 12 - tt * 3.4) * 0.35;
      const dropRipple =
        Math.sin(r * 28 - tt * 6.8) * Math.max(0, 1 - normR * 1.25) * 1.4;
      const slosh = (x / R) * sloshX + (y / R) * sloshY;

      let zOffset =
        baseAmp * wave * edgeFalloff +
        disturbAmp * dropRipple * edgeFalloff +
        slosh * edgeFalloff;

      if (hasSwirl) {
        const vortexProfile = Math.pow(Math.max(0, 1 - normR * 1.35), 1.8);
        const vortexDepth = R * 0.14 * vortexProfile;
        const spiral =
          Math.sin(theta * 2 - r * 12 - t * 9.0) * (R * 0.035) * (1 - normR);
        zOffset -= vortexDepth + spiral;
      }

      arr[i + 2] = rest[i + 2] + zOffset;
    }
    posAttr.needsUpdate = true;
    this.surfaceGeo.computeVertexNormals();

    if (this.disturbance > 0.001) {
      this.disturbance *= Math.max(0, 1 - dt * 2.2);
    } else {
      this.disturbance = 0;
    }
  }

  dispose() {
    this.geo.dispose();
    this.mat.dispose();
    this.surfaceGeo.dispose();
    this.surfMat.dispose();
  }
} /* CSS */
const CSS = `
:root {
  --bg-0: #070c14; --bg-1: #0d1526; --panel: rgba(12, 19, 34, 0.82);
  --panel-solid: #0f1830; --line: rgba(148, 178, 214, 0.16);
  --line-strong: rgba(148, 178, 214, 0.32); --ink: #eaf1fb; --ink-dim: #8ea0bd;
  --ink-faint: #5b6c88; --teal: #37e8c6; --teal-dim: #1c8f7d; --amber: #f2b84b;
  --rose: #f9698f; --violet: #b48af7; --danger: #ff6b6b;
  --sans: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  --serif: "Fraunces", Georgia, serif;
  --mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}
.chemlab-root * { box-sizing: border-box; }
.chemlab-root {
  position: absolute; inset: 0; margin: 0; padding: 0; background: var(--bg-0);
  overflow: hidden; font-family: var(--sans); color: var(--ink);
}
#scene-container { position: absolute; inset: 0; }
#scene-container canvas { display: block; touch-action: none; }
.topbar {
  position: absolute; top: 0; left: 0; right: 0; height: 64px; z-index: 20;
  display: flex; align-items: center; gap: 10px; padding: 0 16px;
  background: linear-gradient(180deg, rgba(7, 12, 20, 0.92), rgba(7, 12, 20, 0.55) 80%, transparent);
  border-bottom: 1px solid var(--line); backdrop-filter: blur(6px);
}
.brand { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.brand .dot { width: 9px; height: 9px; border-radius: 50%; background: var(--teal); box-shadow: 0 0 10px 2px rgba(55, 232, 198, 0.6); }
.brand h1 { font-family: var(--serif); font-weight: 600; font-size: 16px; margin: 0; letter-spacing: 0.2px; white-space: nowrap; }
.brand span { color: var(--ink-dim); font-size: 11px; font-family: var(--mono); }
.tp-select-wrap { display: flex; align-items: center; gap: 8px; margin-left: 4px; }
.tp-select-wrap label { font-size: 11px; color: var(--ink-dim); }
select#tpSelect {
  background: var(--panel-solid); color: var(--ink); border: 1px solid var(--line-strong);
  border-radius: 8px; padding: 7px 10px; font-size: 12px; font-family: var(--sans);
  font-weight: 500; cursor: pointer; max-width: 230px;
}
.topbar .spacer { flex: 1; }
.icon-btn {
  background: var(--panel-solid); border: 1px solid var(--line); color: var(--ink-dim);
  border-radius: 8px; padding: 7px 10px; font-size: 12px; cursor: pointer; white-space: nowrap;
  font-family: var(--sans); display: flex; align-items: center; gap: 6px; transition: all 0.15s ease;
}
.icon-btn:hover { color: var(--ink); border-color: var(--line-strong); }
.panel {
  position: absolute; z-index: 15; background: var(--panel); border: 1px solid var(--line);
  border-radius: 14px; backdrop-filter: blur(10px); box-shadow: 0 20px 50px -20px rgba(0, 0, 0, 0.6);
}
.panel h2 {
  font-family: var(--serif); font-weight: 600; font-size: 13.5px; margin: 0;
  padding: 13px 16px 11px; border-bottom: 1px solid var(--line); display: flex;
  align-items: center; justify-content: space-between;
}
.panel h2 small { font-family: var(--mono); font-weight: 400; font-size: 10px; color: var(--ink-faint); }
.panel-body { padding: 12px 14px 16px; overflow-y: auto; }
.panel-body::-webkit-scrollbar { width: 6px; }
.panel-body::-webkit-scrollbar-thumb { background: var(--line-strong); border-radius: 6px; }
#leftPanel { left: 16px; top: 76px; bottom: 16px; width: 302px; display: flex; flex-direction: column; }
#leftPanel .panel-body { flex: 1; }
#rightPanel { right: 16px; top: 76px; bottom: 16px; width: 320px; display: flex; flex-direction: column; }
#rightPanel .panel-body { flex: 1; }
.step { display: flex; gap: 10px; padding: 10px 8px; border-radius: 10px; margin-bottom: 6px; border: 1px solid transparent; cursor: default; transition: all 0.15s ease; }
.step.active { background: rgba(55, 232, 198, 0.08); border-color: rgba(55, 232, 198, 0.35); }
.step.done { opacity: 0.55; }
.step .num { flex-shrink: 0; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: var(--mono); font-size: 11px; border: 1px solid var(--line-strong); color: var(--ink-dim); }
.step.done .num { background: var(--teal-dim); border-color: var(--teal-dim); color: #0b1a17; }
.step .txt b { display: block; font-size: 12.5px; font-weight: 600; margin-bottom: 2px; }
.step .txt p { margin: 0; font-size: 11.3px; color: var(--ink-dim); line-height: 1.45; }
.section-label { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.09em; color: var(--ink-faint); margin: 16px 0 8px; font-family: var(--mono); }
.section-label:first-child { margin-top: 2px; }
.reagent-row { display: flex; align-items: center; gap: 9px; padding: 7px 8px; border-radius: 8px; margin-bottom: 3px; cursor: pointer; border: 1px solid transparent; }
.reagent-row:hover { background: rgba(255, 255, 255, 0.03); }
.reagent-row .swatch { width: 14px; height: 14px; border-radius: 4px; flex-shrink: 0; border: 1px solid rgba(255, 255, 255, 0.25); }
.reagent-row .rt { flex: 1; min-width: 0; }
.reagent-row .rt b { display: block; font-size: 11.6px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.reagent-row .rt span { font-size: 10px; color: var(--ink-faint); font-family: var(--mono); }
.gauge-row { display: flex; gap: 10px; margin-bottom: 8px; }
.gauge { flex: 1; background: var(--panel-solid); border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; }
.gauge .lbl { font-size: 10px; color: var(--ink-faint); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 4px; }
.gauge .val { font-family: var(--mono); font-size: 19px; font-weight: 500; }
.gauge .val small { font-size: 11px; color: var(--ink-dim); font-weight: 400; }
.sensor-card { background: #08101e; border: 1px solid var(--line-strong); border-radius: 10px; padding: 9px 11px; margin-bottom: 10px; box-shadow: inset 0 0 16px rgba(0, 0, 0, 0.45); }
.sensor-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
.sensor-title { display: flex; align-items: center; gap: 6px; font-size: 10.5px; font-weight: 600; color: var(--ink-dim); text-transform: uppercase; letter-spacing: 0.05em; font-family: var(--mono); }
.sensor-led { width: 7px; height: 7px; border-radius: 50%; background: var(--teal); box-shadow: 0 0 8px var(--teal); animation: pulse-led 2s infinite ease-in-out; }
@keyframes pulse-led { 0%, 100% { opacity: 0.5; transform: scale(0.9); } 50% { opacity: 1; transform: scale(1.15); } }
.sensor-badge { font-size: 9.5px; font-family: var(--mono); padding: 1.5px 6px; border-radius: 8px; background: rgba(55, 232, 198, 0.12); color: var(--teal); border: 1px solid rgba(55, 232, 198, 0.25); white-space: nowrap; max-width: 140px; overflow: hidden; text-overflow: ellipsis; }
.sensor-readout { display: flex; align-items: baseline; gap: 6px; margin-bottom: 6px; }
.sensor-val { font-family: var(--mono); font-size: 24px; font-weight: 700; color: #37e8c6; letter-spacing: -0.5px; text-shadow: 0 0 10px rgba(55, 232, 198, 0.35); }
.sensor-unit { font-family: var(--mono); font-size: 11px; color: var(--ink-dim); font-weight: 500; }
.sensor-canvas-wrap { position: relative; width: 100%; height: 115px; border-radius: 6px; overflow: hidden; border: 1px solid rgba(148, 178, 214, 0.15); background: #040810; }
.sensor-canvas { width: 100%; height: 100%; display: block; }
.valve-btn { width: 100%; padding: 11px; border-radius: 10px; border: 1px solid var(--line-strong); background: var(--panel-solid); color: var(--ink); font-family: var(--sans); font-weight: 600; font-size: 13px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.15s; }
.valve-btn.open { background: linear-gradient(180deg, #1a6e5f, #124f45); border-color: var(--teal); color: #eafff9; }
.valve-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.valve-btn .ring { width: 9px; height: 9px; border-radius: 50%; border: 2px solid currentColor; }
.valve-btn.open .ring { background: var(--teal); border-color: var(--teal); }
.rate-row { display: flex; align-items: center; gap: 10px; margin: 12px 0 4px; }
.rate-row label { font-size: 11px; color: var(--ink-dim); white-space: nowrap; }
input[type="range"] { flex: 1; accent-color: var(--teal); }
.btn { width: 100%; padding: 10px 12px; border-radius: 9px; border: 1px solid var(--line-strong); background: var(--panel-solid); color: var(--ink); font-family: var(--sans); font-weight: 600; font-size: 12.5px; cursor: pointer; margin-top: 8px; transition: all 0.15s; }
.btn:hover { border-color: var(--teal); color: var(--teal); }
.btn.primary { background: linear-gradient(180deg, var(--teal), #17b39c); color: #07231d; border: none; }
.btn.primary:hover { filter: brightness(1.08); color: #07231d; }
.btn:disabled { opacity: 0.35; cursor: not-allowed; }
.btn-row { display: flex; gap: 8px; }
.btn-row .btn { margin-top: 0; }
table.results { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 11.5px; }
table.results th, table.results td { padding: 6px 6px; text-align: left; border-bottom: 1px solid var(--line); }
table.results th { color: var(--ink-faint); font-weight: 500; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; }
table.results td { font-family: var(--mono); }
table.results tr:last-child td { border-bottom: none; }
.hint { font-size: 11.3px; color: var(--ink-dim); line-height: 1.5; background: rgba(255, 255, 255, 0.02); border: 1px solid var(--line); border-radius: 9px; padding: 10px 11px; margin-top: 10px; }
.hint b { color: var(--ink); }
#toastArea { position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%); z-index: 70; display: flex; flex-direction: column; gap: 8px; align-items: center; }
.toast { background: var(--panel-solid); border: 1px solid var(--line-strong); color: var(--ink); padding: 10px 18px; border-radius: 999px; font-size: 12.5px; box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.7); display: flex; align-items: center; gap: 8px; animation: toastin 0.25s ease; }
.toast.warn { border-color: rgba(242, 184, 75, 0.5); }
.toast.ok { border-color: rgba(55, 232, 198, 0.5); }
@keyframes toastin { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
#modalOverlay { position: fixed; inset: 0; z-index: 80; background: rgba(4, 7, 12, 0.72); backdrop-filter: blur(4px); display: none; align-items: center; justify-content: center; }
#modalOverlay.show { display: flex; }
.modal { width: 420px; background: var(--panel-solid); border: 1px solid var(--line-strong); border-radius: 16px; padding: 26px 26px 22px; box-shadow: 0 40px 80px -20px rgba(0, 0, 0, 0.8); }
.modal .score { font-family: var(--serif); font-size: 52px; font-weight: 600; line-height: 1; margin: 6px 0 2px; }
.modal .score small { font-size: 20px; color: var(--ink-dim); font-weight: 400; }
.modal .verdict { font-size: 13.5px; font-weight: 600; margin-bottom: 14px; }
.modal .verdict.pass { color: var(--teal); }
.modal .verdict.fail { color: var(--amber); }
.modal p.desc { font-size: 12.5px; color: var(--ink-dim); line-height: 1.6; margin: 0 0 18px; }
.modal .btn-row { margin-top: 4px; }
#loadingOverlay { position: absolute; inset: 0; z-index: 100; background: var(--bg-0); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; transition: opacity 0.5s ease; }
#loadingOverlay .spin { width: 34px; height: 34px; border-radius: 50%; border: 2px solid var(--line-strong); border-top-color: var(--teal); animation: spin 0.9s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
#loadingOverlay .ltext { font-family: var(--mono); font-size: 12px; color: var(--ink-dim); }
#loadingOverlay h1 { font-family: var(--serif); font-size: 22px; font-weight: 600; margin: 0; }
.badge { display: inline-block; font-family: var(--mono); font-size: 9.5px; padding: 2px 7px; border-radius: 5px; border: 1px solid var(--line-strong); color: var(--ink-dim); }
.divider { height: 1px; background: var(--line); margin: 14px 0; }
#labelToggle { display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: var(--ink-dim); cursor: pointer; user-select: none; white-space: nowrap; }
#labelToggle input { accent-color: var(--teal); }
#crosshair-tip { position: fixed; z-index: 70; pointer-events: none; background: var(--panel-solid); border: 1px solid var(--line-strong); padding: 6px 10px; border-radius: 7px; font-size: 11px; display: none; white-space: nowrap; font-family: var(--sans); color: var(--ink); }
#crosshair-tip b { color: var(--teal); }
#pipetteHud { position: fixed; z-index: 70; pointer-events: auto; cursor: pointer; user-select: none; display: none; transform: translate(-50%, -100%); flex-direction: column; align-items: center; gap: 6px; font-family: var(--sans); }
#pipetteHud .ph-vol { background: var(--panel-solid); border: 1px solid var(--line-strong); border-radius: 9px; padding: 5px 11px; font-family: var(--mono); font-size: 13px; font-weight: 600; color: #eef4ff; white-space: nowrap; pointer-events: auto; }
#pipetteHud .ph-vol small { color: var(--ink-faint); font-weight: 400; margin-left: 3px; }
#pipetteHud .ph-bar { width: 84px; height: 5px; border-radius: 3px; background: rgba(148, 178, 214, 0.22); overflow: hidden; pointer-events: auto; }
#pipetteHud .ph-bar-fill { height: 100%; width: 0%; background: var(--teal); transition: width 0.05s linear; }
#pipetteHud .ph-hint { background: rgba(11, 18, 30, 0.9); border: 1px solid rgba(55, 232, 198, 0.5); border-radius: 20px; padding: 5px 14px; font-size: 12px; font-weight: 600; color: var(--teal); white-space: nowrap; animation: phPulse 1.4s ease-in-out infinite; cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,0.4); pointer-events: auto; }
@keyframes phPulse { 0%, 100% { opacity: 0.75; } 50% { opacity: 1; } }
@media (max-width: 1180px) { .brand span { display: none; } select#tpSelect { max-width: 170px; } }
@media (max-width: 980px) { #leftPanel, #rightPanel { width: 270px; } }
.mobile-only { display: none; }
#panelBackdrop { display: none; position: absolute; inset: 0; z-index: 21; background: rgba(4, 7, 13, 0.55); backdrop-filter: blur(2px); }
#panelBackdrop.show { display: block; }
@media (max-width: 760px) {
  .topbar { gap: 8px; padding: 0 10px; overflow-x: auto; }
  .tp-select-wrap label { display: none; }
  .mobile-only { display: inline-flex; }
  #leftPanel, #rightPanel { top: 0; bottom: 0; width: min(88vw, 360px); z-index: 22; transition: transform 0.32s ease; border-radius: 0; }
  #leftPanel { left: 0; transform: translateX(-104%); }
  #rightPanel { right: 0; transform: translateX(104%); }
  #leftPanel.open, #rightPanel.open { transform: translateX(0); }
}
`;

/* ===== Calculs de physico-chimie & courbe de titrage ===== */

function computeSensorValue(tp, deliveredVolume, nominalEq) {
  if (!tp)
    return {
      val: 7.0,
      isRedox: false,
      label: "pH",
      unit: "pH",
      phase: "Neutre",
    };

  const isRedox =
    [
      "tp5_perm",
      "tp5_bichromate",
      "tp5_iodo",
      "tp5_sulfure",
      "tp7_hypo",
    ].includes(tp.key || "") ||
    tp.titrant === "kmno4" ||
    tp.titrant === "na2s2o3" ||
    tp.analyte === "fe2" ||
    tp.analyte === "k2cr2o7" ||
    tp.analyte === "i2" ||
    tp.analyte === "naocl";

  const VE = nominalEq || tp.nominalEq || 10.0;
  const V = deliveredVolume;
  const VA = tp.VA || 10.0;
  const NB = tp.NB || 0.1;
  const NA = (NB * VE) / VA;

  if (isRedox) {
    let E = 770;
    let phase = "Avant équivalence";
    if (tp.titrant === "kmno4") {
      if (V < 0.01) {
        E = 620;
        phase = "Solution réductrice Fe²⁺";
      } else if (V < VE - 0.05) {
        const ratio = V / (VE - V);
        E = Math.round(770 + 59 * Math.log10(Math.max(0.001, ratio)));
        phase = "Oxydation Fe²⁺ → Fe³⁺";
      } else if (Math.abs(V - VE) <= 0.05) {
        E = 1350;
        phase = "Saut redox (Équivalence)";
      } else {
        const ratioExcess = (V - VE) / (VA + V);
        E = Math.round(
          1510 + (59 / 5) * Math.log10(Math.max(0.0001, ratioExcess * 5)),
        );
        phase = "Excès MnO₄⁻ (Oxydant)";
      }
      E = Math.max(400, Math.min(1600, E));
    } else if (tp.titrant === "na2s2o3") {
      if (V < 0.01) {
        E = 620;
        phase = "Solution iodée I₂";
      } else if (V < VE - 0.05) {
        const ratio = (VE - V) / (V + 0.1);
        E = Math.round(540 + 29.5 * Math.log10(Math.max(0.01, ratio)));
        phase = "Réduction I₂ → I⁻";
      } else if (Math.abs(V - VE) <= 0.05) {
        E = 360;
        phase = "Équivalence iodométrique";
      } else {
        E = Math.round(280 - 15 * Math.log10(Math.max(1, (V - VE) * 10)));
        phase = "Excès S₂O₃²⁻";
      }
      E = Math.max(150, Math.min(800, E));
    } else {
      const delta = (V - VE) / (VE * 0.08);
      const sigmoid = 1 / (1 + Math.exp(-delta));
      E = Math.round(500 + sigmoid * 750);
      phase =
        Math.abs(V - VE) < 0.2
          ? "Saut de potentiel"
          : V < VE
            ? "Milieu réducteur"
            : "Milieu oxydant";
    }
    return {
      val: E,
      isRedox: true,
      label: "Potentiel redox",
      unit: "mV",
      phase,
    };
  }

  let ph = 7.0;
  let phase = "Neutre";
  const isWeakAcid =
    tp.analyte === "ch3cooh" || tp.analyte === "acideBenzoique";
  const isMixture =
    tp.analyte === "h2so4" &&
    tp.extra &&
    tp.extra.some((e) => e.key === "h3po4");

  if (isMixture) {
    const V1 = VE * 0.52;
    const V2 = VE;
    if (V < 0.01) {
      ph = 1.15;
      phase = "Acides forts concentrés";
    } else if (V < V1 - 0.15) {
      const hPlus = Math.max(0.0001, (NA * VA - NB * V) / (VA + V));
      ph = Math.max(1.15, -Math.log10(hPlus));
      phase = "Neutralisation H₂SO₄";
    } else if (Math.abs(V - V1) <= 0.15) {
      ph = 4.45;
      phase = "1ᵉʳ virage (Héliantine)";
    } else if (V < V2 - 0.2) {
      const ratio = (V - V1) / (V2 - V);
      ph = 7.21 + Math.log10(Math.max(0.01, Math.min(100, ratio)));
      phase = "Neutralisation H₃PO₄";
    } else if (Math.abs(V - V2) <= 0.2) {
      ph = 9.25;
      phase = "2ᵉ virage (Phénolphtaléine)";
    } else {
      const ohMinus = Math.max(0.0001, (NB * (V - V2)) / (VA + V));
      ph = Math.min(13.2, 14 + Math.log10(ohMinus));
      phase = "Excès NaOH";
    }
  } else if (isWeakAcid) {
    const pKa = 4.76;
    if (V < 0.01) {
      ph = 2.88;
      phase = "Solution acide faible";
    } else if (V < VE - 0.1) {
      const ratio = V / (VE - V);
      ph = pKa + Math.log10(Math.max(0.01, ratio));
      phase =
        Math.abs(V - VE / 2) < 0.5 ? "Zone tampon (pH ≈ pKa)" : "Zone tampon";
    } else if (Math.abs(V - VE) <= 0.1) {
      ph = 8.72;
      phase = "Équivalence basique (pH ≈ 8.7)";
    } else {
      const ohMinus = Math.max(0.0001, (NB * (V - VE)) / (VA + V));
      ph = Math.min(13.1, 14 + Math.log10(ohMinus));
      phase = "Excès base forte";
    }
  } else {
    if (V < 0.01) {
      ph = 1.05;
      phase = "Acide fort initial";
    } else if (V < VE - 0.05) {
      const hPlus = Math.max(0.00001, (NA * VA - NB * V) / (VA + V));
      ph = Math.max(1.05, -Math.log10(hPlus));
      phase = ph < 3.0 ? "Zone acide forte" : "Approche équivalence";
    } else if (Math.abs(V - VE) <= 0.05) {
      ph = 7.0;
      phase = "Équivalence (pH = 7,00)";
    } else {
      const ohMinus = Math.max(0.00001, (NB * (V - VE)) / (VA + V));
      ph = Math.min(13.3, 14 + Math.log10(ohMinus));
      phase = "Zone basique (Excès NaOH)";
    }
  }

  ph = Math.max(0.5, Math.min(14.0, Number(ph.toFixed(2))));
  return {
    val: ph,
    isRedox: false,
    label: "Sonde pH-métrique",
    unit: "pH",
    phase,
  };
}

function drawTitrationCurve(
  canvas,
  history,
  tp,
  currentV,
  currentVal,
  isRedox,
) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = "#040810";
  ctx.fillRect(0, 0, w, h);

  const padLeft = 28;
  const padBottom = 16;
  const padTop = 14;
  const padRight = 10;
  const plotW = w - padLeft - padRight;
  const plotH = h - padTop - padBottom;

  const maxV = 25.0;
  const minVal = 0;
  const maxVal = isRedox ? 1600 : 14;

  const toX = (v) => padLeft + (Math.max(0, Math.min(maxV, v)) / maxV) * plotW;
  const toY = (val) =>
    padTop +
    plotH -
    ((Math.max(minVal, Math.min(maxVal, val)) - minVal) / (maxVal - minVal)) *
      plotH;

  ctx.strokeStyle = "rgba(148, 178, 214, 0.12)";
  ctx.lineWidth = 1;
  ctx.setLineDash([]);

  const stepsY = isRedox ? [400, 800, 1200, 1600] : [3.5, 7.0, 10.5, 14.0];
  ctx.font = '8.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = "rgba(148, 178, 214, 0.55)";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  stepsY.forEach((val) => {
    const y = toY(val);
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(padLeft + plotW, y);
    ctx.stroke();
    ctx.fillText(isRedox ? String(val) : val.toFixed(1), padLeft - 3, y);
  });

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let v = 5; v <= 25; v += 5) {
    const x = toX(v);
    ctx.beginPath();
    ctx.moveTo(x, padTop);
    ctx.lineTo(x, padTop + plotH);
    ctx.stroke();
    ctx.fillText(v + "m", x, padTop + plotH + 3);
  }

  const VE = tp ? tp.nominalEq : null;
  if (VE && VE > 0 && VE <= maxV) {
    const eqX = toX(VE);
    ctx.strokeStyle = "rgba(242, 184, 75, 0.6)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(eqX, padTop);
    ctx.lineTo(eqX, padTop + plotH);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#f2b84b";
    ctx.font = '8px "IBM Plex Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText("VE", eqX, padTop - 11);
  }

  if (history && history.length > 0) {
    ctx.strokeStyle = "#37e8c6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    history.forEach((pt, idx) => {
      const x = toX(pt.v);
      const y = toY(pt.val);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    if (history.length > 1) {
      ctx.lineTo(toX(history[history.length - 1].v), padTop + plotH);
      ctx.lineTo(toX(history[0].v), padTop + plotH);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
      grad.addColorStop(0, "rgba(55, 232, 198, 0.22)");
      grad.addColorStop(1, "rgba(55, 232, 198, 0.0)");
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }

  if (currentV !== undefined && currentVal !== undefined) {
    const curX = toX(currentV);
    const curY = toY(currentVal);

    ctx.beginPath();
    ctx.arc(curX, curY, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(55, 232, 198, 0.35)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(curX, curY, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#37e8c6";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}
/* ===== Aide pédagogique du panneau Protocole ===== */
const STEP_HELP = {
  fill_burette: (tp) => ({
    titre: "Remplir la burette avec le titrant et faire le zéro",
    indice: `Cliquez sur « ${REAGENTS[tp.titrant].name} » : la burette se remplit jusqu'au trait 25 mL.`,
  }),
  sample: (tp) => ({
    titre: `Prélever ${tp.VA} cm³ de solution à la pipette`,
    indice: `Cliquez sur « ${REAGENTS[tp.analyte].name} », puis maintenez la poire noire pour aspirer, puis pour verser dans l'erlenmeyer.`,
  }),
  pour: (tp, step) => ({
    titre: step.title,
    indice: `Utilisez « ${REAGENTS[step.key].name} » (2 à 3 gouttes pour un indicateur).`,
  }),
  burette: () => ({
    titre:
      "Verser doucement la solution titrante jusqu'au changement de couleur",
    indice:
      "Ouvrez le robinet, surveillez la teinte et la sonde, fermez au virage, puis « Marquer l'équivalence ».",
  }),
};

export default function ChemLabSimulator({
  tentativeId,
  tpKey,
  onSaveResult,
  selectedReagentKeys,
  selectedEquipmentNames,
}) {
  const elsRef = useRef({});
  const onSaveResultRef = useRef(onSaveResult);
  useEffect(() => {
    onSaveResultRef.current = onSaveResult;
  }, [onSaveResult]);

  const setEl = (name) => (el) => {
    elsRef.current[name] = el;
  };

  // Signatures stables : évitent de recréer la scène 3D à chaque rendu du parent
  const reagentsSig = (selectedReagentKeys || []).join(",");
  const equipSig = (selectedEquipmentNames || []).join(",");

  useEffect(() => {
    if (!tpKey || !TPS[tpKey]) {
      console.error("Invalid tpKey:", tpKey);
      console.error("Available TPS keys:", Object.keys(TPS));
      return;
    }

    ALL_LIQUID_COLUMNS.length = 0;
    const els = elsRef.current;

    /* -------- éléments DOM -------- */
    const container = els.sceneContainer;
    const tipEl = els.crosshairTip;
    const pipetteHudEl = els.pipetteHud;
    const pipetteHudHintEl = els.pipetteHudHint;
    const pipetteHudVolEl = els.pipetteHudVol;
    const pipetteHudBarEl = els.pipetteHudBar;
    const tpSelect = els.tpSelect;
    const leftPanelEl = els.leftPanel;
    const rightPanelEl = els.rightPanel;
    const panelBackdrop = els.panelBackdrop;
    const stepsListEl = els.stepsList;
    const reagentShelfEl = els.reagentShelf;
    const tpDescEl = els.tpDesc;
    const tpBadgeEl = els.tpBadge;
    const gBuretteEl = els.gBurette;
    const gDeliveredEl = els.gDelivered;
    const sensorNameEl = els.sensorName;
    const sensorBadgeEl = els.sensorBadge;
    const sensorValEl = els.sensorVal;
    const sensorUnitEl = els.sensorUnit;
    const phCanvasEl = els.phCanvas;
    const btnValveEl = els.btnValve;
    const valveLabelEl = els.valveLabel;
    const rateSliderEl = els.rateSlider;
    const rateLabelEl = els.rateLabel;
    const btnMarkEqEl = els.btnMarkEq;
    const btnNewEssaiEl = els.btnNewEssai;
    const btnValidateEl = els.btnValidate;
    const resultsBodyEl = els.resultsBody;
    const colorHintEl = els.colorHint;
    const toastAreaEl = els.toastArea;
    const modalOverlayEl = els.modalOverlay;
    const modalTPEl = els.modalTP;
    const modalScoreEl = els.modalScore;
    const modalVerdictEl = els.modalVerdict;
    const modalDescEl = els.modalDesc;
    const btnAcceptEl = els.btnAccept;
    const btnRetryEl = els.btnRetry;
    const btnResetViewEl = els.btnResetView;
    const btnRestartTPEl = els.btnRestartTP;
    const btnToggleLeftEl = els.btnToggleLeft;
    const btnToggleRightEl = els.btnToggleRight;
    const labelsCheckboxEl = els.labelsCheckbox;
    const loadingOverlayEl = els.loadingOverlay;
    const btnFinishSelectionEl = els.btnFinishSelection;
    const btnViewBenchEl = els.btnViewBench;
    const btnViewShelfEl = els.btnViewShelf;
    const btnViewTitrageEl = els.btnViewTitrage;

    /* -------- état global mutable -------- */
    const state = {
      tpKey: null,
      tp: null,
      currentEq: 0,
      stepIndex: 0,
      steps: [],
      sampled: false,
      burette: 25,
      delivered: 0,
      burettePosMax: 25,
      valveOpen: false,
      dropAccumulator: 0,
      dropRate: 6,
      dropVolume: 0.2,
      flaskFraction: 0,
      flaskColor: new THREE.Color(0xffffff),
      essais: [],
      locked: false,
      finalScore: null,
      warnedNearEq: false,
      warnedEnd: false,
      sensorHistory: [],
    };

    /* Réactifs affichés = (choix de l'étudiant OU sélection du TP) + réactifs obligatoires du TP. */
    function getActiveKeys() {
      const tp = state.tp;
      const base =
        selectedReagentKeys && selectedReagentKeys.length > 0
          ? selectedReagentKeys
          : (state.tpKey
              ? TP_REAGENT_SELECTION[state.tpKey]?.reagentKeys
              : null) || null;

      if (!base) return null;

      const required = tp
        ? [
            tp.titrant,
            tp.analyte,
            ...(tp.extra || []).map((e) => e.key),
            ...(tp.indicators || []),
            tp.indicator,
          ].filter(Boolean)
        : [];

      return [...new Set([...base, ...required])];
    }

    /* -------- THREE.JS : SCÈNE -------- */
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const containerRect = container.getBoundingClientRect();
    renderer.setSize(containerRect.width || 1, containerRect.height || 1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a1120);
    scene.fog = new THREE.Fog(0x0a1120, 18, 40);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const envTexture = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04,
    ).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const BUR_X = -0.95;
    const BUR_Z = -0.25;

    const camera = new THREE.PerspectiveCamera(
      42,
      (containerRect.width || 1) / (containerRect.height || 1),
      0.1,
      100,
    );
    const DEFAULT_CAM_POS = new THREE.Vector3(0.5, 4.3, 7.8);
    const DEFAULT_CAM_TARGET = new THREE.Vector3(BUR_X + 0.35, 2.3, BUR_Z);
    camera.position.copy(DEFAULT_CAM_POS);

    const controls = new SimpleOrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_CAM_TARGET);
    controls.minDistance = 4;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.syncFromCamera();
    controls.enabled = false;
    controls.update();

    function flyCameraTo(posVec, targetVec, duration = 700) {
      const offset = posVec.clone().sub(targetVec);
      const sph = new THREE.Spherical().setFromVector3(offset);
      tween(
        controls.target,
        { x: targetVec.x, y: targetVec.y, z: targetVec.z },
        duration,
        easeInOutQuad,
      );
      tween(
        controls._spherical,
        { radius: sph.radius, phi: sph.phi, theta: sph.theta },
        duration,
        easeInOutQuad,
      );
    }

    scene.add(new THREE.HemisphereLight(0xb4d2ff, 0x161a24, 0.65));
    const key = new THREE.DirectionalLight(0xfff6ec, 1.8);
    key.position.set(6, 9, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 8;
    key.shadow.camera.bottom = -8;
    key.shadow.camera.far = 30;
    key.shadow.bias = -0.0015;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x9ecfff, 0.5);
    fill.position.set(-6, 4, -4);
    scene.add(fill);
    const rim = new THREE.PointLight(0x5eead4, 0.7, 14);
    rim.position.set(-2, 3.5, -3);
    scene.add(rim);

    const labSpot = new THREE.PointLight(0xffffff, 1.3, 9);
    labSpot.position.set(BUR_X, 4.2, BUR_Z);
    scene.add(labSpot);

    const liquidSpot = new THREE.SpotLight(
      0xffffff,
      2.8,
      12,
      Math.PI / 4,
      0.35,
      1,
    );
    liquidSpot.position.set(BUR_X, 4.6, BUR_Z + 2.2);
    scene.add(liquidSpot);

    const shelfSpot = new THREE.PointLight(0xf0f7ff, 0.85, 16);
    shelfSpot.position.set(0, 3.6, -2.5);
    scene.add(shelfSpot);

    /* ---------- paillasse ---------- */
    const benchGroup = new THREE.Group();
    scene.add(benchGroup);

    const benchTop = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.28, 7),
      new THREE.MeshPhysicalMaterial({
        color: 0x1c2436,
        roughness: 0.28,
        metalness: 0.15,
        clearcoat: 0.55,
        clearcoatRoughness: 0.25,
      }),
    );
    benchTop.position.set(0, -0.14, 0);
    benchTop.receiveShadow = true;
    benchGroup.add(benchTop);

    const benchBase = new THREE.Mesh(
      new THREE.BoxGeometry(16, 2.4, 7),
      new THREE.MeshStandardMaterial({ color: 0x0c1220, roughness: 0.9 }),
    );
    benchBase.position.set(0, -1.48, 0);
    benchGroup.add(benchBase);

    const gridHelper = new THREE.GridHelper(16, 32, 0x1c2c40, 0x121b2c);
    gridHelper.position.y = 0.001;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.25;
    benchGroup.add(gridHelper);

    /* ---------- STATIF + BURETTE ---------- */
    const standGroup = new THREE.Group();
    standGroup.position.set(BUR_X - 0.86, 0, BUR_Z);
    benchGroup.add(standGroup);

    const standBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.62, 0.12, 24),
      metalMaterial(0x2b3242),
    );
    standBase.position.y = 0.06;
    standBase.castShadow = true;
    standBase.receiveShadow = true;
    standGroup.add(standBase);

    const standRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 5.8, 16),
      metalMaterial(0x3a4152),
    );
    standRod.position.set(0, 2.9, 0);
    standRod.castShadow = true;
    standGroup.add(standRod);

    const clampArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.09, 0.14),
      metalMaterial(0x4a566b),
    );
    clampArm.position.set(0.45, 4.4, 0);
    clampArm.castShadow = true;
    standGroup.add(clampArm);
    const clampGrip = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.028, 10, 20),
      metalMaterial(0x5a6780),
    );
    clampGrip.position.set(0.86, 4.4, 0);
    clampGrip.rotation.x = Math.PI / 2;
    standGroup.add(clampGrip);

    const standLabel = makeLabelSprite("Statif", "support", 0.85);
    standLabel.position.set(0, 6.0, 0);
    standGroup.add(standLabel);

    const buretteGroup = new THREE.Group();
    buretteGroup.position.set(0.86, 0, 0);
    standGroup.add(buretteGroup);

    const BURETTE_LEN = 2.65,
      BURETTE_TOP_Y = 5.05,
      BURETTE_R = 0.16;
    const buretteGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(
        BURETTE_R,
        BURETTE_R,
        BURETTE_LEN,
        24,
        1,
        true,
      ),
      glassMaterial(0xf0f7ff),
    );
    buretteGlass.position.y = BURETTE_TOP_Y - BURETTE_LEN / 2;
    buretteGlass.renderOrder = 5;
    buretteGroup.add(buretteGlass);

    const buretteFunnel = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.28, 24, 1, true),
      glassMaterial(0xf0f7ff),
    );
    buretteFunnel.position.y = BURETTE_TOP_Y + 0.14;
    buretteFunnel.rotation.x = Math.PI;
    buretteGroup.add(buretteFunnel);

    const buretteLiquid = new LiquidColumn(
      BURETTE_R * 0.88,
      BURETTE_LEN,
      REAGENTS.naoh.color,
      BURETTE_TOP_Y - BURETTE_LEN,
      { invertedFill: true },
    );
    buretteGroup.add(buretteLiquid.mesh);

    const stopcockBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.22, 0.32),
      metalMaterial(0x8a95a8),
    );
    stopcockBody.position.y = BURETTE_TOP_Y - BURETTE_LEN - 0.13;
    buretteGroup.add(stopcockBody);
    const stopcockLever = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.58, 12),
      metalMaterial(0xd7dee8),
    );
    stopcockLever.position.set(0, BURETTE_TOP_Y - BURETTE_LEN - 0.13, 0);
    stopcockLever.rotation.z = Math.PI / 2; // horizontal = fermé
    buretteGroup.add(stopcockLever);
    const stopcockKnob = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0xe6483f,
        roughness: 0.35,
        metalness: 0.2,
      }),
    );
    stopcockKnob.position.y = 0.29;
    stopcockLever.add(stopcockKnob);
    const stopcockKnob2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 10),
      new THREE.MeshStandardMaterial({
        color: 0x9aaabb,
        roughness: 0.4,
        metalness: 0.3,
      }),
    );
    stopcockKnob2.position.y = -0.29;
    stopcockLever.add(stopcockKnob2);
    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.26, 16),
      glassMaterial(0xdfeeff),
    );
    tip.position.y = BURETTE_TOP_Y - BURETTE_LEN - 0.38;
    buretteGroup.add(tip);

    const burretteTipWorld = new THREE.Vector3();
    function updateTipWorld() {
      tip.getWorldPosition(burretteTipWorld);
      burretteTipWorld.y -= 0.05;
    }

    const gradTex = makeCanvasTexture(
      (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "rgba(7,12,20,0.62)";
        roundRect(ctx, w - 92, 2, 90, h - 4, 12);
        ctx.fill();
        ctx.strokeStyle = "rgba(148,178,214,0.35)";
        ctx.lineWidth = 2;
        roundRect(ctx, w - 92, 2, 90, h - 4, 12);
        ctx.stroke();
        ctx.strokeStyle = "#d7e6fb";
        ctx.fillStyle = "#eef4ff";
        ctx.font = '600 26px "IBM Plex Mono", monospace';
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        for (let i = 0; i <= 25; i++) {
          const y = 10 + (i / 25) * (h - 20);
          const long = i % 5 === 0;
          ctx.lineWidth = long ? 3.4 : 1.6;
          ctx.beginPath();
          ctx.moveTo(w - 40, y);
          ctx.lineTo(w - (long ? 74 : 58), y);
          ctx.stroke();
          if (long) ctx.fillText(String(i), w - 82, y);
        }
      },
      260,
      900,
    );
    const gradPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 2.65),
      new THREE.MeshBasicMaterial({ map: gradTex, transparent: true }),
    );
    gradPlane.position.set(-0.42, BURETTE_TOP_Y - BURETTE_LEN / 2, 0.05);
    buretteGroup.add(gradPlane);
    const buretteLabel = makeLabelSprite("Burette de Mohr", "25 mL", 0.9);
    buretteLabel.position.set(0, BURETTE_TOP_Y + 0.55, 0);
    buretteGroup.add(buretteLabel);

    /* ---------- PLAQUE / ERLENMEYER ---------- */
    const stirPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.6, 0.14, 28),
      ceramicMaterial(0xe9edf3),
    );
    stirPlate.position.set(BUR_X, 0.07, BUR_Z);
    stirPlate.castShadow = true;
    stirPlate.receiveShadow = true;
    benchGroup.add(stirPlate);
    const stirPlateBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.66, 0.18, 28),
      metalMaterial(0x232a38),
    );
    stirPlateBase.position.set(BUR_X, -0.02, BUR_Z);
    benchGroup.add(stirPlateBase);

    const flaskSlot = new THREE.Group();
    flaskSlot.position.set(BUR_X, 0.18, BUR_Z);
    benchGroup.add(flaskSlot);
    liquidSpot.target = flaskSlot;
    let flaskLabel = makeLabelSprite("Erlenmeyer", "—", 0.85);
    flaskLabel.position.set(0, 1.85, 0);
    flaskSlot.add(flaskLabel);

    const stirBarGroup = new THREE.Group();
    stirBarGroup.position.set(0, 0.045, 0);
    const stirBarMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.28, 16),
      new THREE.MeshStandardMaterial({
        color: 0xfcfdfd,
        roughness: 0.15,
        metalness: 0.05,
      }),
    );
    stirBarMesh.rotation.z = Math.PI / 2;
    stirBarMesh.renderOrder = 2;
    stirBarGroup.add(stirBarMesh);
    stirBarGroup.visible = false;
    flaskSlot.add(stirBarGroup);

    const bubbleGroup = new THREE.Group();
    const BUBBLE_COUNT = 32;
    const bubbleMeshes = [];
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      transmission: 0.9,
      roughness: 0.01,
      ior: 1.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
    });
    for (let b = 0; b < BUBBLE_COUNT; b++) {
      const bRad = 0.008 + Math.random() * 0.01;
      const bMesh = new THREE.Mesh(
        new THREE.SphereGeometry(bRad, 8, 8),
        bubbleMat,
      );
      bMesh.renderOrder = 3;
      const bData = {
        radius: 0.03 + Math.random() * 0.22,
        angle: Math.random() * Math.PI * 2,
        y: 0.04 + Math.random() * 0.42,
        speedY: 0.1 + Math.random() * 0.18,
        speedRot: 5.0 + Math.random() * 8.0,
        wobblePhase: Math.random() * 10,
      };
      bMesh.userData = bData;
      bMesh.position.set(
        Math.cos(bData.angle) * bData.radius,
        bData.y,
        Math.sin(bData.angle) * bData.radius,
      );
      bubbleGroup.add(bMesh);
      bubbleMeshes.push(bMesh);
    }
    bubbleGroup.visible = false;
    flaskSlot.add(bubbleGroup);

    function buildErlenmeyer() {
      const g = new THREE.Group();
      const pts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.48, 0.0),
        new THREE.Vector2(0.48, 0.06),
        new THREE.Vector2(0.28, 0.9),
        new THREE.Vector2(0.17, 1.18),
        new THREE.Vector2(0.17, 1.48),
        new THREE.Vector2(0.2, 1.52),
      ];
      const glass = new THREE.Mesh(
        new THREE.LatheGeometry(pts, 36),
        glassMaterial(0xf0f7ff),
      );
      glass.castShadow = false;
      glass.renderOrder = 5;
      g.add(glass);
      const liquid = new LiquidColumn(0.46, 0.78, 0xeaf5ff, 0.03, {
        isConical: true,
        radiusBottom: 0.46,
        radiusTop: 0.28,
      });
      g.add(liquid.mesh);
      g.userData.liquid = liquid;
      g.userData.maxFrac = 0.65;
      g.userData.type = "erlenmeyer";
      return g;
    }
    function buildBeaker() {
      const g = new THREE.Group();
      const outer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.36, 0.95, 32, 1, true),
        glassMaterial(0xf0f7ff),
      );
      outer.position.y = 0.48;
      outer.renderOrder = 5;
      g.add(outer);
      const bottom = new THREE.Mesh(
        new THREE.CircleGeometry(0.36, 32),
        glassMaterial(0xf0f7ff),
      );
      bottom.rotation.x = -Math.PI / 2;
      bottom.position.y = 0.01;
      bottom.renderOrder = 5;
      g.add(bottom);
      const liquid = new LiquidColumn(0.36, 0.88, 0xeaf5ff, 0.03);
      g.add(liquid.mesh);
      g.userData.liquid = liquid;
      g.userData.maxFrac = 0.72;
      g.userData.type = "beaker";
      return g;
    }
    let reactionVessel = buildErlenmeyer();
    flaskSlot.add(reactionVessel);

    function rebuildVessel(kind) {
      if (reactionVessel) {
        if (reactionVessel.userData.liquid) {
          const idx = ALL_LIQUID_COLUMNS.indexOf(
            reactionVessel.userData.liquid,
          );
          if (idx !== -1) ALL_LIQUID_COLUMNS.splice(idx, 1);
          reactionVessel.userData.liquid.dispose &&
            reactionVessel.userData.liquid.dispose();
        }
        flaskSlot.remove(reactionVessel);
      }
      reactionVessel = kind === "beaker" ? buildBeaker() : buildErlenmeyer();
      flaskSlot.add(reactionVessel);
      flaskLabel.position.set(0, kind === "beaker" ? 1.25 : 1.85, 0);
    }

    /* ---------- PIPETTE ---------- */
    const pipetteGroup = new THREE.Group();
    const PIPETTE_REST = new THREE.Vector3(2.3, 1.3, 0.2);
    const PIPETTE_TIP = 1.22; // distance origine → pointe
    pipetteGroup.position.copy(PIPETTE_REST);
    benchGroup.add(pipetteGroup);

    const pipetteTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 2.0, 14),
      glassMaterial(0xdfeeff),
    );
    pipetteTube.renderOrder = 5;
    pipetteGroup.add(pipetteTube);
    const pipetteTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.22, 14),
      glassMaterial(0xdfeeff),
    );
    pipetteTip.position.y = -1.11;
    pipetteTip.renderOrder = 5;
    pipetteGroup.add(pipetteTip);
    const pipetteBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x2c3646, roughness: 0.5 }),
    );
    pipetteBulb.position.y = 1.12;
    pipetteGroup.add(pipetteBulb);
    const pipetteLiquid = new LiquidColumn(0.038, 1.8, 0xffffff, -0.9);
    pipetteGroup.add(pipetteLiquid.mesh);
    pipetteLiquid.setFraction(0.001);
    const pipetteLabel = makeLabelSprite("Pipette", "graduée", 0.75);
    pipetteLabel.position.set(0, 1.55, 0);
    pipetteGroup.add(pipetteLabel);
    pipetteGroup.rotation.z = 0.18;

    /* ---------- FLACONS ---------- */
    const shelfGroup = new THREE.Group();
    benchGroup.add(shelfGroup);
    const bottleMeshes = {};

    function buildBottle(hex) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.34, 0.82, 28),
        glassMaterial(0xf0f7ff),
      );
      body.position.y = 0.47;
      body.renderOrder = 5;
      g.add(body);
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.15, 0.3, 20),
        glassMaterial(0xf0f7ff),
      );
      neck.position.y = 1.0;
      neck.renderOrder = 5;
      g.add(neck);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.115, 0.115, 0.18, 20),
        new THREE.MeshStandardMaterial({
          color: 0x24344a,
          roughness: 0.4,
          metalness: 0.1,
        }),
      );
      cap.position.y = 1.2;
      g.add(cap);
      const liquid = new LiquidColumn(0.3, 0.7, hex, 0.09);
      liquid.setFraction(0.68);
      liquid.disturb(0.35);
      g.add(liquid.mesh);
      g.userData.liquid = liquid;
      return g;
    }

    const shelfPositions = [];
    {
      const n = SHELF_ORDER.length;
      const FRONT_Z = -1.8;
      const BACK_Z = -2.55;
      const frontCount = 11;
      const backCount = n - frontCount;
      const frontSpan = 13.0;
      const backSpan = 12.0;
      for (let i = 0; i < frontCount; i++) {
        const x = -frontSpan / 2 + (frontSpan / (frontCount - 1)) * i;
        shelfPositions.push(new THREE.Vector3(x, 0, FRONT_Z));
      }
      for (let i = 0; i < backCount; i++) {
        const x = -backSpan / 2 + (backSpan / Math.max(1, backCount - 1)) * i;
        shelfPositions.push(new THREE.Vector3(x, 0, BACK_Z));
      }
    }

    SHELF_ORDER.forEach((skey, i) => {
      const info = REAGENTS[skey];
      const bottle = buildBottle(info.color);
      bottle.position.copy(shelfPositions[i] || new THREE.Vector3(0, 0, -2));
      bottle.userData.key = skey;
      bottle.userData.baseY = 0;
      bottle.userData.baseRotZ = 0;
      bottle.userData.origPos = bottle.position.clone();
      bottle.userData.origRot = bottle.rotation.clone();
      bottle.visible = false;
      const label = makeLabelSprite(
        info.name,
        info.formula.length > 16
          ? info.formula.slice(0, 15) + "…"
          : info.formula,
        0.82,
      );
      label.position.set(0, 1.75, 0);
      label.userData.bottleKey = skey;
      label.visible = false;
      bottle.add(label);
      shelfGroup.add(bottle);
      bottleMeshes[skey] = bottle;
    });

    // Affiche les flacons utiles, bien espacés
    function updateVisibleBottles(tp) {
      const activeKeys = getActiveKeys();
      const visibleKeys = activeKeys
        ? SHELF_ORDER.filter((k) => activeKeys.includes(k))
        : SHELF_ORDER;

      const computeVisiblePositions = (keys) => {
        const n = keys.length;
        if (n === 0) return {};
        const positions = {};
        if (n <= 4) {
          const spanX = Math.max(n * 1.3, 2.0);
          keys.forEach((k, i) => {
            const x = n === 1 ? 0 : -spanX / 2 + (spanX / (n - 1)) * i;
            positions[k] = new THREE.Vector3(x, 0, -1.4);
          });
        } else if (n <= 14) {
          const mid = Math.ceil(n / 2);
          const front = keys.slice(0, mid);
          const back = keys.slice(mid);
          const spanF = Math.min(front.length * 1.35, 12.0);
          const spanB = Math.min(back.length * 1.35, 11.0);
          front.forEach((k, i) => {
            const x =
              front.length === 1
                ? 0
                : -spanF / 2 + (spanF / (front.length - 1)) * i;
            positions[k] = new THREE.Vector3(x, 0, -1.5);
          });
          back.forEach((k, i) => {
            const x =
              back.length === 1
                ? 0
                : -spanB / 2 + (spanB / (back.length - 1)) * i;
            positions[k] = new THREE.Vector3(x, 0, -2.4);
          });
        } else {
          keys.forEach((k) => {
            const idx = SHELF_ORDER.indexOf(k);
            if (idx !== -1) positions[k] = shelfPositions[idx];
          });
        }
        return positions;
      };

      const newPositions = computeVisiblePositions(visibleKeys);

      SHELF_ORDER.forEach((skey) => {
        if (!bottleMeshes[skey]) return;
        const visible = !activeKeys || activeKeys.includes(skey);
        bottleMeshes[skey].visible = visible;
        if (visible && newPositions[skey]) {
          bottleMeshes[skey].position.copy(newPositions[skey]);
          bottleMeshes[skey].userData.origPos = newPositions[skey].clone();
          bottleMeshes[skey].userData.origRot =
            bottleMeshes[skey].rotation.clone();
        }
        bottleMeshes[skey].children.forEach((child) => {
          if (child.isSprite) child.visible = visible;
        });
      });

      shelfBoard.visible = true;
      shelfLabel.visible = true;
    }

    // Matériel : l'essentiel est toujours visible, le reste est filtré
    function updateVisibleEquipment(tp) {
      if (!tp) return;

      const currentKey = state.tpKey || "";
      const hasEquipFilter =
        selectedEquipmentNames && selectedEquipmentNames.length > 0;
      const tpEquipKeys =
        TP_REAGENT_SELECTION[currentKey]?.equipmentKeys ?? null;

      function isVisible(keywords) {
        if (hasEquipFilter) {
          const names = selectedEquipmentNames.map(norm);
          return keywords.some((kw) => names.some((n) => n.includes(norm(kw))));
        }
        if (tpEquipKeys) return keywords.some((kw) => tpEquipKeys.includes(kw));
        return true;
      }

      const showBalance = isVisible(["balance"]);
      const showCylinder = isVisible(["cylinder", "eprouvette"]);
      const showFunnel = isVisible(["funnel", "entonnoir"]);

      buretteGroup.visible = true;
      standGroup.visible = true;
      flaskSlot.visible = true;
      flaskLabel.visible = true;
      pipetteGroup.visible = true;

      deco.children.forEach((child) => {
        if (child.userData?.isBalance) {
          child.visible = showBalance;
          child.children.forEach((c) => {
            if (c.isSprite) c.visible = showBalance;
          });
        }
        if (child.userData?.isCylinder) {
          child.visible = showCylinder;
          child.children.forEach((c) => {
            if (c.isSprite) c.visible = showCylinder;
          });
        }
        if (child.userData?.isFunnel) {
          child.visible = showFunnel;
          child.children.forEach((c) => {
            if (c.isSprite) c.visible = showFunnel;
          });
        }
      });

      shelfBoard.visible = true;
      shelfLabel.visible = true;
      deco.visible = true;
    }

    const shelfBoard = new THREE.Mesh(
      new THREE.BoxGeometry(15.5, 1.8, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x0c1424, roughness: 0.9 }),
    );
    shelfBoard.position.set(0, 0.7, -2.95);
    benchGroup.add(shelfBoard);
    const shelfLabel = makeLabelSprite(
      "Paillasse des réactifs",
      "inventaire complet",
      1.1,
    );
    shelfLabel.position.set(0, 1.95, -2.95);
    benchGroup.add(shelfLabel);

    /* ---------- ARMOIRE DE RANGEMENT (fond du labo) ---------- */
    const cabinet = new THREE.Group();
    cabinet.position.set(0, 0, -3.25);
    benchGroup.add(cabinet);
    const cabMat = new THREE.MeshStandardMaterial({
      color: 0x14202f,
      roughness: 0.6,
      metalness: 0.3,
    });
    const cabAccent = new THREE.MeshStandardMaterial({
      color: 0x1c8f7d,
      roughness: 0.4,
      metalness: 0.4,
    });

    [-7.8, 7.8].forEach((x) => {
      const side = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 5.4, 0.5),
        cabMat,
      );
      side.position.set(x, 2.7, 0);
      cabinet.add(side);
    });
    const cabBack = new THREE.Mesh(
      new THREE.BoxGeometry(15.6, 5.4, 0.08),
      cabMat,
    );
    cabBack.position.set(0, 2.7, -0.25);
    cabinet.add(cabBack);

    [2.5, 3.7, 4.9].forEach((y) => {
      const shelf = new THREE.Mesh(
        new THREE.BoxGeometry(15.6, 0.08, 0.5),
        cabAccent,
      );
      shelf.position.set(0, y, 0);
      cabinet.add(shelf);
    });

    for (let i = 0; i < 14; i++) {
      const h = 0.35 + (i % 3) * 0.12;
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.18, h, 14),
        glassMaterial(0xdfeeff),
      );
      jar.position.set(-6.8 + i * 1.0, 2.54 + h / 2, 0);
      jar.renderOrder = 5;
      cabinet.add(jar);
    }

    [
      ["Verrerie & instruments", -4.8, 3.2],
      ["Indicateurs & colorants", 0, 3.2],
      ["Mesures & accessoires", 4.8, 3.2],
      ["Produits chimiques", -4.8, 4.4],
      ["Volatils / inflammables", 4.8, 4.4],
    ].forEach(([txt, x, y]) => {
      const s = makeLabelSprite(txt, "", 0.6);
      s.position.set(x, y, 0.3);
      cabinet.add(s);
    });

    /* ---------- MATÉRIEL DÉCORATIF ---------- */
    const deco = new THREE.Group();
    deco.position.set(3.6, 0, 1.6);
    benchGroup.add(deco);

    const balanceBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.28, 0.9),
      metalMaterial(0x232a38),
    );
    balanceBase.position.y = 0.14;
    balanceBase.castShadow = true;
    balanceBase.receiveShadow = true;
    balanceBase.userData.isBalance = true;
    deco.add(balanceBase);
    const balancePlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.04, 24),
      metalMaterial(0xd8dee7),
    );
    balancePlate.position.y = 0.3;
    balancePlate.userData.isBalance = true;
    deco.add(balancePlate);
    const balanceScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.16, 0.03),
      new THREE.MeshBasicMaterial({
        map: makeCanvasTexture(
          (ctx, w, h) => {
            ctx.fillStyle = "#04140f";
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = "#37e8c6";
            ctx.font = '700 46px "IBM Plex Mono", monospace';
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("0.0000 g", w / 2, h / 2);
          },
          260,
          90,
        ),
      }),
    );
    balanceScreen.position.set(0, 0.42, 0.42);
    balanceScreen.userData.isBalance = true;
    deco.add(balanceScreen);
    const balanceLabel = makeLabelSprite("Balance", "1/10000", 0.7);
    balanceLabel.position.set(0, 0.95, 0);
    balanceLabel.userData.isBalance = true;
    deco.add(balanceLabel);

    const cylBeaker = new THREE.Group();
    cylBeaker.position.set(1.15, 0, 0.15);
    cylBeaker.userData.isCylinder = true;
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.16, 0.9, 16, 1, true),
      glassMaterial(0xdfeeff),
    );
    cyl.position.y = 0.46;
    cyl.renderOrder = 5;
    cyl.userData.isCylinder = true;
    cylBeaker.add(cyl);
    const cylLiquid = new LiquidColumn(0.15, 0.85, 0xdfe9ff, 0.03);
    cylLiquid.setFraction(0.4);
    cylBeaker.add(cylLiquid.mesh);
    const cylLabel = makeLabelSprite("Éprouvette", "graduée", 0.6);
    cylLabel.position.set(0, 1.1, 0);
    cylLabel.userData.isCylinder = true;
    cylBeaker.add(cylLabel);
    deco.add(cylBeaker);

    const funnelGroup = new THREE.Group();
    funnelGroup.position.set(-1.1, 0, 0.1);
    funnelGroup.userData.isFunnel = true;
    const funnel = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.5, 20, 1, true),
      glassMaterial(0xdfeeff),
    );
    funnel.position.y = 1.0;
    funnel.renderOrder = 5;
    funnel.userData.isFunnel = true;
    funnelGroup.add(funnel);
    const funnelStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.35, 10),
      glassMaterial(0xdfeeff),
    );
    funnelStem.position.y = 0.6;
    funnelStem.renderOrder = 5;
    funnelStem.userData.isFunnel = true;
    funnelGroup.add(funnelStem);
    const funnelLabel = makeLabelSprite("Entonnoir", "", 0.6);
    funnelLabel.position.set(0, 1.35, 0);
    funnelLabel.userData.isFunnel = true;
    funnelGroup.add(funnelLabel);
    deco.add(funnelGroup);

    /* ---------- INTERACTIONS ---------- */
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    function updatePointerFromEvent(e) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    function getInteractiveList() {
      return Object.values(bottleMeshes).filter((b) => b.visible);
    }

    function onPointerMove(e) {
      updatePointerFromEvent(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(getInteractiveList(), true);
      if (hits.length) {
        let obj = hits[0].object;
        while (obj && !obj.userData.key) obj = obj.parent;
        if (obj) {
          const info = REAGENTS[obj.userData.key];
          tipEl.style.display = "block";
          tipEl.style.left = e.clientX + 14 + "px";
          tipEl.style.top = e.clientY + 10 + "px";
          tipEl.innerHTML = `<b>${info.name}</b> — ${info.formula}`;
          document.body.style.cursor = "pointer";
          return;
        }
      }
      tipEl.style.display = "none";
      document.body.style.cursor = "default";
    }

    let clickCandidate = null;
    function onSceneClickStart(e) {
      clickCandidate = { x: e.clientX, y: e.clientY, t: performance.now() };
    }
    function onSceneClickEnd(e) {
      if (!clickCandidate) return;
      if (e.target !== renderer.domElement) {
        clickCandidate = null;
        return;
      }
      const dx = e.clientX - clickCandidate.x;
      const dy = e.clientY - clickCandidate.y;
      const dt = performance.now() - clickCandidate.t;
      clickCandidate = null;
      if (Math.hypot(dx, dy) > 15 || dt > 1200) return;

      updatePointerFromEvent(e);
      raycaster.setFromCamera(pointer, camera);

      const stopcockHits = raycaster.intersectObjects(
        [stopcockBody, stopcockLever, stopcockKnob, tip],
        true,
      );
      if (stopcockHits.length) {
        onValveClick();
        return;
      }

      const hits = raycaster.intersectObjects(getInteractiveList(), true);
      if (!hits.length) return;
      let obj = hits[0].object;
      while (obj && !obj.userData.key) obj = obj.parent;
      if (!obj) return;
      handleBottleClick(obj.userData.key, obj);
    }

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onSceneClickStart);
    window.addEventListener("pointerup", onSceneClickEnd);

    /* ---------- MENU DES TP ---------- */
    tpSelect.innerHTML = "";
    Object.entries(TP_GROUPS).forEach(([groupKey, group]) => {
      const optgroup = document.createElement("optgroup");
      optgroup.label = group.label;
      Object.entries(group.variants).forEach(([variantKey, variant]) => {
        const opt = document.createElement("option");
        opt.value = variantKey;
        opt.textContent = variant.label;
        if (variantKey === group.defaultVariant) opt.textContent += " (défaut)";
        optgroup.appendChild(opt);
      });
      tpSelect.appendChild(optgroup);
    });

    /* ---------- COULEUR DE LA SOLUTION ---------- */
    function computeFlaskColor(tp, ratio) {
      if (tp.titrant === "kmno4") {
        if (ratio < 0.5) {
          return new THREE.Color(0x8ad4a0).lerp(
            new THREE.Color(0xd8f0e0),
            smoothstep(ratio, 0, 0.5),
          );
        } else if (ratio < tp.tStart) {
          return new THREE.Color(0xd8f0e0).lerp(
            new THREE.Color(0xf5f0e0),
            smoothstep(ratio, 0.5, tp.tStart),
          );
        } else if (ratio < tp.tEnd) {
          return new THREE.Color(0xf5f0e0).lerp(
            new THREE.Color(0xd070e0),
            smoothstep(ratio, tp.tStart, tp.tEnd),
          );
        }
        return new THREE.Color(0xd070e0);
      }

      if (tp.titrant === "na2s2o3") {
        if (ratio < 0.6) {
          return new THREE.Color(tp.before).lerp(
            new THREE.Color(0x704020),
            smoothstep(ratio, 0, 0.6),
          );
        } else if (ratio < 0.85) {
          return new THREE.Color(0x704020).lerp(
            new THREE.Color(0x1a1a6e),
            smoothstep(ratio, 0.6, 0.85),
          );
        } else if (ratio < tp.tStart) {
          return new THREE.Color(0x1a1a6e).lerp(
            new THREE.Color(0x8090c0),
            smoothstep(ratio, 0.85, tp.tStart),
          );
        } else if (ratio < tp.tEnd) {
          return new THREE.Color(0x8090c0).lerp(
            new THREE.Color(tp.after),
            smoothstep(ratio, tp.tStart, tp.tEnd),
          );
        }
        return new THREE.Color(tp.after);
      }

      if (tp.analyte === "k2cr2o7") {
        if (ratio < tp.tStart) {
          return new THREE.Color(0x8855cc).lerp(
            new THREE.Color(0x5535a8),
            smoothstep(ratio, 0, tp.tStart),
          );
        } else if (ratio < tp.tEnd) {
          return new THREE.Color(0x5535a8).lerp(
            new THREE.Color(tp.after),
            smoothstep(ratio, tp.tStart, tp.tEnd),
          );
        }
        return new THREE.Color(tp.after);
      }

      const c1 = new THREE.Color(tp.before);
      const c2 = new THREE.Color(tp.after);
      return c1.clone().lerp(c2, smoothstep(ratio, tp.tStart, tp.tEnd));
    }

    /* ---------- ÉTAPES DU PROTOCOLE ---------- */
    function buildSteps(tp) {
      const steps = [];
      steps.push({
        id: "fill_burette",
        title: "Remplir la burette avec le titrant",
        key: tp.titrant,
        kind: "fill_burette",
      });
      steps.push({
        id: "sample",
        title: "Prélever l'échantillon à la pipette",
        key: tp.analyte,
        kind: "pipette",
      });
      (tp.extra || []).forEach((ex) => {
        steps.push({
          id: "extra:" + ex.key,
          title: ex.label,
          key: ex.key,
          kind: "pour",
        });
      });
      if (tp.indicators && tp.indicators.length) {
        tp.indicators.forEach((indKey, idx) => {
          steps.push({
            id: "indicator:" + indKey,
            title: `Ajouter l'indicateur coloré n°${idx + 1}`,
            key: indKey,
            kind: "pour",
          });
        });
      } else if (tp.indicator) {
        steps.push({
          id: "indicator",
          title: "Ajouter l'indicateur coloré",
          key: tp.indicator,
          kind: "pour",
        });
      }
      steps.push({
        id: "titrate",
        title: "Titrer : ouvrir le robinet, s'arrêter au virage",
        key: null,
        kind: "burette",
      });
      return steps;
    }

    function renderShelf() {
      reagentShelfEl.innerHTML = "";
      const activeKeys = getActiveKeys();
      const keysToShow = activeKeys
        ? SHELF_ORDER.filter((k) => activeKeys.includes(k))
        : SHELF_ORDER;

      keysToShow.forEach((skey) => {
        const info = REAGENTS[skey];
        const row = document.createElement("div");
        row.className = "reagent-row";
        row.innerHTML = `<div class="swatch" style="background:#${info.color.toString(16).padStart(6, "0")}"></div>
      <div class="rt"><b>${info.name}</b><span>${info.formula}</span></div>`;
        row.addEventListener("click", () => {
          handleBottleClick(skey, bottleMeshes[skey]);
        });
        reagentShelfEl.appendChild(row);
      });
    }

    /* Panneau Protocole pas à pas */
    function renderSteps() {
      const total = state.steps.length;
      const cur = state.steps[state.stepIndex];
      let html = `<div style="font-size:11px;color:var(--ink-dim);margin-bottom:8px">${Math.min(state.stepIndex + 1, total)} / ${total} étapes</div>
        <div style="height:4px;background:rgba(148,178,214,.2);border-radius:3px;margin-bottom:10px">
          <div style="height:100%;width:${(state.stepIndex / total) * 100}%;background:var(--teal);border-radius:3px"></div></div>`;

      if (cur) {
        const kind =
          cur.kind === "fill_burette"
            ? "fill_burette"
            : cur.kind === "pipette"
              ? "sample"
              : cur.kind === "pour"
                ? "pour"
                : "burette";
        const h = STEP_HELP[kind](state.tp, cur);
        html += `<div style="border:1px solid rgba(55,232,198,.45);background:rgba(55,232,198,.07);border-radius:12px;padding:12px;margin-bottom:10px">
          <div style="font-size:10px;color:var(--teal);font-family:var(--mono)">ÉTAPE ${state.stepIndex + 1} / ${total}</div>
          <div style="font-weight:600;font-size:13px;margin:4px 0">${h.titre}</div>
          <div style="font-size:11.5px;color:var(--ink-dim);border-left:2px solid var(--teal);padding-left:8px">${h.indice}</div>
          ${cur.key ? `<button id="btnDoForMe" class="btn" style="margin-top:10px">Faire ce geste pour moi</button>` : ""}
        </div>`;
      }

      html += state.steps
        .map((s, i) => {
          const done = i < state.stepIndex;
          return `<div class="step${done ? " done" : ""}" style="padding:5px 8px;margin-bottom:2px">
          <div class="num">${done ? "✓" : i + 1}</div><div class="txt"><b style="font-weight:${i === state.stepIndex ? 700 : 500};margin:0">${s.title}</b></div></div>`;
        })
        .join("");

      stepsListEl.innerHTML = html;
      const btn = stepsListEl.querySelector("#btnDoForMe");
      if (btn && cur?.key)
        btn.addEventListener("click", () =>
          handleBottleClick(cur.key, bottleMeshes[cur.key]),
        );
    }

    function pushToast(msg, type = "") {
      const el = document.createElement("div");
      el.className = "toast " + type;
      el.textContent = msg;
      toastAreaEl.appendChild(el);
      setTimeout(() => {
        el.style.opacity = "0";
        el.style.transition = "opacity .4s";
        setTimeout(() => el.remove(), 400);
      }, 2600);
    }

    /* ---------- PIPETTE : "maintenir pour remplir" ---------- */
    let animating = false;
    let holdingBulb = false;
    let pipetteFlow = null;
    const PIPETTE_FILL_SECONDS = 2.4;
    const hudProjectVec = new THREE.Vector3();

    function showPipetteHud(hintText) {
      pipetteHudHintEl.textContent = hintText;
      pipetteHudEl.style.display = "flex";
    }
    function hidePipetteHud() {
      pipetteHudEl.style.display = "none";
    }
    function updatePipetteHudPosition() {
      if (pipetteHudEl.style.display === "none") return;
      pipetteBulb.getWorldPosition(hudProjectVec);
      hudProjectVec.project(camera);
      const rect = renderer.domElement.getBoundingClientRect();
      const x = rect.left + (hudProjectVec.x * 0.5 + 0.5) * rect.width;
      const y = rect.top + (-hudProjectVec.y * 0.5 + 0.5) * rect.height - 42;
      pipetteHudEl.style.left = x + "px";
      pipetteHudEl.style.top = y + "px";
    }
    function updatePipetteHudVolume(cm3, maxCm3) {
      pipetteHudVolEl.innerHTML =
        cm3.toFixed(1) + `<small>/${maxCm3.toFixed(1)} cm³</small>`;
      pipetteHudBarEl.style.width =
        Math.max(0, Math.min(100, (cm3 / maxCm3) * 100)) + "%";
    }
    function pulseBulb(active) {
      pipetteBulb.material.emissive =
        pipetteBulb.material.emissive || new THREE.Color(0);
      pipetteBulb.material.emissive.set(active ? 0x37e8c6 : 0x000000);
      pipetteBulb.material.emissiveIntensity = active ? 0.55 : 0;
    }

    function bulbHitTest(e) {
      updatePointerFromEvent(e);
      raycaster.setFromCamera(pointer, camera);
      return (
        raycaster.intersectObjects([pipetteBulb, pipetteGroup], true).length > 0
      );
    }
    const onBulbPointerDown = (e) => {
      if (!pipetteFlow) return;
      if (pipetteFlow.phase !== "fill" && pipetteFlow.phase !== "pour") return;
      if (!bulbHitTest(e)) return;
      holdingBulb = true;
      controls.enabled = false;
      pipetteBulb.scale.setScalar(0.88);
    };
    renderer.domElement.addEventListener("pointerdown", onBulbPointerDown);

    const onHudPointerDown = (e) => {
      if (!pipetteFlow) return;
      if (pipetteFlow.phase !== "fill" && pipetteFlow.phase !== "pour") return;
      e.preventDefault();
      holdingBulb = true;
      controls.enabled = false;
      pipetteBulb.scale.setScalar(0.88);
    };
    if (pipetteHudEl)
      pipetteHudEl.addEventListener("pointerdown", onHudPointerDown);

    function releaseBulb() {
      if (!holdingBulb) return;
      holdingBulb = false;
      controls.enabled = false;
      pipetteBulb.scale.setScalar(1);
    }
    window.addEventListener("pointerup", releaseBulb);
    window.addEventListener("pointercancel", releaseBulb);
    window.addEventListener("blur", releaseBulb);

    function updatePipetteFlow(dt) {
      if (!pipetteFlow) return;
      updatePipetteHudPosition();
      const maxCm3 = state.tp ? state.tp.VA : 10;

      if (pipetteFlow.phase === "fill") {
        if (holdingBulb) {
          pipetteFlow.amount = Math.min(
            1,
            pipetteFlow.amount + dt / PIPETTE_FILL_SECONDS,
          );
          pipetteLiquid.setFraction(0.02 + pipetteFlow.amount * 0.92);
          updatePipetteHudVolume(pipetteFlow.amount * maxCm3, maxCm3);
          if (pipetteFlow.amount >= 1) completeFill();
        }
      } else if (pipetteFlow.phase === "pour") {
        if (holdingBulb) {
          const before = pipetteFlow.amount;
          pipetteFlow.amount = Math.max(
            0,
            pipetteFlow.amount - dt / PIPETTE_FILL_SECONDS,
          );
          const poured = before - pipetteFlow.amount;
          pipetteLiquid.setFraction(0.02 + pipetteFlow.amount * 0.92);
          growFlaskFromPipette(poured, REAGENTS[pipetteFlow.key].color);
          updatePipetteHudVolume(pipetteFlow.amount * maxCm3, maxCm3);
          if (pipetteFlow.amount <= 0.001) completePour();
        }
      }
    }

    function growFlaskFromPipette(pouredFrac, hexColor) {
      const target = Math.min(
        state.tp ? reactionVessel.userData.maxFrac * 0.55 : 0.3,
        reactionVessel.userData.maxFrac,
      );
      state.flaskFraction = Math.min(
        target,
        (state.flaskFraction || 0) + pouredFrac * target,
      );
      reactionVessel.userData.liquid.setFraction(
        Math.max(0.05, state.flaskFraction),
      );
      reactionVessel.userData.liquid.setColor(hexColor);
      reactionVessel.userData.liquid.disturb(0.25);
      if (!pipetteFlow.labelUpdated) {
        flaskLabel = updateFlaskLabel();
        pipetteFlow.labelUpdated = true;
      }
    }

    // Trajet : monter, se redresser, se placer au-dessus du flacon, descendre dans le liquide
    function beginPipetteSample(bottleMesh) {
      animating = true;
      holdingBulb = false;
      pipetteFlow = {
        phase: "traveling",
        bottleMesh,
        key: bottleMesh.userData.key,
        amount: 0,
        labelUpdated: false,
      };
      const bw = new THREE.Vector3();
      bottleMesh.getWorldPosition(bw);
      pipetteFlow.above = { x: bw.x, y: 3.3, z: bw.z };

      tween(pipetteGroup.rotation, { z: 0 }, 450);
      tween(pipetteGroup.position, { y: 3.3 }, 450, easeInOutQuad, () => {
        tween(
          pipetteGroup.position,
          { x: bw.x, z: bw.z },
          650,
          easeInOutQuad,
          () => {
            tween(
              pipetteGroup.position,
              { y: 0.45 + PIPETTE_TIP },
              550,
              easeInOutQuad,
              () => {
                pipetteLiquid.setColor(REAGENTS[bottleMesh.userData.key].color);
                animating = false;
                pipetteFlow.phase = "fill";
                showPipetteHud("🖱️ Maintenez le bouton ● pour prélever");
                pulseBulb(true);
              },
            );
          },
        );
      });
    }

    // Trajet : remonter, s'incliner, passer sous le robinet, entrer dans le col par le côté
    function completeFill() {
      animating = true;
      pipetteFlow.phase = "traveling";
      pulseBulb(false);
      hidePipetteHud();

      const fw = new THREE.Vector3();
      flaskSlot.getWorldPosition(fw);
      const TH = -0.7;
      const sideX = fw.x + 1.6;
      const pourX = fw.x + 0.1 - PIPETTE_TIP * Math.sin(TH);
      const slideY = 1.78 + PIPETTE_TIP * Math.cos(TH);
      const pourY = 1.6 + PIPETTE_TIP * Math.cos(TH);
      pipetteFlow.pour = { sideX, slideY, fz: fw.z };

      tween(pipetteGroup.position, { y: 3.3 }, 450, easeInOutQuad, () => {
        tween(pipetteGroup.rotation, { z: TH }, 500);
        tween(
          pipetteGroup.position,
          { x: sideX, z: fw.z },
          700,
          easeInOutQuad,
          () => {
            tween(
              pipetteGroup.position,
              { y: slideY },
              500,
              easeInOutQuad,
              () => {
                tween(
                  pipetteGroup.position,
                  { x: pourX },
                  600,
                  easeInOutQuad,
                  () => {
                    tween(
                      pipetteGroup.position,
                      { y: pourY },
                      350,
                      easeInOutQuad,
                      () => {
                        animating = false;
                        pipetteFlow.phase = "pour";
                        showPipetteHud("🖱️ Maintenez le bouton ● pour verser");
                        pulseBulb(true);
                      },
                    );
                  },
                );
              },
            );
          },
        );
      });
    }

    function completePour() {
      animating = true;
      pipetteFlow.phase = "traveling";
      pulseBulb(false);
      hidePipetteHud();
      const p = pipetteFlow.pour;

      tween(pipetteGroup.position, { y: p.slideY }, 350, easeInOutQuad, () => {
        tween(pipetteGroup.position, { x: p.sideX }, 600, easeInOutQuad, () => {
          tween(pipetteGroup.rotation, { z: 0.18 }, 500);
          tween(pipetteGroup.position, { y: 3.3 }, 500, easeInOutQuad, () => {
            tween(
              pipetteGroup.position,
              { x: PIPETTE_REST.x, z: PIPETTE_REST.z },
              650,
              easeInOutQuad,
              () => {
                tween(
                  pipetteGroup.position,
                  { y: PIPETTE_REST.y },
                  450,
                  easeInOutQuad,
                  () => {
                    pipetteLiquid.setFraction(0.001);
                    animating = false;
                    pipetteFlow = null;
                    state.sampled = true;
                    advanceStep();
                    pushToast(
                      `Échantillon de ${state.tp.VA} cm³ transféré dans l'erlenmeyer.`,
                      "ok",
                    );
                    updateColorHint();
                    updateSensorUI();
                  },
                );
              },
            );
          });
        });
      });
    }

    /* ---------- REMPLISSAGE DE LA BURETTE ---------- */
    function animateFillBurette(bottleMesh, hexColor, onDone) {
      if (animating) return;
      animating = true;

      if (!bottleMesh.userData.origPos) {
        bottleMesh.userData.origPos = bottleMesh.position.clone();
        bottleMesh.userData.origRot = bottleMesh.rotation.clone();
      }

      const burTopWorld = new THREE.Vector3();
      buretteGlass.getWorldPosition(burTopWorld);
      burTopWorld.y += BURETTE_LEN / 2 + 0.45;
      burTopWorld.x += 0.42;
      burTopWorld.z += 0.12;

      const targetLocal = shelfGroup.worldToLocal(burTopWorld.clone());
      let streamMesh = null;

      tween(
        bottleMesh.position,
        { x: targetLocal.x, y: targetLocal.y, z: targetLocal.z },
        650,
        easeInOutQuad,
        () => {
          tween(
            bottleMesh.rotation,
            { z: -1.22, x: 0.18 },
            400,
            easeInOutQuad,
            () => {
              const streamGeo = new THREE.CylinderGeometry(
                0.02,
                0.035,
                0.48,
                12,
              );
              const streamMat = liquidMaterial(hexColor);
              streamMesh = new THREE.Mesh(streamGeo, streamMat);
              streamMesh.position.set(
                targetLocal.x - 0.2,
                targetLocal.y - 0.26,
                targetLocal.z,
              );
              shelfGroup.add(streamMesh);

              buretteLiquid.setColor(hexColor);

              const fillDuration = 1100;
              const fillStart = performance.now();
              const fillInterval = () => {
                const elapsed = performance.now() - fillStart;
                const progress = Math.min(1, elapsed / fillDuration);
                const curved = easeInOutQuad(progress);

                state.burette = curved * 25.0;
                buretteLiquid.setFraction(curved);
                buretteLiquid.disturb(0.35);
                gBuretteEl.innerHTML =
                  state.burette.toFixed(1) + "<small> mL</small>";

                if (progress < 1) {
                  requestAnimationFrame(fillInterval);
                } else {
                  state.burette = 25.0;
                  buretteLiquid.setFraction(1.0);
                  gBuretteEl.innerHTML = "25.0<small> mL</small>";

                  if (streamMesh) {
                    shelfGroup.remove(streamMesh);
                    streamMesh.geometry.dispose();
                    streamMesh.material.dispose();
                    streamMesh = null;
                  }

                  tween(
                    bottleMesh.rotation,
                    {
                      z: bottleMesh.userData.origRot.z,
                      x: bottleMesh.userData.origRot.x,
                    },
                    360,
                    easeInOutQuad,
                    () => {
                      tween(
                        bottleMesh.position,
                        {
                          x: bottleMesh.userData.origPos.x,
                          y: bottleMesh.userData.origPos.y,
                          z: bottleMesh.userData.origPos.z,
                        },
                        600,
                        easeInOutQuad,
                        () => {
                          animating = false;
                          if (onDone) onDone();
                        },
                      );
                    },
                  );
                }
              };
              requestAnimationFrame(fillInterval);
            },
          );
        },
      );
    }

    /* ---------- VERSEMENT D'UN RÉACTIF / INDICATEUR ---------- */
    function animatePourFlask(bottleMesh, hexBlend, onDone) {
      if (animating) return;
      animating = true;

      if (!bottleMesh.userData.origPos) {
        bottleMesh.userData.origPos = bottleMesh.position.clone();
        bottleMesh.userData.origRot = bottleMesh.rotation.clone();
      }

      const flaskWorld = new THREE.Vector3();
      flaskSlot.getWorldPosition(flaskWorld);
      flaskWorld.y += 1.85;
      flaskWorld.x += 0.38;
      flaskWorld.z += 0.12;

      const targetLocal = shelfGroup.worldToLocal(flaskWorld.clone());

      tween(
        bottleMesh.position,
        { x: targetLocal.x, y: targetLocal.y, z: targetLocal.z },
        550,
        easeInOutQuad,
        () => {
          tween(
            bottleMesh.rotation,
            { z: -1.18, x: 0.15 },
            360,
            easeInOutQuad,
            () => {
              setTimeout(() => {
                const liquid = reactionVessel.userData.liquid;
                const step = state.steps[state.stepIndex];
                const stepKey = step ? step.key : null;
                const tp = state.tp;

                let newColor;
                if (
                  step &&
                  (step.id === "indicator" || step.id.startsWith("indicator:"))
                ) {
                  if (stepKey === "phe") newColor = new THREE.Color(0xfaf5f5);
                  else if (stepKey === "bbt")
                    newColor = new THREE.Color(0xe8d800);
                  else if (stepKey === "hel")
                    newColor = new THREE.Color(0xff4500);
                  else if (stepKey === "amidon")
                    newColor = new THREE.Color(0xe8eef8);
                  else if (stepKey === "diphenylamine")
                    newColor = new THREE.Color(0x4422aa);
                  else
                    newColor = liquid.mat.color
                      .clone()
                      .lerp(new THREE.Color(hexBlend), 0.25);
                } else if (step && step.id.startsWith("extra:")) {
                  if (stepKey === "i2") newColor = new THREE.Color(0x6b2d0a);
                  else if (stepKey === "ki")
                    newColor = new THREE.Color(0xa84010);
                  else if (stepKey === "h2so4")
                    newColor = new THREE.Color(
                      tp && tp.analyte === "fe2" ? 0x70c890 : 0xe8e8e8,
                    );
                  else if (stepKey === "h3po4")
                    newColor = new THREE.Color(0xe85800);
                  else if (stepKey === "ch3cooh")
                    newColor = liquid.mat.color.clone();
                  else if (stepKey === "ether")
                    newColor = liquid.mat.color
                      .clone()
                      .lerp(new THREE.Color(0xf0faff), 0.3);
                  else
                    newColor = liquid.mat.color
                      .clone()
                      .lerp(new THREE.Color(hexBlend), 0.22);
                } else {
                  newColor = liquid.mat.color
                    .clone()
                    .lerp(new THREE.Color(hexBlend), 0.18);
                }

                liquid.setColor(newColor.getHex());
                liquid.disturb(0.35);

                tween(
                  bottleMesh.rotation,
                  {
                    z: bottleMesh.userData.origRot.z,
                    x: bottleMesh.userData.origRot.x,
                  },
                  360,
                  easeInOutQuad,
                  () => {
                    tween(
                      bottleMesh.position,
                      {
                        x: bottleMesh.userData.origPos.x,
                        y: bottleMesh.userData.origPos.y,
                        z: bottleMesh.userData.origPos.z,
                      },
                      550,
                      easeInOutQuad,
                      () => {
                        animating = false;
                        if (onDone) onDone();
                      },
                    );
                  },
                );
              }, 350);
            },
          );
        },
      );
    }

    function updateFlaskLabel() {
      const info = state.tp ? REAGENTS[state.tp.analyte] : null;
      const lbl = makeLabelSprite(
        reactionVessel.userData.type === "beaker" ? "Bécher" : "Erlenmeyer",
        info ? info.formula : "—",
        0.85,
      );
      lbl.position.copy(flaskLabel.position);
      flaskSlot.remove(flaskLabel);
      flaskSlot.add(lbl);
      return lbl;
    }

    function handleBottleClick(k, mesh) {
      if (animating || state.locked || pipetteFlow) return;
      if (!mesh) return;
      const step = state.steps[state.stepIndex];

      // Burette vide : un clic sur le titrant la remplit
      if (k === state.tp?.titrant && state.burette < 1) {
        animateFillBurette(mesh, REAGENTS[k].color, () => {
          if (step && step.kind === "fill_burette") {
            advanceStep();
          } else {
            renderShelf();
            checkEnableValve();
          }
          pushToast(
            `Burette remplie avec ${REAGENTS[k].name} (25.0 mL).`,
            "ok",
          );
          updateColorHint();
        });
        return;
      }

      if (!step || step.key !== k) {
        pushToast("Ce n'est pas le bon réactif pour cette étape.", "warn");
        return;
      }

      if (step.kind === "fill_burette") {
        animateFillBurette(mesh, REAGENTS[k].color, () => {
          advanceStep();
          pushToast(
            `Burette remplie avec ${REAGENTS[k].name} (25.0 mL).`,
            "ok",
          );
          updateColorHint();
        });
      } else if (step.kind === "pipette") {
        beginPipetteSample(mesh);
      } else if (step.kind === "pour") {
        animatePourFlask(mesh, REAGENTS[k].color, () => {
          advanceStep();
          if (step.id === "indicator" || step.id.startsWith("indicator:"))
            pushToast("Indicateur ajouté. Observez la teinte de départ.", "ok");
          else pushToast(`${REAGENTS[k].name} ajouté.`, "ok");
          updateColorHint();
        });
      }
    }

    function checkEnableValve() {
      const isReady = state.burette >= 1 && state.sampled;
      const step = state.steps[state.stepIndex];
      const isTitrateStep =
        !step ||
        step.kind === "burette" ||
        state.stepIndex >= state.steps.length - 1;

      if (isReady && isTitrateStep) {
        btnValveEl.disabled = false;
        btnMarkEqEl.disabled = false;
        valveLabelEl.textContent = state.valveOpen
          ? "Robinet ouvert (verse dans l'erlenmeyer)"
          : "Ouvrir le robinet";
      } else if (state.burette < 1) {
        btnValveEl.disabled = true;
        valveLabelEl.textContent = "Robinet fermé (burette vide)";
      } else if (!state.sampled) {
        btnValveEl.disabled = true;
        valveLabelEl.textContent = "Robinet fermé (attente échantillon)";
      } else {
        btnValveEl.disabled = true;
        valveLabelEl.textContent = "Robinet fermé";
      }
    }

    function advanceStep() {
      state.stepIndex++;
      renderSteps();
      renderShelf();
      checkEnableValve();
    }

    function updateColorHint() {
      colorHintEl.innerHTML = `<b>Observation :</b> observez la couleur de la solution et la valeur de la sonde pendant le dosage.`;
    }

    /* ---------- ROBINET / GOUTTES ---------- */
    function spawnDrop() {
      updateTipWorld();
      const geo = new THREE.SphereGeometry(0.045, 16, 16);
      const titrantColor =
        state.tp && REAGENTS[state.tp.titrant]
          ? REAGENTS[state.tp.titrant].color
          : 0xe7f6ff;
      const mat = new THREE.MeshPhysicalMaterial({
        color: titrantColor,
        transparent: true,
        opacity: 0.94,
        transmission: 0.95,
        roughness: 0.01,
        metalness: 0.0,
        ior: 1.333,
        thickness: 0.8,
        clearcoat: 1.0,
        clearcoatRoughness: 0.01,
        specularIntensity: 1.0,
        specularColor: new THREE.Color(0xffffff),
      });
      const drop = new THREE.Mesh(geo, mat);
      const localStart = burretteTipWorld.clone();
      benchGroup.worldToLocal(localStart);
      drop.position.copy(localStart);
      benchGroup.add(drop);

      const targetY =
        flaskSlot.position.y + reactionVessel.userData.liquid.topY() + 0.04;
      const localEnd = new THREE.Vector3(
        flaskSlot.position.x,
        targetY,
        flaskSlot.position.z,
      );

      tween(
        drop.position,
        { x: localEnd.x, y: localEnd.y, z: localEnd.z },
        260,
        (t) => t * t,
        () => {
          benchGroup.remove(drop);
          drop.geometry.dispose();
          drop.material.dispose();
          onDropLanded();
        },
      );
    }

    function onDropLanded() {
      if (state.locked) return;

      // Près de l'équivalence, le débit ralentit (goutte à goutte fin)
      const pre = state.currentEq > 0 ? state.delivered / state.currentEq : 0;
      const dv =
        pre >= 0.8 ? Math.min(state.dropVolume, 0.05) : state.dropVolume;

      state.delivered += dv;
      state.burette = Math.max(0, state.burette - dv);
      const ratio = state.currentEq > 0 ? state.delivered / state.currentEq : 0;
      const col = computeFlaskColor(state.tp, ratio);
      reactionVessel.userData.liquid.setColor(col.getHex());
      reactionVessel.userData.liquid.disturb(0.18);
      const growFrac = Math.min(
        reactionVessel.userData.maxFrac,
        state.flaskFraction + 0.0006,
      );
      state.flaskFraction = growFrac;
      reactionVessel.userData.liquid.setFraction(growFrac);
      buretteLiquid.setFraction(state.burette / state.burettePosMax);

      gBuretteEl.innerHTML = state.burette.toFixed(1) + "<small> mL</small>";
      gDeliveredEl.innerHTML =
        state.delivered.toFixed(2) + "<small> mL</small>";
      updateSensorUI();

      if (ratio > state.tp.tStart && !state.warnedNearEq) {
        state.warnedNearEq = true;
        pushToast("La teinte évolue : le virage approche.", "warn");
      }
      if (ratio >= state.tp.tEnd && !state.warnedEnd) {
        state.warnedEnd = true;
        pushToast(
          "Virage atteint ! Fermez le robinet puis cliquez sur « Marquer l'équivalence ».",
          "ok",
        );
      }
      if (ratio >= state.tp.tEnd + 0.05 && state.valveOpen) {
        setValve(false);
        pushToast(
          "Robinet fermé automatiquement : le virage est dépassé.",
          "warn",
        );
      }
      if (state.burette <= 0) {
        setValve(false);
        pushToast("Burette vide : robinet fermé automatiquement.", "warn");
        checkEnableValve();
      }
    }

    function setValve(open) {
      if (state.locked) return;
      state.valveOpen = open;
      btnValveEl.classList.toggle("open", open);
      if (open) {
        valveLabelEl.textContent = "Robinet ouvert (verse dans l'erlenmeyer)";
      } else {
        valveLabelEl.textContent =
          state.burette < 1 ? "Robinet fermé (burette vide)" : "Robinet fermé";
      }
      tween(
        stopcockLever.rotation,
        { z: open ? 0 : Math.PI / 2 },
        320,
        easeOutBack,
      );
    }

    const onValveClick = () => {
      if (state.burette < 1) {
        pushToast(
          "La burette est vide ! Cliquez sur " +
            (state.tp
              ? REAGENTS[state.tp.titrant].name
              : "le réactif titrant") +
            " pour la remplir.",
          "warn",
        );
        return;
      }
      if (!state.sampled) {
        pushToast(
          "Prélevez d'abord l'échantillon à doser dans l'erlenmeyer.",
          "warn",
        );
        return;
      }
      if (
        state.steps[state.stepIndex]?.kind !== "burette" &&
        state.stepIndex < state.steps.length - 1
      ) {
        pushToast("Terminez les étapes précédentes d'abord.", "warn");
        return;
      }
      setValve(!state.valveOpen);
    };
    btnValveEl.addEventListener("click", onValveClick);

    const onRateInput = (e) => {
      state.dropRate = parseInt(e.target.value, 10);
      rateLabelEl.textContent = state.dropRate + " gttes/s";
    };
    rateSliderEl.addEventListener("input", onRateInput);

    const onMarkEqClick = () => {
      if (state.delivered <= 0) {
        pushToast(
          "Ouvrez le robinet et versez le titrant avant de marquer l'équivalence.",
          "warn",
        );
        return;
      }
      setValve(false);
      const VB = state.delivered;
      const NA = (state.tp.NB * VB) / state.tp.VA;
      const relErr = Math.abs(VB - state.tp.nominalEq) / state.tp.nominalEq;
      const note = Math.max(0, Math.min(20, 20 - relErr * 140));
      const ok = note >= 10;
      state.essais.push({ VB, NA, ok });
      renderResults();

      if (ok) {
        colorHintEl.innerHTML = `<b style="color:var(--teal)">✓ Essai correct</b> : V = ${VB.toFixed(2)} mL, écart de ${(relErr * 100).toFixed(1)} % avec la valeur attendue (note estimée : ${note.toFixed(1)}/20).<br>
           Vous pouvez cliquer sur <b>« Valider le TP »</b>, ou refaire un essai pour améliorer la moyenne.`;
        pushToast(`Essai juste (≈ ${note.toFixed(1)}/20)`, "ok");
      } else {
        colorHintEl.innerHTML = `<b style="color:var(--amber)">✗ Essai faux</b> : V = ${VB.toFixed(2)} mL, écart de ${(relErr * 100).toFixed(1)} % avec la valeur attendue (note estimée : ${note.toFixed(1)}/20).<br>
           Cliquez sur <b>« Nouvel essai »</b> : cet essai sera retiré du tableau. Arrêtez le robinet dès que la couleur change.`;
        pushToast("Essai faux : recommencez avec « Nouvel essai »", "warn");
      }
      btnMarkEqEl.disabled = true;
    };
    btnMarkEqEl.addEventListener("click", onMarkEqClick);

    function resetEssai() {
      if (state.locked) return;
      state.essais = state.essais.filter((e) => e.ok);
      state.warnedEnd = false;
      renderResults();
      state.stepIndex = 0;
      state.sampled = false;
      state.delivered = 0;
      state.burette = 0;
      state.flaskFraction = 0;
      state.warnedNearEq = false;
      buretteLiquid.setFraction(0.001);
      const titrantColor = REAGENTS[state.tp.titrant]
        ? REAGENTS[state.tp.titrant].color
        : 0xe7f6ff;
      buretteLiquid.setColor(titrantColor);
      reactionVessel.userData.liquid.setFraction(0.01);
      reactionVessel.userData.liquid.setColor(0xf5f5f5);
      setValve(false);
      btnValveEl.disabled = true;
      btnMarkEqEl.disabled = true;
      gBuretteEl.innerHTML = "0.0<small> mL</small>";
      gDeliveredEl.innerHTML = "0.0<small> mL</small>";
      valveLabelEl.textContent = "Robinet fermé (burette vide)";
      renderSteps();
      renderShelf();
      updateColorHint();
      state.sensorHistory = [];
      updateSensorUI();
      pushToast(
        "Nouvel essai prêt : remplissez la burette avec le titrant.",
        "ok",
      );
    }
    btnNewEssaiEl.addEventListener("click", resetEssai);

    function updateSensorUI() {
      if (!sensorValEl || !sensorUnitEl || !sensorBadgeEl || !sensorNameEl)
        return;
      if (!state.tp) return;

      const isRedox =
        [
          "tp5_perm",
          "tp5_bichromate",
          "tp5_iodo",
          "tp5_sulfure",
          "tp7_hypo",
        ].includes(state.tpKey || "") ||
        state.tp.titrant === "kmno4" ||
        state.tp.titrant === "na2s2o3" ||
        state.tp.analyte === "fe2" ||
        state.tp.analyte === "k2cr2o7" ||
        state.tp.analyte === "i2" ||
        state.tp.analyte === "naocl";

      sensorNameEl.textContent = isRedox
        ? "Sonde Potentiométrique"
        : "Sonde pH-métrique";
      sensorUnitEl.textContent = isRedox ? "mV" : "pH";

      if (!state.sampled && state.delivered === 0) {
        sensorValEl.textContent = "—";
        sensorBadgeEl.textContent = "Sonde sèche";
        drawTitrationCurve(
          phCanvasEl,
          [],
          state.tp,
          undefined,
          undefined,
          isRedox,
        );
        return;
      }

      const sensor = computeSensorValue(
        state.tp,
        state.delivered,
        state.currentEq,
      );
      sensorValEl.textContent = isRedox
        ? sensor.val.toFixed(0)
        : sensor.val.toFixed(2);
      sensorBadgeEl.textContent = sensor.phase;

      if (
        !state.sensorHistory.length ||
        Math.abs(
          state.sensorHistory[state.sensorHistory.length - 1].v -
            state.delivered,
        ) >= 0.05
      ) {
        state.sensorHistory.push({ v: state.delivered, val: sensor.val });
      }

      drawTitrationCurve(
        phCanvasEl,
        state.sensorHistory,
        state.tp,
        state.delivered,
        sensor.val,
        isRedox,
      );
    }

    function renderResults() {
      if (!state.essais.length) {
        resultsBodyEl.innerHTML = `<tr><td colspan="3" style="color:var(--ink-faint);font-family:var(--sans);">Aucun essai encore</td></tr>`;
        return;
      }
      resultsBodyEl.innerHTML = state.essais
        .map(
          (e, i) =>
            `<tr><td>${i + 1} ${e.ok ? "✓" : "✗"}</td><td>${e.VB.toFixed(2)}</td><td>${e.NA.toFixed(4)}</td></tr>`,
        )
        .join("");
    }

    const onValidateClick = () => {
      if (!state.essais.length) {
        pushToast(
          "Aucune manipulation effectuée. Réalisez le dosage et marquez l'équivalence pour obtenir une note.",
          "warn",
        );
        return;
      }
      const avgVB =
        state.essais.reduce((s, e) => s + e.VB, 0) / state.essais.length;
      const relErr = Math.abs(avgVB - state.tp.nominalEq) / state.tp.nominalEq;
      const score = Math.max(
        0,
        Math.min(20, Number((20 - relErr * 140).toFixed(2))),
      );
      state.finalScore = score;
      const pass = score >= 10;
      modalTPEl.textContent = state.tp ? state.tp.badge : "TP";
      modalScoreEl.innerHTML = score.toFixed(1) + "<small>/20</small>";
      modalVerdictEl.textContent = pass
        ? "Expérience réussie"
        : "Expérience à reprendre";
      modalVerdictEl.className = "verdict " + (pass ? "pass" : "fail");
      const NAavg = (state.tp.NB * avgVB) / state.tp.VA;
      const Mavg = NAavg / state.tp.z;
      const Tavg = Mavg * state.tp.molarMass;
      modalDescEl.innerHTML = `Volume moyen versé : <b style="color:var(--ink)">${avgVB.toFixed(2)} mL</b> sur ${state.essais.length} essai(s).<br>
     Volume théorique attendu : <b style="color:var(--teal)">${state.tp.nominalEq.toFixed(2)} mL</b><br>
     N ≈ ${NAavg.toFixed(4)} éq/L · M ≈ ${Mavg.toFixed(4)} mol/L · T ≈ ${Tavg.toFixed(2)} g/L.<br>
     ${pass ? "La démarche et la précision du dosage sont conformes à l'attendu." : "L'écart avec la valeur attendue est trop important : revérifiez le protocole et le débit près du virage."}`;
      modalOverlayEl.classList.add("show");
    };
    btnValidateEl.addEventListener("click", onValidateClick);

    const onAcceptClick = () => {
      if (!state.essais.length || state.finalScore === null) {
        pushToast(
          "Aucune manipulation effectuée. Veuillez réaliser le dosage d'abord.",
          "warn",
        );
        return;
      }
      state.locked = true;
      modalOverlayEl.classList.remove("show");
      pushToast("Résultat de l'expérience validé !", "ok");

      const saveCallback = onSaveResultRef.current;
      if (saveCallback && typeof saveCallback === "function") {
        const avgVB =
          state.essais.reduce((s, e) => s + e.VB, 0) / state.essais.length;
        const relErr = state.tp
          ? Math.abs(avgVB - state.tp.nominalEq) / state.tp.nominalEq
          : 0;
        const precision = Math.max(0, (1 - relErr) * 100);

        try {
          const res = saveCallback({
            score: state.finalScore,
            essais: state.essais,
            volumeMoyen: avgVB,
            volumeTheorique: state.tp ? state.tp.nominalEq : 10,
            precision: precision,
            tpKey: state.tpKey,
            label: state.tp ? state.tp.label : state.tpKey,
          });
          if (res && typeof res.catch === "function") {
            res.catch((err) => {
              console.error(
                "Erreur lors de l'enregistrement des résultats:",
                err,
              );
              pushToast(
                "Erreur lors de l'enregistrement des résultats",
                "warn",
              );
            });
          }
        } catch (err) {
          console.error("Erreur lors de l'appel de onSaveResult:", err);
        }
      }
    };
    btnAcceptEl.addEventListener("click", onAcceptClick);

    const onFinishSelectionClick = () => {
      if (!state.essais.length) {
        pushToast(
          "Aucune manipulation effectuée. Réalisez le dosage et marquez l'équivalence pour obtenir une note.",
          "warn",
        );
        return;
      }
      const avgVB =
        state.essais.reduce((s, e) => s + e.VB, 0) / state.essais.length;
      const relErr = state.tp
        ? Math.abs(avgVB - state.tp.nominalEq) / state.tp.nominalEq
        : 0;
      const score =
        state.finalScore !== null && state.finalScore !== undefined
          ? state.finalScore
          : Math.max(0, Math.min(20, Number((20 - relErr * 140).toFixed(2))));
      state.finalScore = score;
      const precision = Math.max(0, (1 - relErr) * 100);

      pushToast("Expérience enregistrée !", "ok");

      const saveCallback = onSaveResultRef.current;
      if (saveCallback && typeof saveCallback === "function") {
        saveCallback({
          score: score,
          essais: state.essais,
          volumeMoyen: avgVB,
          volumeTheorique: state.tp ? state.tp.nominalEq : 10,
          precision: precision,
          tpKey: state.tpKey,
          label: state.tp ? state.tp.label : state.tpKey,
        });
      }
    };
    if (btnFinishSelectionEl)
      btnFinishSelectionEl.addEventListener("click", onFinishSelectionClick);

    const onRetryClick = () => {
      modalOverlayEl.classList.remove("show");
      loadTP(state.tpKey);
      pushToast("Nouvelle série d'essais.", "");
    };
    btnRetryEl.addEventListener("click", onRetryClick);

    /* ---------- CHARGEMENT D'UN TP ---------- */
    function loadTP(k) {
      animating = false;
      clickCandidate = null;

      if (pipetteFlow || holdingBulb) {
        holdingBulb = false;
        pipetteFlow = null;
        controls.enabled = false;
        pulseBulb(false);
        hidePipetteHud();
        pipetteBulb.scale.setScalar(1);
        pipetteGroup.rotation.z = 0.18;
        pipetteGroup.position.copy(PIPETTE_REST);
        pipetteLiquid.setFraction(0.001);
      }

      state.tpKey = k;
      state.tp = TPS[k];
      state.currentEq = state.tp.nominalEq;
      state.steps = buildSteps(state.tp);
      state.stepIndex = 0;
      state.sampled = false;
      state.delivered = 0;
      state.burette = 0;
      state.burettePosMax = 25;
      state.flaskFraction = 0;
      state.essais = [];
      state.locked = false;
      state.warnedNearEq = false;
      state.warnedEnd = false;
      state.finalScore = null;
      state.valveOpen = false;

      tpBadgeEl.textContent = state.tp.badge;
      tpDescEl.innerHTML = `<b>But.</b> ${state.tp.desc}`;
      rebuildVessel(state.tp.container);
      updateVisibleEquipment(state.tp);
      updateVisibleBottles(state.tp);
      reactionVessel.userData.liquid.setFraction(0.01);
      reactionVessel.userData.liquid.setColor(0xf5f5f5);
      flaskLabel = updateFlaskLabel();

      const titrantColor = REAGENTS[state.tp.titrant]
        ? REAGENTS[state.tp.titrant].color
        : 0xe7f6ff;
      buretteLiquid.setColor(titrantColor);
      buretteLiquid.setFraction(0.001);

      btnValveEl.disabled = true;
      btnMarkEqEl.disabled = true;
      setValve(false);
      gBuretteEl.innerHTML = "0.0<small> mL</small>";
      gDeliveredEl.innerHTML = "0.0<small> mL</small>";
      valveLabelEl.textContent = "Robinet fermé (burette vide)";

      renderSteps();
      renderShelf();
      renderResults();
      updateColorHint();
      state.sensorHistory = [];
      updateSensorUI();
    }

    const onTpSelectChange = (e) => loadTP(e.target.value);
    tpSelect.addEventListener("change", onTpSelectChange);
    const onRestartClick = () => loadTP(state.tpKey);
    btnRestartTPEl.addEventListener("click", onRestartClick);
    const onResetViewClick = () => {
      flyCameraTo(DEFAULT_CAM_POS, DEFAULT_CAM_TARGET, 600);
      pushToast("Vue réalignée.", "ok");
    };
    btnResetViewEl.addEventListener("click", onResetViewClick);

    /* ---------- VUES CAMÉRA (Paillasse / Armoire / Titrage) ---------- */
    const VIEWS = {
      bench: {
        pos: DEFAULT_CAM_POS.clone(),
        target: DEFAULT_CAM_TARGET.clone(),
      },
      shelf: {
        pos: new THREE.Vector3(0, 3.2, 6.5),
        target: new THREE.Vector3(0, 2.4, -3),
      },
      titrage: {
        pos: new THREE.Vector3(BUR_X + 1.2, 2.9, 4.4),
        target: new THREE.Vector3(BUR_X + 0.2, 2.3, BUR_Z),
      },
    };
    const goView = (name) => () =>
      flyCameraTo(VIEWS[name].pos, VIEWS[name].target, 700);
    const onViewBench = goView("bench");
    const onViewShelf = goView("shelf");
    const onViewTitrage = goView("titrage");
    btnViewBenchEl.addEventListener("click", onViewBench);
    btnViewShelfEl.addEventListener("click", onViewShelf);
    btnViewTitrageEl.addEventListener("click", onViewTitrage);

    /* ---------- TIROIRS MOBILES ---------- */
    function closeMobilePanels() {
      leftPanelEl.classList.remove("open");
      rightPanelEl.classList.remove("open");
      panelBackdrop.classList.remove("show");
    }
    function openMobilePanel(el) {
      const alreadyOpen = el.classList.contains("open");
      closeMobilePanels();
      if (!alreadyOpen) {
        el.classList.add("open");
        panelBackdrop.classList.add("show");
      }
    }
    const onToggleLeft = () => openMobilePanel(leftPanelEl);
    const onToggleRight = () => openMobilePanel(rightPanelEl);
    btnToggleLeftEl.addEventListener("click", onToggleLeft);
    btnToggleRightEl.addEventListener("click", onToggleRight);
    panelBackdrop.addEventListener("click", closeMobilePanels);

    const onLabelsToggle = (e) => {
      const showLabels = e.target.checked;
      const activeKeys = getActiveKeys();

      scene.traverse((o) => {
        if (!o.isSprite) return;
        const bkey = o.userData.bottleKey;
        if (bkey) {
          o.visible = showLabels && (!activeKeys || activeKeys.includes(bkey));
        } else {
          o.visible = showLabels;
        }
      });
    };
    labelsCheckboxEl.addEventListener("change", onLabelsToggle);

    /* ---------- BOUCLE DE RENDU ---------- */
    let lastTime = performance.now();
    let rafId;
    function animate(now) {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (state.valveOpen && !state.locked && state.burette > 0) {
        state.dropAccumulator += dt * state.dropRate;
        while (state.dropAccumulator >= 1) {
          state.dropAccumulator -= 1;
          spawnDrop();
        }
      }

      updatePipetteFlow(dt);

      const elapsed = now / 1000;
      for (let i = 0; i < ALL_LIQUID_COLUMNS.length; i++) {
        const col = ALL_LIQUID_COLUMNS[i];
        const isVessel =
          reactionVessel && reactionVessel.userData.liquid === col;
        const vesselStirring = isVessel && state.flaskFraction > 0.02;
        col.updateRipple(elapsed, dt, vesselStirring);
      }

      if (state.flaskFraction > 0.02) {
        stirBarGroup.visible = true;
        stirBarGroup.rotation.y += dt * 16;
        bubbleGroup.visible = true;
        const topLiquid = reactionVessel.userData.liquid.topY();
        for (let b = 0; b < bubbleMeshes.length; b++) {
          const bMesh = bubbleMeshes[b];
          const d = bMesh.userData;
          d.angle += dt * d.speedRot;
          d.y += dt * d.speedY;
          if (d.y > topLiquid - 0.035) {
            d.y = 0.04 + Math.random() * 0.04;
            d.radius = 0.04 + Math.random() * 0.25;
          }
          bMesh.position.x =
            Math.cos(d.angle) * d.radius +
            Math.sin(d.y * 14 + d.wobblePhase) * 0.015;
          bMesh.position.z =
            Math.sin(d.angle) * d.radius +
            Math.cos(d.y * 14 + d.wobblePhase) * 0.015;
          bMesh.position.y = d.y;
        }
      } else {
        stirBarGroup.visible = false;
        bubbleGroup.visible = false;
      }

      controls.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    }

    function onResize() {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
    }
    window.addEventListener("resize", onResize);
    onResize();

    /* ---------- DÉMARRAGE ---------- */
    loadTP(tpKey);
    tpSelect.value = tpKey;
    rafId = requestAnimationFrame(animate);

    const loadingTimeout = setTimeout(() => {
      if (!loadingOverlayEl) return;
      loadingOverlayEl.style.opacity = "0";
      setTimeout(() => {
        if (loadingOverlayEl) loadingOverlayEl.style.display = "none";
      }, 550);
    }, 500);

    /* ---------- NETTOYAGE ---------- */
    return () => {
      clearTimeout(loadingTimeout);
      cancelAnimationFrame(rafId);

      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerup", onSceneClickEnd);
      window.removeEventListener("pointerup", releaseBulb);
      window.removeEventListener("pointercancel", releaseBulb);
      window.removeEventListener("blur", releaseBulb);

      btnValveEl.removeEventListener("click", onValveClick);
      rateSliderEl.removeEventListener("input", onRateInput);
      btnMarkEqEl.removeEventListener("click", onMarkEqClick);
      btnNewEssaiEl.removeEventListener("click", resetEssai);
      btnValidateEl.removeEventListener("click", onValidateClick);
      btnAcceptEl.removeEventListener("click", onAcceptClick);
      btnRetryEl.removeEventListener("click", onRetryClick);
      tpSelect.removeEventListener("change", onTpSelectChange);
      btnRestartTPEl.removeEventListener("click", onRestartClick);
      btnResetViewEl.removeEventListener("click", onResetViewClick);
      btnToggleLeftEl.removeEventListener("click", onToggleLeft);
      btnToggleRightEl.removeEventListener("click", onToggleRight);
      panelBackdrop.removeEventListener("click", closeMobilePanels);
      labelsCheckboxEl.removeEventListener("change", onLabelsToggle);
      btnViewBenchEl.removeEventListener("click", onViewBench);
      btnViewShelfEl.removeEventListener("click", onViewShelf);
      btnViewTitrageEl.removeEventListener("click", onViewTitrage);
      if (pipetteHudEl)
        pipetteHudEl.removeEventListener("pointerdown", onHudPointerDown);
      if (btnFinishSelectionEl)
        btnFinishSelectionEl.removeEventListener(
          "click",
          onFinishSelectionClick,
        );

      document.body.style.cursor = "default";

      ALL_LIQUID_COLUMNS.forEach((col) => col.dispose && col.dispose());
      ALL_LIQUID_COLUMNS.length = 0;
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
      if (envTexture) envTexture.dispose();
      controls.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (container && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tpKey, reagentsSig, equipSig]);

  return (
    <div className="chemlab-root">
      <style>{CSS}</style>

      <div id="loadingOverlay" ref={setEl("loadingOverlay")}>
        <h1>Labo Virtuel de Chimie</h1>
        <div className="spin"></div>
        <div className="ltext">Préparation de la paillasse…</div>
      </div>

      <div id="scene-container" ref={setEl("sceneContainer")}></div>
      <div id="crosshair-tip" ref={setEl("crosshairTip")}></div>
      <div id="pipetteHud" ref={setEl("pipetteHud")}>
        <div className="ph-hint" ref={setEl("pipetteHudHint")}>
          Maintenez pour prélever
        </div>
        <div className="ph-vol" ref={setEl("pipetteHudVol")}>
          0.0<small>/10.0 cm³</small>
        </div>
        <div className="ph-bar">
          <div className="ph-bar-fill" ref={setEl("pipetteHudBar")}></div>
        </div>
      </div>

      <div className="topbar">
        <div className="brand">
          <div className="dot"></div>
          <div>
            <h1>Labo Virtuel · Chimie I</h1>
          </div>
          <span>UK · FaST</span>
        </div>
        <div className="tp-select-wrap">
          <label>TP</label>
          <select id="tpSelect" ref={setEl("tpSelect")}></select>
        </div>
        <div className="spacer"></div>
        <label id="labelToggle">
          <input type="checkbox" defaultChecked ref={setEl("labelsCheckbox")} />{" "}
          Étiquettes
        </label>
        <button className="icon-btn" ref={setEl("btnViewBench")}>
          🧪 Paillasse
        </button>
        <button className="icon-btn" ref={setEl("btnViewShelf")}>
          🗄️ Armoire
        </button>
        <button className="icon-btn" ref={setEl("btnViewTitrage")}>
          📏 Titrage
        </button>
        <button
          className="icon-btn"
          ref={setEl("btnResetView")}
          title="Revenir à la vue par défaut"
        >
          🔒 Vue fixe
        </button>
        <button className="icon-btn" ref={setEl("btnRestartTP")}>
          ⟲ Réinitialiser
        </button>
        <button
          className="icon-btn"
          ref={setEl("btnFinishSelection")}
          style={{
            background: "#059669",
            color: "#fff",
            borderColor: "#059669",
            fontWeight: "600",
          }}
          title="Enregistrer l'expérience et soumettre"
        >
          ✓ Terminer
        </button>
        <button className="icon-btn mobile-only" ref={setEl("btnToggleLeft")}>
          📋 Protocole
        </button>
        <button className="icon-btn mobile-only" ref={setEl("btnToggleRight")}>
          🧪 Dosage
        </button>
      </div>
      <div id="panelBackdrop" ref={setEl("panelBackdrop")}></div>

      <div className="panel" id="leftPanel" ref={setEl("leftPanel")}>
        <h2>
          Protocole &amp; réactifs <small ref={setEl("tpBadge")}>TP</small>
        </h2>
        <div className="panel-body">
          <div className="section-label">Protocole</div>
          <div id="stepsList" ref={setEl("stepsList")}></div>

          <div className="section-label">Paillasse des réactifs</div>
          <div id="reagentShelf" ref={setEl("reagentShelf")}></div>

          <div className="hint" ref={setEl("tpDesc")}>
            —
          </div>
        </div>
      </div>

      <div className="panel" id="rightPanel" ref={setEl("rightPanel")}>
        <h2>
          Dosage en cours <small>burette de Mohr</small>
        </h2>
        <div className="panel-body">
          <div className="gauge-row">
            <div className="gauge">
              <div className="lbl">Burette</div>
              <div className="val" ref={setEl("gBurette")}>
                0.0<small> mL</small>
              </div>
            </div>
            <div className="gauge">
              <div className="lbl">Versé (essai)</div>
              <div className="val" ref={setEl("gDelivered")}>
                0.0<small> mL</small>
              </div>
            </div>
          </div>

          <div className="sensor-card">
            <div className="sensor-header">
              <div className="sensor-title">
                <span className="sensor-led"></span>
                <span ref={setEl("sensorName")}>Sonde pH-métrique</span>
              </div>
              <span className="sensor-badge" ref={setEl("sensorBadge")}>
                Attente prélèvement
              </span>
            </div>
            <div className="sensor-readout">
              <span className="sensor-val" ref={setEl("sensorVal")}>
                —
              </span>
              <span className="sensor-unit" ref={setEl("sensorUnit")}>
                pH
              </span>
            </div>
            <div className="sensor-canvas-wrap">
              <canvas
                ref={setEl("phCanvas")}
                width={280}
                height={115}
                className="sensor-canvas"
                title="Courbe de titrage en direct"
              ></canvas>
            </div>
          </div>

          <button className="valve-btn" ref={setEl("btnValve")} disabled>
            <span className="ring"></span>
            <span ref={setEl("valveLabel")}>Robinet fermé (burette vide)</span>
          </button>

          <div className="rate-row">
            <label>Débit</label>
            <input
              type="range"
              ref={setEl("rateSlider")}
              min="1"
              max="30"
              defaultValue={6}
            />
            <span className="badge" ref={setEl("rateLabel")}>
              6 gttes/s
            </span>
          </div>

          <div className="btn-row">
            <button className="btn" ref={setEl("btnMarkEq")} disabled>
              Marquer l'équivalence
            </button>
          </div>
          <div className="btn-row">
            <button className="btn" ref={setEl("btnNewEssai")}>
              Nouvel essai
            </button>
            <button className="btn primary" ref={setEl("btnValidate")}>
              Valider le TP
            </button>
          </div>

          <div className="divider"></div>
          <div className="section-label">Tableau des essais</div>
          <table className="results">
            <thead>
              <tr>
                <th>Essai</th>
                <th>
                  V<sub>B</sub> (mL)
                </th>
                <th>
                  N<sub>A</sub> (éq/L)
                </th>
              </tr>
            </thead>
            <tbody ref={setEl("resultsBody")}>
              <tr>
                <td
                  colSpan={3}
                  style={{
                    color: "var(--ink-faint)",
                    fontFamily: "var(--sans)",
                  }}
                >
                  Aucun essai encore
                </td>
              </tr>
            </tbody>
          </table>

          <div className="hint" ref={setEl("colorHint")}>
            <b>Observation :</b> ajoutez l'échantillon pour commencer.
          </div>
        </div>
      </div>

      <div id="toastArea" ref={setEl("toastArea")}></div>

      <div id="modalOverlay" ref={setEl("modalOverlay")}>
        <div className="modal">
          <div className="badge" ref={setEl("modalTP")}>
            TP
          </div>
          <div className="score" ref={setEl("modalScore")}>
            —<small>/20</small>
          </div>
          <div className="verdict" ref={setEl("modalVerdict")}>
            —
          </div>
          <p className="desc" ref={setEl("modalDesc")}>
            —
          </p>
          <div className="btn-row">
            <button className="btn primary" ref={setEl("btnAccept")}>
              Valider cette expérience
            </button>
            <button className="btn" ref={setEl("btnRetry")}>
              Recommencer l'expérience
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
