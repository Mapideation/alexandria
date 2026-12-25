// Small modelling kit: coloured primitives merged into one geometry.
import * as THREE from 'three';
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
export const hash = (a, b = 0) => { let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x7ed55d16, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
export class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.stack = [new THREE.Matrix4()]; }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(s, s, s)); this.stack.push(this.stack.at(-1).clone().multiply(m)); return this; }
  pop() { this.stack.pop(); return this; }
  add(g, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { g = g.index ? g.toNonIndexed() : g; M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz)).premultiply(this.stack.at(-1)); const a = g.attributes.position, b = g.attributes.normal, N = new THREE.Matrix3().getNormalMatrix(M), v = new THREE.Vector3(); C.set(hex);
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(M); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(b, i).applyMatrix3(N).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(C.r, C.g, C.b); } return this; }
  box(w, h, d, hex, x, y, z, rx, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), hex, x, y, z, rx, ry, rz); }          // centre
  bx(w, h, d, hex, x = 0, y = 0, z = 0, ry = 0) { return this.add(new THREE.BoxGeometry(w, h, d), hex, x, y + h / 2, z, 0, ry, 0); }  // stands on y
  cyl(r1, r0, h, hex, x = 0, y = 0, z = 0, n = 16, open = false) { return this.add(new THREE.CylinderGeometry(r1, r0, h, n, 1, open), hex, x, y + h / 2, z); }
  cylr(r1, r0, h, hex, x, y, z, rx, ry, rz, n = 12) { return this.add(new THREE.CylinderGeometry(r1, r0, h, n), hex, x, y, z, rx, ry, rz); }
  ball(r, hex, x, y, z, sx = 1, sy = 1, sz = 1, a = 14, b = 10) { return this.add(new THREE.SphereGeometry(r, a, b), hex, x, y, z, 0, 0, 0, sx, sy, sz); }
  dome(r, h, hex, x, y, z, n = 24, bulb = 0) { const pt = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = t * Math.PI / 2; pt.push(new THREE.Vector2(Math.max(.001, r * (Math.cos(a) + bulb * Math.sin(Math.PI * t) * (1 - t))), h * Math.pow(Math.sin(a), bulb ? .92 : 1))); } return this.lathe(pt, hex, x, y, z, n); }
  lathe(pt, hex, x = 0, y = 0, z = 0, n = 20) { return this.add(new THREE.LatheGeometry(pt.map(p => p.isVector2 ? p : new THREE.Vector2(...p)), n), hex, x, y, z); }
  torus(r, t, hex, x, y, z, rx = 0, ry = 0, rz = 0, a = 8, b = 28, arc = Math.PI * 2) { return this.add(new THREE.TorusGeometry(r, t, a, b, arc), hex, x, y, z, rx, ry, rz); }
  tube(pts, r, hex, n = 14, m = 7) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, m), hex); }
  rod(a, b, r, hex, r2 = r, n = 8) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = B.clone().sub(A), L = D.length(), g = new THREE.CylinderGeometry(r2, r, L, n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())); return this.add(g, hex, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); }
  prism(poly, h, hex, y = 0, top = hex) { const s = new THREE.Shape(poly.map(p => new THREE.Vector2(p[0], -p[1]))), g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 4 }); g.rotateX(-Math.PI / 2); return this.add(g, hex, 0, y, 0); }
  side(pts, w, hex, bevel = 0, x = 0) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * bevel, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(w - 2 * bevel) / 2); g.rotateY(-Math.PI / 2); return this.add(g, hex, x, 0, 0); }   // profile (z forward = -z?, y) pushed out along x
  crenel(a, b, y, hex, w = 1.1, h = 1.1, t = .6, gap = 1) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(L / (w + gap))), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < n; i++) { const t0 = (i + .5) / n; this.bx(w, h, t, hex, a[0] + (b[0] - a[0]) * t0, y, a[1] + (b[1] - a[1]) * t0, ry); } return this; }
  arch(w, h, t, hex, x, y, z, ry = 0) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -t / 2); return this.add(g, hex, x, y, z, 0, ry, 0); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g; }
}
export const poly = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos(a0 + i / n * Math.PI * 2), r * Math.sin(a0 + i / n * Math.PI * 2)]);
