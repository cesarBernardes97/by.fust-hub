"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { MAQ, PAL, caixa, type Maquete } from "./maquetes";

/* Um laco so para todas as maquetes da pagina; cada uma so desenha quando esta na tela. */
interface Cena { vis: boolean; quadro: (t: number) => void }
const CENAS = new Set<Cena>();
let raf = 0;
const t0 = typeof performance !== "undefined" ? performance.now() : 0;
function laco() {
  raf = requestAnimationFrame(laco);
  const t = ((performance.now() - t0) / 1000) * 0.55; // giro e animacoes lentos
  for (const c of CENAS) if (c.vis) c.quadro(t);
}

/** Maquete 3D animada do card de modulo. Arrastar gira; sem zoom nem pan. */
/** `placa`: cor da base sob a maquete (no tema claro do site a base escura pesa). */
export function MaqueteModulo({ tipo, placa }: { tipo: string; placa?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const montar = MAQ[tipo];
    if (!el || !montar) return;

    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.domElement.style.display = "block";
    el.appendChild(r.domElement);

    const sc = new THREE.Scene();
    // intensidades multiplicadas por pi: o three atual usa luz fisica, a maquete foi afinada no modo antigo
    sc.add(new THREE.HemisphereLight(PAL.hemiS, PAL.hemiG, PAL.hemi * Math.PI));
    const sol = new THREE.DirectionalLight(0xffffff, PAL.sol * Math.PI);
    sol.position.set(8, 16, 10);
    sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024);
    Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 16, bottom: -12 });
    sol.shadow.bias = -0.0005;
    sc.add(sol);
    const fill = new THREE.DirectionalLight(0xffffff, PAL.fill * Math.PI);
    fill.position.set(-10, 6, -8);
    sc.add(fill);
    const base = caixa(sc, 24, 0.5, 9, "placa", 0, -0.25, 0);
    base.castShadow = false;
    if (placa !== undefined) (base.material as THREE.MeshStandardMaterial).color.setHex(placa);

    const g = new THREE.Group();
    sc.add(g);
    const m: Maquete = montar(g);

    const cam = new THREE.PerspectiveCamera(26, 1, 0.5, 300);
    const alvo = new THREE.Vector3(0, m.alvoY, 0);
    cam.position.copy(alvo).add(new THREE.Vector3(0.55, 0.55, 1));
    const ctl = new OrbitControls(cam, r.domElement);
    Object.assign(ctl, {
      enableZoom: false, enablePan: false, enableDamping: true, dampingFactor: 0.08,
      autoRotate: true, autoRotateSpeed: 0.3, rotateSpeed: 0.6, minPolarAngle: 0.55, maxPolarAngle: 1.38,
    });
    ctl.target.copy(alvo);

    const ajustar = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      r.setSize(w, h, false);
      r.domElement.style.width = w + "px";
      r.domElement.style.height = h + "px";
      cam.aspect = w / h;
      const meia = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      const d = Math.max(m.meio / (meia * cam.aspect), m.alto / meia) * 1.22;
      // empurra a maquete para baixo: o topo do card fica para o nome
      cam.setViewOffset(w, h, 0, -h * 0.09, w, h);
      // o OrbitControls pode deixar a camera sobre o alvo antes do primeiro ajuste (vista de dentro
      // da maquete); nesse caso volta para a direcao inicial
      const dir = cam.position.clone().sub(alvo);
      if (dir.lengthSq() < 1e-6) dir.set(0.55, 0.55, 1);
      cam.position.copy(alvo).add(dir.normalize().multiplyScalar(d));
      cam.updateProjectionMatrix();
    };
    ajustar();
    const ro = new ResizeObserver(ajustar);
    ro.observe(el);

    const cena: Cena = {
      vis: true,
      quadro: (t) => { m.anim?.(t); ctl.update(); r.render(sc, cam); },
    };
    const io = new IntersectionObserver(([e]) => { cena.vis = e.isIntersecting; });
    io.observe(el);
    CENAS.add(cena);
    if (!raf) raf = requestAnimationFrame(laco);

    return () => {
      CENAS.delete(cena);
      if (!CENAS.size) { cancelAnimationFrame(raf); raf = 0; }
      ro.disconnect();
      io.disconnect();
      ctl.dispose();
      sc.traverse((o) => {
        const k = o as THREE.Mesh;
        k.geometry?.dispose();
        const mt = k.material;
        if (Array.isArray(mt)) mt.forEach((x) => x.dispose()); else mt?.dispose();
      });
      r.dispose();
      r.domElement.remove();
    };
  }, [tipo, placa]);

  return <div ref={ref} className="absolute inset-0 cursor-grab active:cursor-grabbing" />;
}
