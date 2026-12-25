// The three looks of the city. 0 today, 1 Egypt before 1970, 2 cartoon. Colours that both the shaders and the models need live here.
import * as THREE from 'three';
export const TOON = [ // city blocks, candy, tropical: eight wall colours each
  ['#f0695e', '#45b06c', '#4588da', '#f7c843', '#f59b5b', '#f69fa4', '#43b3ae', '#86acd8'], ['#f58fb4', '#e5607f', '#f5a24b', '#35aaa4', '#62c3cf', '#b9578f', '#f4c95d', '#8f74c9'], ['#dd86bd', '#dc6a3f', '#efb47c', '#4fb893', '#ecd6a4', '#93c06b', '#e29290', '#67bcc4']];
export const TRIM = ['#fff4e2', '#e9b75a', '#8a4b2c'];
const lin = h => { const c = new THREE.Color(h); return `vec3(${[c.r, c.g, c.b].map(v => v.toFixed(4)).join(',')})`; };
export const GLSL = `const vec3 TP[24]=vec3[24](${TOON.flat().map(lin).join(',')});const vec3 TT[3]=vec3[3](${TRIM.map(lin).join(',')});
float capH(float H,float st,float sd,float S){ if(S<.5||st>5.5||st==4.)return H; float k=floor(sd*4096.+.5); if(S<1.5)return min(H,4.1+3.15*(1.+mod(k,4.))+.95); if(H>21.&&mod(k,4.)<.5)return H; return min(H,3.9+3.15*(1.+mod(floor(k/4.),5.))+.95); }`;
export const look = { style: 0, pal: 0 };
const kOf = b => Math.round(b.sd * 4096);
// the building as it stands in the chosen look: height and façade kind
export const seen = b => { const S = look.style, k = kOf(b); if (!S) return { h: b.h, st: b.st }; if (b.st > 5 || b.st == 4) return { h: b.h, st: b.st }; if (S == 1) return { h: Math.min(b.h, 4.1 + 3.15 * (1 + k % 4) + .95), st: b.st < 5 ? (b.sd < .62 ? 1 : 0) : 5 }; return { h: b.h > 21 && k % 4 == 0 ? b.h : Math.min(b.h, 3.9 + 3.15 * (1 + (k >> 2) % 5) + .95), st: b.st }; };
export const toon = b => { const k = kOf(b), P = TOON[look.pal], a = k % 8; let c = (k >> 3) % 8; if (c == a) c = (c + 3) % 8; return { a: P[a], b: P[c], t: TRIM[look.pal], d: seen(b).h > 21 ? 5 + (k >> 6) % 2 : (k >> 6) % 5 }; };
