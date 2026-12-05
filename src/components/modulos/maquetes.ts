import * as THREE from "three";

/**
 * Maquetes 3D dos cards de modulo do painel. Uma funcao por modulo monta a cena num grupo
 * (metro, chao da placa em y = 0) e devolve o enquadramento e a animacao.
 * Aprovado pelo Cesar em 05/12/2026 (exemplo cards-modulos-3d.html).
 */

export const PAL = {
  placa: 0x232328, conc: 0x9aa0ab, conc2: 0x7d838e, branco: 0xd9dce2, grafite: 0x2a2e36,
  amarelo: 0xf2c230, laranja: 0xf5820d, aco: 0xa3abb6, terra: 0x8f8670, terra2: 0x786f5a,
  terra3: 0x635b49, agua: 0x4f8fc8, neo: 0x18181b,
  hemiS: 0xcfd6e2, hemiG: 0x121216, hemi: 0.9, sol: 1.1, fill: 0.25,
} as const;

export type Cor = Exclude<keyof typeof PAL, "hemiS" | "hemiG" | "hemi" | "sol" | "fill">;
type Opt = THREE.MeshStandardMaterialParameters;

export interface Maquete {
  alvoY: number;
  /** meia largura e meia altura que precisam caber no quadro */
  meio: number;
  alto: number;
  anim?: (t: number) => void;
}

export function mat(key: Cor, opt?: Opt) {
  return new THREE.MeshStandardMaterial({ color: PAL[key], roughness: 0.72, ...(opt || {}) });
}
const VIDRO: Opt = { transparent: true, opacity: 0.3, depthWrite: false };
const BRILHO: Opt = { emissive: 0xf5820d, emissiveIntensity: 0.45 };

export function caixa(par: THREE.Object3D, l: number, a: number, p: number, key: Cor,
  x: number, y: number, z: number, opt?: Opt) {
  const k = new THREE.Mesh(new THREE.BoxGeometry(l, a, p), mat(key, opt));
  k.position.set(x, y, z);
  k.castShadow = !opt?.transparent; k.receiveShadow = true;
  par.add(k); return k;
}
function cil(par: THREE.Object3D, r: number, h: number, key: Cor, x: number, y: number, z: number,
  opt?: Opt | null, seg = 28) {
  const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat(key, opt || undefined));
  k.position.set(x, y, z);
  k.castShadow = !opt?.transparent; k.receiveShadow = true;
  par.add(k); return k;
}
function cone(par: THREE.Object3D, r: number, h: number, seg: number, opt?: Opt) {
  const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat("laranja", opt));
  par.add(c); return c;
}

