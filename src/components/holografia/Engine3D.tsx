import React, { useEffect } from "react";
import * as THREE from "three";

export function useThreeJS(threeRef: any) {
  useEffect(() => {
    // ========== VARIÁVEIS GLOBAIS ==========
    let animId: number;
    let ren: THREE.WebGLRenderer;
    let scene: THREE.Scene;
    let cam: THREE.PerspectiveCamera;
    let body: THREE.Group;
    let meshMap: Record<string, THREE.Mesh | THREE.Group> = {};

    // Elementos visuais
    let scan: THREE.Mesh, scan2: THREE.Mesh, scan3: THREE.Mesh;
    let pts: THREE.Points;
    let orbitRings: { mesh: THREE.Mesh; baseOp: number; type: string }[] = [];
    let pillars: THREE.Mesh[] = [];
    let markerGroup: THREE.Group;

    // Controles
    let drag = false;
    let px = 0,
      py = 0;
    let ry = 0,
      rx = 0;
    let t = 0;

    // Luzes
    let pl1: THREE.PointLight, pl2: THREE.PointLight, pl3: THREE.PointLight;
    let topSpot: THREE.SpotLight;
    let heartLight: THREE.PointLight;
    let rimLight: THREE.PointLight;

    // Grupos especiais
    let dnaGroup: THREE.Group;
    let neuralGroup: THREE.Group;
    let energyField: THREE.Mesh;
    let labelGroup: THREE.Group;
    let labelSprites: Record<string, THREE.Sprite> = {};
    let vasGroup: THREE.Group;

    // Interação
    let raycaster: THREE.Raycaster;
    let mouse: THREE.Vector2;

    // ========== FUNÇÃO AUXILIAR: makeSprite ==========
    const makeSprite = (text: string, col = "#D4AF37") => {
      const cv = document.createElement("canvas");
      cv.width = 280;
      cv.height = 60;
      const c = cv.getContext("2d");
      if (!c) return new THREE.Sprite();

      c.clearRect(0, 0, 280, 60);
      c.fillStyle = "rgba(4,3,0,0.92)";
      c.fillRect(0, 0, 280, 60);

      c.shadowColor = col;
      c.shadowBlur = 6;
      c.strokeStyle = col;
      c.lineWidth = 0.8;
      c.strokeRect(0.4, 0.4, 279.2, 59.2);
      c.shadowBlur = 0;

      c.fillStyle = col;
      c.fillRect(0, 0, 3, 60);

      c.fillStyle = col;
      c.font = "bold 12px Orbitron, monospace";
      c.textAlign = "left";
      c.textBaseline = "middle";
      c.shadowColor = col;
      c.shadowBlur = 8;
      c.fillText(text, 12, 30);

      const tex = new THREE.CanvasTexture(cv);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false });
      const sp = new THREE.Sprite(mat);
      sp.scale.set(0.62, 0.135, 1);
      return sp;
    };

    // ========== SETUP: Configuração da cena ==========
    const setup = () => {
      const cont = document.getElementById("three-canvas");
      if (!cont || cont.children.length > 0) return;

      const rect = cont.getBoundingClientRect();
      let W = rect.width || 900;
      let H = rect.height || 700;

      // ========== CENA ==========
      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x010100, 0.042);

      // ========== CÂMERA ==========
      cam = new THREE.PerspectiveCamera(42, W / H, 0.01, 80);
      cam.position.set(0, 0.6, 5.2);
      cam.lookAt(0, 0.55, 0);
      let camZ = 5.2;

      // ========== RENDERER ==========
      ren = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        logarithmicDepthBuffer: true,
        powerPreference: "high-performance",
      });
      ren.setSize(W, H);
      ren.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      ren.toneMapping = THREE.ACESFilmicToneMapping;
      ren.toneMappingExposure = 1.22;
      cont.appendChild(ren.domElement);

      // ========== RAYCASTER ==========
      raycaster = new THREE.Raycaster();
      mouse = new THREE.Vector2();

      // ========== ILUMINAÇÃO ==========
      scene.add(new THREE.AmbientLight(0x050403, 2.0));

      const key = new THREE.DirectionalLight(0xffdd88, 0.9);
      key.position.set(2, 8, 4);
      scene.add(key);

      pl1 = new THREE.PointLight(0x0044cc, 4.5, 18);
      pl1.position.set(-4, 2, 1);
      scene.add(pl1);

      pl2 = new THREE.PointLight(0x00ffdd, 2.8, 12);
      pl2.position.set(3, 1, -2);
      scene.add(pl2);

      pl3 = new THREE.PointLight(0xff8800, 1.6, 10);
      pl3.position.set(0, -2.5, 2);
      scene.add(pl3);

      topSpot = new THREE.SpotLight(0x0088ff, 8, 22, Math.PI / 6, 0.55, 1.4);
      topSpot.position.set(0, 7, 0);
      topSpot.target.position.set(0, 0.6, 0);
      scene.add(topSpot);
      scene.add(topSpot.target);

      heartLight = new THREE.PointLight(0xff1122, 0, 1.5);
      heartLight.position.set(-0.083, 1.226, 0.08);
      scene.add(heartLight);

      rimLight = new THREE.PointLight(0xaa44ff, 1.8, 14);
      rimLight.position.set(0, 1.2, -3);
      scene.add(rimLight);

      // ========== CAMPO DE ENERGIA ==========
      const efGeo = new THREE.SphereGeometry(2.0, 32, 32);
      const efMat = new THREE.MeshBasicMaterial({
        color: 0x001133,
        transparent: true,
        opacity: 0.0,
        side: THREE.BackSide,
      });
      energyField = new THREE.Mesh(efGeo, efMat);
      energyField.position.y = 0.4;
      scene.add(energyField);

      // ========== CHÃO ==========
      const gr = new THREE.GridHelper(22, 44, 0xd4af37, 0x0a0600);
      gr.position.y = -1.65;
      if (gr.material instanceof THREE.Material) {
        gr.material.opacity = 0.2;
        gr.material.transparent = true;
      }
      scene.add(gr);

      // Anéis da plataforma
      ([
        [0.85, 0.014, 0xd4af37, 0.95],
        [0.65, 0.009, 0x00ccff, 0.8],
        [0.48, 0.007, 0xd4af37, 0.6],
        [0.3, 0.005, 0xaa44ff, 0.5],
      ] as [number, number, number, number][]).forEach(([r, th, col, op]) => {
        const m = new THREE.Mesh(
          new THREE.TorusGeometry(r, th, 8, 90),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op })
        );
        m.rotation.x = Math.PI / 2;
        m.position.y = -1.64;
        scene.add(m);
        orbitRings.push({ mesh: m, baseOp: op, type: "floor" });
      });

      // Anéis de varredura do corpo
      ([
        [0.82, 0.007, 0x00ccff, 0.35, 0, Math.PI / 2 + 0.35, "mid"],
        [0.66, 0.006, 0xd4af37, 0.3, 0.8, Math.PI / 2 - 0.25, "chest"],
        [0.52, 0.007, 0xaa44ff, 0.4, 1.69, Math.PI / 2, "head"],
      ] as [number, number, number, number, number, number, string][]).forEach(([r, th, col, op, y, rx, type]) => {
        const m = new THREE.Mesh(
          new THREE.TorusGeometry(r, th, 6, 72),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op })
        );
        m.rotation.x = rx;
        m.position.y = y;
        scene.add(m);
        orbitRings.push({ mesh: m, baseOp: op, type: type });
      });

      // Pilares holográficos
      [
        [-1.2, -0.5, 0xd4af37, 0.25],
        [1.2, -0.5, 0xd4af37, 0.25],
        [-1.2, 0.5, 0x00ccff, 0.2],
        [1.2, 0.5, 0x00ccff, 0.2],
        [0, 1.4, 0xaa44ff, 0.18],
      ].forEach(([x, z, col, op]) => {
        const m = new THREE.Mesh(
          new THREE.CylinderGeometry(0.008, 0.008, 4.8, 5),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op })
        );
        m.position.set(x as number, 0.4, z as number);
        scene.add(m);
        pillars.push(m);
      });

      // ========== CORPO HUMANO ==========
      body = new THREE.Group();
      scene.add(body);

      const M = (col: number, op: number, emC: number, emI = 0.6, _extra?: any) =>
        new THREE.MeshPhongMaterial({
          color: col,
          emissive: new THREE.Color(emC),
          emissiveIntensity: emI,
          transparent: true,
          opacity: op,
          shininess: 180,
          side: THREE.DoubleSide,
          depthWrite: false,
        });

      const wire = (geo: THREE.BufferGeometry, col: number, op = 0.85) =>
        new THREE.LineSegments(
          new THREE.EdgesGeometry(geo, 12),
          new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })
        );

      const part = (
        name: string,
        geo: THREE.BufferGeometry,
        x: number,
        y: number,
        z: number,
        rx = 0,
        ry = 0,
        rz = 0,
        col = 0x00ccff,
        op = 0.4,
        wc = 0xd4af37,
        ec = 0x001133,
        emI = 0.58
      ) => {
        const mesh = new THREE.Mesh(geo, M(col, op, ec, emI));
        mesh.position.set(x, y, z);
        mesh.rotation.set(rx, ry, rz);
        mesh.name = name;
        mesh.add(wire(geo, wc, 0.75));
        body.add(mesh);
        meshMap[name] = mesh;
        return mesh;
      };

      // TORSO
      const torsoProfile = [
        new THREE.Vector2(0.2, 0.56),
        new THREE.Vector2(0.265, 0.66),
        new THREE.Vector2(0.235, 0.74),
        new THREE.Vector2(0.195, 0.83),
        new THREE.Vector2(0.215, 0.94),
        new THREE.Vector2(0.265, 1.06),
        new THREE.Vector2(0.28, 1.18),
        new THREE.Vector2(0.285, 1.28),
        new THREE.Vector2(0.26, 1.36),
        new THREE.Vector2(0.095, 1.44),
        new THREE.Vector2(0.082, 1.52),
      ];
      const torsoGeo = new THREE.LatheGeometry(torsoProfile, 28);
      const torsoMesh = new THREE.Mesh(torsoGeo, M(0x004466, 0.38, 0x001133, 0.55));
      torsoMesh.name = "torso";
      torsoMesh.add(wire(torsoGeo, 0xd4af37, 0.55));
      body.add(torsoMesh);
      meshMap["torso"] = torsoMesh;
      meshMap["chest"] = torsoMesh;
      meshMap["abdomen"] = torsoMesh;
      meshMap["pelvis"] = torsoMesh;
      meshMap["neck"] = torsoMesh;

      // CABEÇA
      const headGeo = new THREE.SphereGeometry(0.188, 28, 28);
      const headMesh = new THREE.Mesh(headGeo, M(0x003355, 0.48, 0x001144, 0.62));
      headMesh.scale.y = 1.12;
      headMesh.position.set(0, 1.694, 0);
      headMesh.name = "head";
      headMesh.add(wire(headGeo, 0x22aaff, 0.65));
      body.add(headMesh);
      meshMap["head"] = headMesh;

      // ÓRGÃOS
      part("brain", new THREE.SphereGeometry(0.128, 22, 22), 0, 1.74, 0, 0, 0, 0, 0x001144, 0.3, 0x0055cc, 0x000a22);
      part("eye_L", new THREE.SphereGeometry(0.03, 12, 12), -0.077, 1.7, 0.165, 0, 0, 0, 0x001166, 0.9, 0x0099ff, 0x001133, 0.85);
      part("eye_R", new THREE.SphereGeometry(0.03, 12, 12), 0.077, 1.7, 0.165, 0, 0, 0, 0x001166, 0.9, 0x0099ff, 0x001133, 0.85);

      const heartGroup = new THREE.Group();
      heartGroup.position.set(-0.083, 1.226, 0.072);
      const hGeo = new THREE.SphereGeometry(0.092, 18, 18);
      const hMesh = new THREE.Mesh(hGeo, M(0xaa0022, 0.86, 0xff1133, 1.1));
      hMesh.name = "heart";
      hMesh.add(wire(hGeo, 0xff3355, 0.9));
      heartGroup.add(hMesh);
      heartGroup.name = "heart";
      body.add(heartGroup);
      meshMap["heart"] = hMesh;

      const lungLGeo = new THREE.SphereGeometry(0.115, 18, 18);
      const lungLMesh = new THREE.Mesh(lungLGeo, M(0x001a44, 0.6, 0x0055bb, 0.68));
      lungLMesh.scale.set(0.82, 1.32, 0.82);
      lungLMesh.position.set(-0.17, 1.224, 0.018);
      lungLMesh.name = "lung_L";
      lungLMesh.add(wire(lungLGeo, 0x0066cc, 0.6));
      body.add(lungLMesh);
      meshMap["lung_L"] = lungLMesh;

      const lungRMesh = lungLMesh.clone();
      lungRMesh.position.set(0.17, 1.224, 0.018);
      lungRMesh.name = "lung_R";
      body.add(lungRMesh);
      meshMap["lung_R"] = lungRMesh;

      part("liver", new THREE.SphereGeometry(0.098, 16, 16), 0.1, 0.9, 0.03, 0, 0, 0, 0x663300, 0.62, 0xbb6600, 0x221100);
      part("kidney_L", new THREE.SphereGeometry(0.064, 16, 16), -0.178, 0.84, -0.045, 0, 0, 0, 0x552200, 0.62, 0x996633, 0x221100);
      part("kidney_R", new THREE.SphereGeometry(0.064, 16, 16), 0.178, 0.84, -0.045, 0, 0, 0, 0x552200, 0.62, 0x996633, 0x221100);
      part("stomach", new THREE.SphereGeometry(0.082, 14, 14), -0.065, 0.935, 0.04, 0, 0, 0, 0x333300, 0.52, 0x888800, 0x1a1a00);
      part("spleen", new THREE.SphereGeometry(0.07, 14, 14), -0.2, 0.88, -0.02, 0, 0, -0.2, 0x440022, 0.58, 0xaa0055, 0x220011);
      part("pancreas", new THREE.SphereGeometry(0.058, 12, 12), 0.02, 0.88, -0.04, 0, 0, 0.3, 0x443300, 0.55, 0xbb7700, 0x221800);
      part("bladder", new THREE.SphereGeometry(0.06, 12, 12), 0, 0.62, 0.07, 0, 0, 0, 0x003355, 0.55, 0x006699, 0x001122);
      part("thyroid", new THREE.SphereGeometry(0.038, 12, 12), 0, 1.494, 0.076, 0, 0, 0, 0x004444, 0.68, 0x00bbaa, 0x001111, 0.76);
      part("spine", new THREE.CylinderGeometry(0.022, 0.024, 1.7, 8), 0, 0.68, -0.118, 0, 0, 0, 0x334422, 0.5, 0x88cc44, 0x111800);

      // MEMBROS
      part("shoulder_L", new THREE.SphereGeometry(0.088, 16, 16), -0.332, 1.375, 0, 0, 0, 0, 0x003d55, 0.45, 0xd4af37, 0x001020);
      part("shoulder_R", new THREE.SphereGeometry(0.088, 16, 16), 0.332, 1.375, 0, 0, 0, 0, 0x003d55, 0.45, 0xd4af37, 0x001020);
      part("arm_L", new THREE.CylinderGeometry(0.062, 0.052, 0.38, 14), -0.385, 1.09, 0, 0, 0, 0.24, 0x003d55, 0.44, 0xd4af37, 0x001020);
      part("arm_R", new THREE.CylinderGeometry(0.062, 0.052, 0.38, 14), 0.385, 1.09, 0, 0, 0, -0.24, 0x003d55, 0.44, 0xd4af37, 0x001020);
      part("hand_L", new THREE.SphereGeometry(0.058, 12, 12), -0.47, 0.555, 0, 0, 0, 0, 0x003d55, 0.44, 0xd4af37, 0x001020);
      part("hand_R", new THREE.SphereGeometry(0.058, 12, 12), 0.47, 0.555, 0, 0, 0, 0, 0x003d55, 0.44, 0xd4af37, 0x001020);
      part("thigh_L", new THREE.CylinderGeometry(0.098, 0.078, 0.46, 16), -0.142, 0.375, 0, 0, 0, 0.055, 0x003d55, 0.44, 0xd4af37, 0x001020);
      part("thigh_R", new THREE.CylinderGeometry(0.098, 0.078, 0.46, 16), 0.142, 0.375, 0, 0, 0, -0.055, 0x003d55, 0.44, 0xd4af37, 0x001020);
      part("knee_L", new THREE.SphereGeometry(0.065, 14, 14), -0.152, 0.1, 0.028, 0, 0, 0, 0x003d55, 0.44, 0xd4af37, 0x001020);
      part("knee_R", new THREE.SphereGeometry(0.065, 14, 14), 0.152, 0.1, 0.028, 0, 0, 0, 0x003d55, 0.44, 0xd4af37, 0x001020);
      part("shin_L", new THREE.CylinderGeometry(0.065, 0.052, 0.42, 14), -0.152, -0.172, 0, 0, 0, 0, 0x003d55, 0.44, 0xd4af37, 0x001020);
      part("shin_R", new THREE.CylinderGeometry(0.065, 0.052, 0.42, 14), 0.152, -0.172, 0, 0, 0, 0, 0x003d55, 0.44, 0xd4af37, 0x001020);
      part("foot_L", new THREE.SphereGeometry(0.062, 12, 12), -0.152, -0.408, 0.052, 0.3, 0, 0, 0x003d55, 0.44, 0xd4af37, 0x001020);
      part("foot_R", new THREE.SphereGeometry(0.062, 12, 12), 0.152, -0.408, 0.052, 0.3, 0, 0, 0x003d55, 0.44, 0xd4af37, 0x001020);
      part("skin", new THREE.SphereGeometry(0.38, 22, 22), 0, 1.3, 0, 0, 0, 0, 0x112233, 0.04, 0x224488, 0x111122, 0.18);

      // ========== SISTEMA VASCULAR ==========
      vasGroup = new THREE.Group();
      scene.add(vasGroup);
      const artMat = new THREE.LineBasicMaterial({ color: 0xff1122, transparent: true, opacity: 0.45 });
      const veinMat = new THREE.LineBasicMaterial({ color: 0x1155ee, transparent: true, opacity: 0.38 });

      const ARTERIES = [
        [[-0.083, 1.23, 0.08], [-0.05, 1.0, 0.04], [0, 0.8, 0.0], [0, 0.6, -0.05]],
        [[-0.083, 1.23, 0.08], [-0.18, 1.22, 0.02], [-0.24, 1.08, 0.0]],
        [[-0.083, 1.23, 0.08], [0.17, 1.22, 0.02], [0.24, 1.08, 0.0]],
      ];
      ARTERIES.forEach((pts) => {
        const p3 = pts.map((p) => new THREE.Vector3(...p));
        vasGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p3), artMat.clone()));
      });

      // ========== DNA HELICOIDAL ==========
      dnaGroup = new THREE.Group();
      dnaGroup.position.set(0, 2.08, 0);
      const helixR = 0.11,
        helixH = 0.78,
        turns = 3.5,
        HN = 100;
      const dpts1 = [],
        dpts2 = [];
      for (let i = 0; i <= HN; i++) {
        const a = (i / HN) * Math.PI * 2 * turns;
        const y = (i / HN) * helixH;
        dpts1.push(new THREE.Vector3(Math.cos(a) * helixR, y, Math.sin(a) * helixR));
        dpts2.push(new THREE.Vector3(Math.cos(a + Math.PI) * helixR, y, Math.sin(a + Math.PI) * helixR));
      }
      dnaGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(dpts1), new THREE.LineBasicMaterial({ color: 0x00ccff, transparent: true, opacity: 1.0 })));
      dnaGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(dpts2), new THREE.LineBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 1.0 })));
      scene.add(dnaGroup);

      // ========== CONEXÕES NEURAIS ==========
      neuralGroup = new THREE.Group();
      const OP: Record<string, number[]> = { brain: [0, 1.74, 0], heart: [-0.083, 1.226, 0.08], spine: [0, 0.68, -0.118] };
      const CONN = [["brain", "heart"], ["brain", "spine"]];
      CONN.forEach(([a, b]) => {
        const pa = OP[a],
          pb = OP[b];
        if (pa && pb) {
          const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...pa), new THREE.Vector3(...pb)]), new THREE.LineBasicMaterial({ color: 0x0066ff, transparent: true, opacity: 0.15 }));
          l.userData = { baseOp: 0.15 };
          neuralGroup.add(l);
        }
      });
      scene.add(neuralGroup);

      // ========== LABELS ==========
      labelGroup = new THREE.Group();
      const NAMES: Record<string, string> = { head: "CABEÇA", brain: "CÉREBRO", heart: "CORAÇÃO", liver: "FÍGADO" };
      Object.entries(NAMES).forEach(([name, label]) => {
        const m = meshMap[name];
        if (!m) return;
        const sp = makeSprite(label);
        sp.position.set(m.position.x + 0.24, m.position.y + 0.06, m.position.z);
        labelGroup.add(sp);
        labelSprites[name] = sp;
      });
      scene.add(labelGroup);

      // ========== FEIXES DE VARREDURA ==========
      const mkScan = (col: number, op: number, thick = 0.04) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, thick), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: THREE.DoubleSide }));
        m.position.set(0, -1.65, 0.18);
        scene.add(m);
        return m;
      };
      scan = mkScan(0xd4af37, 0.42);
      scan2 = mkScan(0x00aaff, 0.26, 0.028);
      scan3 = mkScan(0x00ff88, 0.16, 0.018);

      // ========== PARTÍCULAS ==========
      const pN = 680;
      const pPos = new Float32Array(pN * 3);
      for (let i = 0; i < pN; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 1.4 + Math.random() * 3.2;
        pPos[i * 3] = Math.cos(a) * r;
        pPos[i * 3 + 1] = (Math.random() - 0.08) * 5.2;
        pPos[i * 3 + 2] = Math.sin(a) * r;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
      pts = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.022, transparent: true, opacity: 0.52, color: 0xd4af37 }));
      scene.add(pts);

      markerGroup = new THREE.Group();
      scene.add(markerGroup);

      // ========== CONTROLES ==========
      const el = ren.domElement;
      const dn = (e: any) => {
        drag = true;
        px = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
        py = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
      };
      const up = () => (drag = false);
      const mv = (e: any) => {
        if (!drag) return;
        const cx = e.clientX ?? e.touches?.[0]?.clientX ?? px;
        const cy = e.clientY ?? e.touches?.[0]?.clientY ?? py;
        ry += (cx - px) * 0.01;
        rx = Math.max(-0.55, Math.min(0.55, rx + (cy - py) * 0.007));
        body.rotation.y = ry;
        body.rotation.x = rx;
        px = cx;
        py = cy;
      };
      el.addEventListener("mousedown", dn);
      el.addEventListener("mouseup", up);
      el.addEventListener("mousemove", mv);

      const loop = () => {
        animId = requestAnimationFrame(loop);
        t += 0.016;

        if (meshMap.heart) {
          const hb = Math.pow(Math.max(0, Math.sin(t * 3.77)), 8);
          const sc = 1 + hb * 0.28;
          meshMap.heart.scale.setScalar(sc);
          heartLight.intensity = hb * 16;
        }

        if (!drag) {
          ry += 0.002;
          body.rotation.y = ry;
        }

        dnaGroup.rotation.y = t * 0.95;
        energyField.scale.setScalar(1 + Math.sin(t * 0.28) * 0.025);

        // Pulsos Neurais
        neuralGroup.children.forEach((l: any, i) => {
          if (l.material) {
            l.material.opacity = (l.userData.baseOp || 0.055) + Math.sin(t * 2.5 + i) * 0.04;
          }
        });

        // Pulsos Vasculares
        vasGroup.children.forEach((l: any, i) => {
          if (l.material) {
            l.material.opacity = 0.12 + Math.sin(t * 1.8 + i) * 0.08;
          }
        });

        // Pulsação dos Pilares
        pillars.forEach((p, i) => {
          if (p.material) {
            (p.material as THREE.MeshBasicMaterial).opacity = 0.07 + Math.sin(t * 0.6 + i) * 0.035;
          }
        });

        scan.position.y = -1.65 + (Math.sin(t * 0.35) + 1) * 2.05;
        scan2.position.y = -1.65 + (Math.sin(t * 0.35 + Math.PI * 0.67) + 1) * 2.05;
        scan3.position.y = -1.65 + (Math.sin(t * 0.35 + Math.PI * 1.33) + 1) * 2.05;

        ren.render(scene, cam);
      };
      loop();

      threeRef.current = {
        resize: () => {
          const r = cont.getBoundingClientRect();
          cam.aspect = r.width / r.height;
          cam.updateProjectionMatrix();
          ren.setSize(r.width, r.height);
        },
        highlight: (names: string[], color: string) => {
          const sc = parseInt(color.replace("#", "0x"));
          Object.values(meshMap).forEach((m: any) => {
            m.material.color.setHex(0x003d55);
            m.material.opacity = 0.44;
            m.userData.hit = false;
          });
          while (markerGroup.children.length) markerGroup.remove(markerGroup.children[0]);
          names.forEach((n) => {
            const m = meshMap[n] as any;
            if (m) {
              m.material.color.setHex(sc);
              m.material.opacity = 0.94;
              m.userData.hit = true;
              if (labelSprites[n]) labelSprites[n].material.opacity = 0.97;
            }
          });
        },
        reset: () => {
          Object.values(meshMap).forEach((m: any) => {
            m.material.color.setHex(0x003d55);
            m.material.opacity = 0.44;
            m.userData.hit = false;
          });
          while (markerGroup.children.length) markerGroup.remove(markerGroup.children[0]);
          Object.values(labelSprites).forEach((s) => (s.material.opacity = 0));
        },
      };
    };
    setup();
    return () => cancelAnimationFrame(animId);
  }, [threeRef]);

  return null;
}

export const Engine3D: React.FC<{ threeRef: any }> = ({ threeRef }) => {
  useThreeJS(threeRef);
  return <div id="three-canvas" style={{ width: "100%", height: "100%" }} />;
};