export const MAQ: Record<string, (g: THREE.Group) => Maquete> = {
  // blocos de coroamento sobre estacas, solo em corte transparente, pilar e a carga chegando
  blocos(g) {
    caixa(g, 15, 2.5, 6.4, "terra2", 0, 1.25, 0, { transparent: true, opacity: 0.24, depthWrite: false });
    const bl = (x: number, est: number[][], L: number, P: number) => {
      for (const [ex, ez] of est) cil(g, 0.38, 2.3, "aco", x + ex, 1.35, ez);
      caixa(g, L, 1.3, P, "laranja", x, 3.15, 0);
      caixa(g, 0.8, 3.2, 0.8, "conc", x, 5.4, 0);
    };
    bl(2, [[-1.25, -1.25], [1.25, -1.25], [-1.25, 1.25], [1.25, 1.25]], 4.1, 4.1);
    bl(-4.4, [[-1.1, 0], [1.1, 0]], 3.6, 1.6);
    const seta = new THREE.Group(); g.add(seta);
    caixa(seta, 0.12, 1.3, 0.12, "grafite", 0, 0.9, 0);
    const c = cone(seta, 0.32, 0.6, 20, { emissive: 0xf5820d, emissiveIntensity: 0.5 }); c.rotation.x = Math.PI;
    seta.position.set(2, 7.7, 0);
    return { alvoY: 3.6, meio: 8.5, alto: 5.2, anim: (t) => {
      const s = (t * 0.9) % 1; seta.position.y = 8.4 - s * 0.9; seta.scale.setScalar(1 + 0.12 * Math.sin(t * 6));
    } };
  },

  // viga protendida pre-moldada em I: concreto translucido, cabos parabolicos, ancoragens e macaco
  vigas(g) {
    const L = 18, X = L / 2;
    for (const x of [-8, 8]) { caixa(g, 1.1, 3.6, 1.6, "conc", x, 1.8, 0); caixa(g, 0.9, 0.18, 1.1, "neo", x, 3.69, 0); }
    const vid: Opt = { transparent: true, opacity: 0.38, depthWrite: false };
    // talao com chanfro subindo para a alma, alma delgada, misula chanfrada abrindo para a mesa
    const y0 = 3.78, meia = [[0.5, 0], [0.55, 0.05], [0.55, 0.35], [0.15, 0.65], [0.15, 1.6], [0.45, 1.82],
      [1.12, 1.95], [1.2, 2.02], [1.2, 2.12], [1.15, 2.17]];
    const pts = [...meia, ...meia.slice().reverse().map(([z, y]) => [-z, y])];
    const sh = new THREE.Shape();
    sh.moveTo(pts[0][0], pts[0][1] + y0);
    for (const [z, y] of pts.slice(1)) sh.lineTo(z, y + y0);
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false });
    geo.translate(0, 0, -L / 2); geo.rotateY(Math.PI / 2);
    const viga = new THREE.Mesh(geo, mat("conc", vid)); viga.receiveShadow = true; g.add(viga);
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20),
      new THREE.LineBasicMaterial({ color: 0x9aa0ab, transparent: true, opacity: 0.55 })));
    for (const x of [-X, X]) caixa(g, 0.1, 2.1, 1.1, "conc2", x, 5.05, 0);
    // tres cabos no plano da alma, na mesma ordem da ancoragem ao talao, sem cruzar
    const curvas: THREE.CatmullRomCurve3[] = [];
    for (const [ye, ym] of [[5.75, 4.22], [5.25, 4.06], [4.75, 3.92]]) {
      const p: THREE.Vector3[] = [];
      for (let i = 0; i <= 24; i++) { const x = -X + (i * L) / 24, u = x / X; p.push(new THREE.Vector3(x, ym + (ye - ym) * u * u, 0)); }
      const cv = new THREE.CatmullRomCurve3(p); curvas.push(cv);
      const tubo = new THREE.Mesh(new THREE.TubeGeometry(cv, 80, 0.07, 10, false),
        mat("laranja", { emissive: 0xf5820d, emissiveIntensity: 0.35, roughness: 0.4 }));
      tubo.castShadow = true; g.add(tubo);
      for (const s of [-1, 1]) caixa(g, 0.16, 0.34, 0.34, "grafite", s * (X + 0.08), ye, 0);
    }
    const mac = new THREE.Group(); g.add(mac);
    cil(mac, 0.3, 1.1, "grafite", 0, 0, 0).rotation.z = Math.PI / 2;
    cil(mac, 0.12, 0.6, "aco", 0.8, 0, 0).rotation.z = Math.PI / 2;
    mac.position.set(X + 0.75, 5.25, 0);
    const pulsos = curvas.map(() => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff1c2 }));
      g.add(m); return m;
    });
    return { alvoY: 4.2, meio: 10.5, alto: 4.4, anim: (t) => {
      pulsos.forEach((p, i) => { const u = (t * 0.35 + i * 0.33) % 1; p.position.copy(curvas[i].getPointAt(1 - u)); });
      mac.position.x = X + 0.75 + 0.12 * Math.sin(t * 2.4);
    } };
  },

  // torre com nucleo rigido, pilares de periferia, forma trepante subindo e a grua
  pilar(g) {
    const NP = 5, hp = 2.3;
    for (let k = 0; k < NP; k++) {
      const y0 = k * hp;
      for (const x of [-4.2, -1.4, 1.4, 4.2]) for (const z of [-2.6, 2.6]) caixa(g, 0.42, hp, 0.42, "conc", x, y0 + hp / 2, z);
      for (const x of [-4.2, 4.2]) caixa(g, 0.42, hp, 0.42, "conc", x, y0 + hp / 2, 0);
      caixa(g, 10.2, 0.22, 6.4, "conc2", 0, y0 + hp + 0.11, 0);
    }
    const HN = NP * hp + 2.2;
    caixa(g, 3, HN, 0.3, "laranja", 0, HN / 2, -1.25);
    caixa(g, 0.3, HN, 2.8, "laranja", -1.35, HN / 2, 0);
    caixa(g, 0.3, HN, 2.8, "laranja", 1.35, HN / 2, 0);
    caixa(g, 1, HN, 0.3, "laranja", -1, HN / 2, 1.25);
    caixa(g, 1, HN, 0.3, "laranja", 1, HN / 2, 1.25);
    caixa(g, 0.25, HN, 2.2, "laranja", 0, HN / 2, 0);
    const forma = new THREE.Group(); g.add(forma);
    caixa(forma, 3.6, 0.9, 3.4, "grafite", 0, 0, 0, { transparent: true, opacity: 0.55 });
    caixa(forma, 4, 0.08, 3.8, "amarelo", 0, -0.5, 0);
    const gx = -8.2;
    caixa(g, 1.6, 0.5, 1.6, "conc", gx, 0.25, 0);
    caixa(g, 0.45, 13, 0.45, "amarelo", gx, 6.75, 0);
    const giro = new THREE.Group(); giro.position.set(gx, 13.3, 0); g.add(giro);
    caixa(giro, 10, 0.32, 0.32, "amarelo", 3.8, 0, 0);
    caixa(giro, 3.4, 0.32, 0.32, "amarelo", -2.3, 0, 0);
    caixa(giro, 1, 0.9, 0.8, "conc2", -3.6, -0.4, 0);
    caixa(giro, 0.6, 0.5, 0.6, "grafite", 0.3, 0.42, 0);
    const fio = caixa(giro, 0.04, 3.2, 0.04, "grafite", 6.5, -1.75, 0);
    const carga = caixa(giro, 0.9, 0.5, 0.9, "laranja", 6.5, -3.6, 0);
    return { alvoY: 6.4, meio: 10, alto: 8.2, anim: (t) => {
      giro.rotation.y = Math.sin(t * 0.35) * 1.1;
      forma.position.set(0, HN - 0.9 + 0.5 * (0.5 - 0.5 * Math.cos(t * 0.5)), 0);
      carga.position.y = -3.6 + 0.25 * Math.sin(t * 1.3);
      fio.scale.y = (3.2 - 0.25 * Math.sin(t * 1.3)) / 3.2; fio.position.y = -1.75 + 0.12 * Math.sin(t * 1.3);
    } };
  },

  // bate-estaca: esteira, cabine, guincho, torre-guia em trelica, polia, martelo e capacete
  geotech(g) {
    caixa(g, 16, 1.4, 6.4, "terra3", 0, 0.7, 0, VIDRO);
    caixa(g, 16, 1.2, 6.4, "terra2", 0, 2.0, 0, VIDRO);
    caixa(g, 16, 0.8, 6.4, "terra", 0, 3.0, 0, VIDRO);
    for (const x of [-5.5, -3.3]) { cil(g, 0.34, 3.3, "aco", x, 1.95, 0); caixa(g, 1.3, 0.4, 1.3, "laranja", x, 3.6, 0); }
    const seg = (x1: number, y1: number, x2: number, y2: number, z: number, w: number, key: Cor) => {
      const dx = x2 - x1, dy = y2 - y1;
      const k = caixa(g, w, Math.hypot(dx, dy), w, key, (x1 + x2) / 2, (y1 + y2) / 2, z);
      k.rotation.z = -Math.atan2(dx, dy); return k;
    };
    const rodaZ = (r: number, h: number, key: Cor, x: number, y: number, z: number) => {
      const k = cil(g, r, h, key, x, y, z, null, 20); k.rotation.x = Math.PI / 2; return k;
    };
    const bx = 1.4, cx = bx + 3.6;
    for (const z of [-1.05, 1.05]) {
      caixa(g, 3.8, 0.6, 0.6, "grafite", cx, 3.7, z);
      for (const o of [-1.5, -0.5, 0.5, 1.5]) rodaZ(0.22, 0.1, "aco", cx + o, 3.7, z * 1.31);
    }
    caixa(g, 3, 0.3, 1.6, "grafite", cx, 4.15, 0);
    caixa(g, 2, 1.4, 2, "amarelo", cx + 0.5, 5, 0);
    caixa(g, 0.8, 1, 2, "grafite", cx + 1.9, 4.8, 0);
    caixa(g, 1.1, 1.5, 1, "amarelo", cx - 1, 5.05, 0.5);
    caixa(g, 1.12, 0.55, 1.02, "agua", cx - 1, 5.45, 0.5, { transparent: true, opacity: 0.6 });
    rodaZ(0.3, 0.9, "grafite", cx - 0.2, 5.95, -0.4);
    caixa(g, 1.2, 0.3, 0.8, "grafite", bx + 1.1, 4.1, 0);
    const tx = bx + 0.75, ty0 = 4.25, ty1 = 13.4, np = 11, hp = (ty1 - ty0) / np;
    for (const sx of [-0.25, 0.25]) for (const sz of [-0.25, 0.25]) caixa(g, 0.09, ty1 - ty0, 0.09, "amarelo", tx + sx, (ty0 + ty1) / 2, sz);
    for (const z of [-0.25, 0.25]) {
      for (let i = 0; i <= np; i++) caixa(g, 0.5, 0.06, 0.06, "amarelo", tx, ty0 + i * hp, z);
      for (let i = 0; i < np; i++) { const s = i % 2 ? 1 : -1; seg(tx - s * 0.25, ty0 + i * hp, tx + s * 0.25, ty0 + (i + 1) * hp, z, 0.05, "amarelo"); }
    }
    for (const z of [-0.3, 0.3]) seg(bx + 2.5, 5.8, bx + 1, 10.4, z, 0.14, "amarelo");
    caixa(g, 1.3, 0.25, 0.6, "amarelo", bx + 0.55, 13.5, 0);
    rodaZ(0.3, 0.14, "grafite", bx + 0.3, 13.85, 0);
    seg(bx + 0.6, 13.9, cx - 0.2, 6.25, 0, 0.035, "grafite");
    const est = cil(g, 0.34, 4.2, "aco", bx, 0, 0);
    const cap = cil(g, 0.42, 0.35, "grafite", bx, 0, 0);
    const mar = new THREE.Group(); g.add(mar);
    caixa(mar, 0.7, 1.3, 0.7, "laranja", 0, 0.65, 0);
    for (const y of [0.25, 1.05]) caixa(mar, 0.3, 0.22, 0.6, "grafite", 0.45, y, 0);
    mar.position.x = bx;
    const cabo = caixa(g, 0.035, 1, 0.035, "grafite", bx, 0, 0);
    return { alvoY: 6.4, meio: 9, alto: 8.2, anim: (t) => {
      const topo = 7.6 - ((t % 9) / 9) * 4.2;
      est.position.y = topo - 2.1;
      cap.position.y = topo + 0.175;
      mar.position.y = topo + 0.35 + Math.abs(Math.sin(t * 3.2)) * 1.5;
      const ytop = 13.85, yb = mar.position.y + 1.3;
      cabo.scale.y = Math.max(0.01, ytop - yb); cabo.position.y = (ytop + yb) / 2;
    } };
  },

  // radier estaqueado de tanque: estacas, radier e o tanque enchendo no teste hidrostatico
  radier(g) {
    caixa(g, 14, 2.2, 10, "terra2", 0, 1.1, 0, VIDRO);
    const pos = [[0, 0]];
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; pos.push([3 * Math.cos(a), 3 * Math.sin(a)]); }
    for (const [x, z] of pos) cil(g, 0.3, 2.1, "aco", x, 1.05, z);
    cil(g, 4.6, 0.55, "laranja", 0, 2.47, 0, null, 64);
    cil(g, 4, 4.4, "branco", 0, 4.95, 0, { transparent: true, opacity: 0.42, depthWrite: false }, 64);
    const teto = new THREE.Mesh(new THREE.ConeGeometry(4.15, 1, 64), mat("conc")); teto.position.y = 7.65; teto.castShadow = true; g.add(teto);
    const agua = cil(g, 3.85, 1, "agua", 0, 0, 0, { transparent: true, opacity: 0.75 }, 64);
    caixa(g, 0.1, 4.8, 0.5, "grafite", 4.15, 5, 0);
    return { alvoY: 3.9, meio: 8.4, alto: 5.8, anim: (t) => {
      const h = 0.4 + 3.6 * (0.5 - 0.5 * Math.cos(t * 0.45)); agua.scale.y = h; agua.position.y = 2.75 + h / 2;
    } };
  },

  // sapata isolada tronco-piramidal e sapata de divisa ligadas pela viga alavanca; tensao no solo
  sapatas(g) {
    caixa(g, 15, 0.8, 6.4, "terra2", 0, 0.4, 0, { transparent: true, opacity: 0.24, depthWrite: false });
    const xs = 2.2;
    caixa(g, 4, 0.4, 4, "laranja", xs, 1, 0);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(1.1 / Math.SQRT2, 4 / Math.SQRT2, 0.8, 4, 1), mat("laranja", { flatShading: true }));
    tr.rotation.y = Math.PI / 4; tr.position.set(xs, 1.6, 0); tr.castShadow = tr.receiveShadow = true; g.add(tr);
    caixa(g, 0.7, 4, 0.7, "conc", xs, 4, 0);
    caixa(g, 0.15, 4.2, 6.4, "grafite", -5.7, 2.1, 0, { transparent: true, opacity: 0.35, depthWrite: false });
    caixa(g, 2.2, 0.5, 3.2, "laranja", -4.5, 1.05, 0);
    caixa(g, 0.6, 4.7, 0.6, "conc", -5.2, 3.65, 0);
    caixa(g, 7.7, 0.8, 0.5, "conc2", -1.6, 2.4, 0);
    const setas: THREE.Group[] = [];
    for (const dx of [-1.4, -0.7, 0, 0.7, 1.4]) for (const dz of [-1.4, 0, 1.4]) {
      const s = new THREE.Group(); g.add(s);
      caixa(s, 0.06, 0.5, 0.06, "laranja", 0, -0.35, 0);
      cone(s, 0.12, 0.2, 12, { emissive: 0xf5820d, emissiveIntensity: 0.4 }).position.y = -0.05;
      s.position.set(xs + dx, 0.75, dz); setas.push(s);
    }
    return { alvoY: 2.4, meio: 6.4, alto: 3.8, anim: (t) => {
      const k = 0.75 + 0.25 * Math.sin(t * 1.6); for (const s of setas) s.scale.y = k;
    } };
  },

  // meio de ponte: pilar-parede, travessa, quatro aparelhos de apoio e quatro vigas pre-moldadas
  apoios(g) {
    caixa(g, 1.4, 4, 4, "conc", 0, 2, 0);
    caixa(g, 2.6, 1, 6, "conc", 0, 4.5, 0);
    const camadas: [THREE.Mesh, number, number, number][] = [];
    const N = 4, hn = 0.17, hc = 0.035;
    let H = 0;
    for (const s of [-1, 1]) for (const z of [-1.6, 1.6]) {
      const x = s * 0.7; let y = 5;
      caixa(g, 1, 0.06, 1.3, "aco", x, y + 0.03, z); y += 0.06;
      for (let i = 0; i < N; i++) {
        camadas.push([caixa(g, 0.85, hn, 1.15, "neo", x, y + hn / 2, z), x, s, y + hn / 2 - 5]); y += hn;
        if (i < N - 1) { camadas.push([caixa(g, 0.87, hc, 1.17, "laranja", x, y + hc / 2, z), x, s, y + hc / 2 - 5]); y += hc; }
      }
      const tp = caixa(g, 1, 0.06, 1.3, "aco", x, y + 0.03, z); y += 0.06; camadas.push([tp, x, s, y - 5]); H = y - 5;
    }
    const vigas: [THREE.Group, number][] = [];
    const L = 7.2, y0 = 5 + H;
    for (const s of [-1, 1]) {
      const v = new THREE.Group(); g.add(v); vigas.push([v, s]);
      for (const z of [-1.6, 1.6]) {
        const xc = s * (0.2 + L / 2);
        caixa(v, L, 0.3, 0.9, "conc2", xc, y0 + 0.15, z);
        caixa(v, L, 0.85, 0.24, "conc2", xc, y0 + 0.3 + 0.425, z);
        caixa(v, L, 0.22, 1.3, "conc2", xc, y0 + 1.15 + 0.11, z);
      }
    }
    return { alvoY: 4.8, meio: 6.6, alto: 4.4, anim: (t) => {
      const dx = 0.14 * (0.5 - 0.5 * Math.cos(t * 0.5));
      for (const [m, x, s, h] of camadas) m.position.x = x + s * dx * (h / H);
      for (const [v, s] of vigas) v.position.x = s * dx;
    } };
  },

  // reservatorio: paredes translucidas, agua subindo e o empuxo hidrostatico crescendo com a profundidade
  reservatorios(g) {
    const vid: Opt = { transparent: true, opacity: 0.3, depthWrite: false };
    caixa(g, 8.8, 0.45, 6.8, "conc", 0, 0.225, 0);
    for (const x of [-4.2, 4.2]) caixa(g, 0.4, 4.2, 6.8, "conc", x, 2.55, 0, vid);
    for (const z of [-3.2, 3.2]) caixa(g, 8, 4.2, 0.4, "conc", 0, 2.55, z, vid);
    caixa(g, 8.8, 0.3, 2.6, "conc2", 0, 4.8, -2.1);
    caixa(g, 0.8, 0.5, 0.8, "grafite", 2.6, 5.2, -2.1);
    const agua = caixa(g, 7.95, 1, 6, "agua", 0, 0, 0, { transparent: true, opacity: 0.7 });
    const setas: { s: THREE.Group; haste: THREE.Mesh; ponta: THREE.Mesh; y: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const y = 0.75 + i * 0.5; const s = new THREE.Group(); s.position.set(-4.45, y, 1.2); g.add(s);
      const haste = caixa(s, 1, 0.07, 0.07, "laranja", -0.5, 0, 0, BRILHO);
      const ponta = cone(s, 0.12, 0.28, 14, BRILHO); ponta.rotation.z = Math.PI / 2;
      setas.push({ s, haste, ponta, y });
    }
    return { alvoY: 2.6, meio: 6.4, alto: 4.2, anim: (t) => {
      const h = 0.4 + 3.4 * (0.5 - 0.5 * Math.cos(t * 0.4)), yw = 0.45 + h;
      agua.scale.y = h; agua.position.y = 0.45 + h / 2;
      for (const a of setas) {
        const L = Math.max(0, yw - a.y) * 0.55; a.s.visible = L > 0.04;
        a.haste.scale.x = Math.max(L, 0.01); a.haste.position.x = -L / 2; a.ponta.position.x = -L - 0.14;
      }
    } };
  },

  // linha de vida na cobertura: montantes, cabo com flecha e o trabalhador preso, andando
  linha(g) {
    caixa(g, 16, 3, 6, "conc", 0, 1.5, 0);
    caixa(g, 16, 0.5, 0.25, "conc2", 0, 3.25, 2.9); caixa(g, 16, 0.5, 0.25, "conc2", 0, 3.25, -2.9);
    for (const x of [-7, -3.5, 0, 3.5, 7]) { cil(g, 0.08, 1.2, "grafite", x, 3.6, 0, null, 14); caixa(g, 0.5, 0.08, 0.5, "grafite", x, 3.04, 0); }
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 80; i++) { const x = -7 + (i * 14) / 80, u = ((x + 7) % 3.5) / 3.5; pts.push(new THREE.Vector3(x, 4.18 - 0.22 * 4 * u * (1 - u), 0)); }
    const cv = new THREE.CatmullRomCurve3(pts);
    const cabo = new THREE.Mesh(new THREE.TubeGeometry(cv, 160, 0.045, 8, false), mat("laranja", { emissive: 0xf5820d, emissiveIntensity: 0.3 }));
    cabo.castShadow = true; g.add(cabo);
    const p = new THREE.Group(); g.add(p);
    const pe1 = caixa(p, 0.18, 0.7, 0.22, "grafite", -0.12, 0.35, 0), pe2 = caixa(p, 0.18, 0.7, 0.22, "grafite", 0.12, 0.35, 0);
    caixa(p, 0.5, 0.75, 0.32, "amarelo", 0, 1.08, 0);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), mat("branco")); cab.position.y = 1.68; cab.castShadow = true; p.add(cab);
    caixa(p, 0.46, 0.14, 0.46, "laranja", 0, 1.86, 0);
    const tal = caixa(g, 0.03, 1, 0.03, "grafite", 0, 0, 0);
    return { alvoY: 3.2, meio: 9, alto: 3.8, anim: (t) => {
      const x = 6 * Math.sin(t * 0.32); p.position.set(x, 3.0, 0.9); p.rotation.y = Math.cos(t * 0.32) > 0 ? Math.PI / 2 : -Math.PI / 2;
      pe1.rotation.x = 0.45 * Math.sin(t * 5); pe2.rotation.x = -0.45 * Math.sin(t * 5);
      const y1 = cv.getPointAt(Math.min(1, Math.max(0, (x + 7) / 14))).y, y0 = 4.2;
      tal.position.set(x, (y0 + y1) / 2, 0.45); tal.scale.y = Math.max(0.05, Math.hypot(0.9, y0 - y1)); tal.rotation.x = Math.atan2(0.9, y0 - y1);
    } };
  },

  // chumbadores: bloco translucido, chumbadores, placas de ancoragem, porcas girando, pilar puxando
  // e o cone de ruptura do concreto pulsando
  chumbador(g) {
    caixa(g, 4.4, 3, 4.4, "conc", 0, 1.5, 0, { transparent: true, opacity: 0.3, depthWrite: false });
    caixa(g, 2.9, 0.22, 2.9, "conc2", 0, 3.11, 0);
    caixa(g, 2.7, 0.18, 2.7, "grafite", 0, 3.31, 0);
    const porcas: THREE.Mesh[] = [];
    for (const x of [-0.95, 0.95]) for (const z of [-0.95, 0.95]) {
      cil(g, 0.09, 3.1, "aco", x, 2.35, z, null, 16);
      caixa(g, 0.5, 0.08, 0.5, "grafite", x, 0.84, z);
      cil(g, 0.22, 0.05, "aco", x, 3.43, z, null, 24);
      porcas.push(cil(g, 0.19, 0.18, "grafite", x, 3.55, z, null, 6));
    }
    for (const z of [-0.62, 0.62]) caixa(g, 1.5, 4.2, 0.14, "laranja", 0, 5.5, z);
    caixa(g, 0.14, 4.2, 1.1, "laranja", 0, 5.5, 0);
    const cmat = mat("laranja", { transparent: true, opacity: 0.25, depthWrite: false, emissive: 0xf5820d, emissiveIntensity: 0.4 });
    const cn = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.1, 40, 1, true), cmat); cn.rotation.x = Math.PI; cn.position.set(0.95, 1.93, 0.95); g.add(cn);
    const seta = new THREE.Group(); g.add(seta);
    caixa(seta, 0.12, 1.2, 0.12, "grafite", 0, 0, 0);
    cone(seta, 0.3, 0.55, 20, { emissive: 0xf5820d, emissiveIntensity: 0.5 }).position.y = 0.85;
    return { alvoY: 3.6, meio: 5.6, alto: 4.8, anim: (t) => {
      porcas.forEach((p, i) => { p.rotation.y = t * 1.6 + i; });
      cmat.opacity = 0.12 + 0.2 * (0.5 + 0.5 * Math.sin(t * 2.2));
      seta.position.set(0, 8.4 + 0.35 * ((t * 0.9) % 1), 0);
    } };
  },
};
