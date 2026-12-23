// Apertura 3D LaHellyEscape: atterraggio procedurale con Three.js (nessun modello esterno)
(() => {
  'use strict';
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const DURATION = 6.4;          // secondi prima che l'apertura si chiuda
  const TOUCHDOWN = 2.8;         // istante del contatto ruote-pista
  const LOAD_TIMEOUT = 4000;     // ms: oltre, si entra direttamente nel sito

  // Livrea: cambia qui colori e nome
  const LIVERY = {
    name: 'LaHellyEscape',
    white: '#fff8f9', wine: '#6d1238', wineDark: '#3d0a22',
    gold: '#d3a964', blush: '#ecbccb'
  };

  const overlay = document.getElementById('landing');
  if (!overlay) return;
  const root = document.documentElement;
  const canvas = overlay.querySelector('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let scene3d = null, loading = null, raf = 0, startedAt = 0, loadTimer = 0;

  const isOpen = () => overlay.style.display !== 'none';
  const skip = () => overlay.classList.add('l-end');

  function close() {
    cancelAnimationFrame(raf);
    clearTimeout(loadTimer);
    overlay.style.display = 'none';
    root.style.overflow = '';
  }

  function play() {
    cancelAnimationFrame(raf);
    clearTimeout(loadTimer);
    overlay.classList.remove('l-end', 'l-ready');
    overlay.style.display = 'none';
    void overlay.offsetWidth;    // riavvia le animazioni CSS
    overlay.style.display = '';
    root.style.overflow = 'hidden';
    loadTimer = setTimeout(skip, LOAD_TIMEOUT);

    // il font va caricato prima di disegnare la scritta sulla fusoliera
    loading ||= Promise.all([
      import(THREE_URL),
      document.fonts.load('500 150px "Bodoni Moda"').catch(() => {})
    ]).then(([THREE]) => createScene(THREE, canvas));
    loading.then(s => {
      if (!isOpen() || overlay.classList.contains('l-end')) return;
      clearTimeout(loadTimer);
      scene3d = s;
      overlay.classList.add('l-ready');
      startedAt = performance.now();
      const frame = now => {
        const t = Math.max(0, (now - startedAt) / 1000);
        scene3d.render(t);
        if (t >= DURATION) skip();
        if (isOpen()) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }).catch(err => {            // CDN non raggiungibile o WebGL assente
      console.warn('Apertura 3D non disponibile:', err);
      skip();
    });
  }

  function createScene(THREE, canvas) {
    const { MathUtils: M, Vector3 } = THREE;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#f0c0c0', 350, 1400);
    const camera = new THREE.PerspectiveCamera(35, 1, 1, 4000);

    /* ---------- helper ---------- */
    const mat = (color, o = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.15, ...o });
    const mesh = (geo, material, parent, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(geo, material);
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    const texture = (w, h, draw) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return t;
    };

    const white = mat(LIVERY.white, { roughness: 0.35 });
    const wine = mat(LIVERY.wine);
    const gold = mat(LIVERY.gold, { metalness: 0.6, roughness: 0.3 });
    const metal = mat('#b9b2b8', { metalness: 0.8, roughness: 0.3 });
    const dark = mat('#241019', { roughness: 0.8 });

    /* ---------- cielo, sole, nuvole ---------- */
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(2500, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
        fragmentShader: `varying float h;
          void main(){
            vec3 low = vec3(.985,.86,.80), mid = vec3(.90,.62,.70), top = vec3(.55,.27,.45);
            vec3 c = mix(low, mid, smoothstep(0.0, 0.14, h));
            gl_FragColor = vec4(mix(c, top, smoothstep(0.12, 0.55, h)), 1.0);
          }`
      })
    );
    scene.add(sky);

    const soft = texture(128, 128, g => {
      const r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      r.addColorStop(0, 'rgba(255,255,255,1)');
      r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    });
    const sprite = (color, opacity, sx, sy, x, y, z, fog = false) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial(
        { map: soft, color, opacity, transparent: true, depthWrite: false, fog }));
      s.scale.set(sx, sy, 1); s.position.set(x, y, z); scene.add(s);
      return s;
    };
    const sun = sprite('#ffe2ae', 1, 260, 260, -420, 70, -900);
    sprite('#fff3d6', 1, 110, 110, -420, 70, -899);
    for (let i = 0; i < 16; i++) {
      sprite('#ffe9ea', 0.45, 170 + (i % 4) * 50, 30 + (i % 3) * 10,
        -900 + i * 120, 90 + ((i * 47) % 110), -700 - (i % 5) * 40);
    }

    /* ---------- luci ---------- */
    scene.add(new THREE.HemisphereLight('#ffe8ee', '#5b2a40', 1.7));
    const key = new THREE.DirectionalLight('#ffd9b0', 2.4);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, far: 300 });
    scene.add(key, key.target);

    /* ---------- terreno, pista, skyline ---------- */
    const flat = (w, h, material, y) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
      m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true;
      scene.add(m);
      return m;
    };
    flat(6000, 3000, mat('#8a3a5c', { roughness: 1 }), -0.1);
    flat(3000, 44, mat('#4a2234', { roughness: 0.9 }), 0);
    const paint = new THREE.MeshStandardMaterial({ color: '#fbe6d3', roughness: 0.8 });
    const lamp = new THREE.MeshBasicMaterial({ color: '#ffd68a' });
    const bulb = new THREE.SphereGeometry(0.35, 8, 8);
    for (let x = -600; x <= 600; x += 22) flat(11, 0.9, paint, 0.03).position.x = x;
    for (const z of [-19, 19]) flat(3000, 0.6, paint, 0.03).position.z = z;
    for (let x = -600; x <= 600; x += 14) {
      for (const z of [-23, 23]) {
        const l = new THREE.Mesh(bulb, lamp);
        l.position.set(x, 0.4, z); scene.add(l);
      }
    }
    const city = mat('#b56a86', { roughness: 1 });
    for (let i = 0; i < 150; i++) {
      const h = 8 + ((i * 37) % 31) + (i % 19 === 0 ? 45 : 0);
      const b = new THREE.Mesh(new THREE.BoxGeometry(7 + (i % 5) * 2, h, 8), city);
      b.position.set(-900 + i * 12, h / 2, -420 - ((i * 53) % 90));
      scene.add(b);
    }

    /* ---------- aereo ---------- */
    const plane = new THREE.Group();     // posizione
    const pitch = new THREE.Group();     // assetto, fulcro sul carrello principale
    const body = new THREE.Group();      // modello, asse fusoliera a y = 0
    pitch.position.x = -3;
    body.position.set(3, 6.2, 0);
    pitch.add(body); plane.add(pitch); scene.add(plane);

    // Fusoliera: sezioni circolari [x, raggio, centroY], muso verso +x
    const profile = [
      [-30, 0.3, 1.9], [-27, 1.0, 1.6], [-22, 1.9, 1.05], [-16, 2.7, 0.35], [-11, 3, 0],
      [0, 3, 0], [10, 3, 0], [18, 3, 0], [22, 2.88, -0.05], [25, 2.5, -0.15],
      [27.5, 1.85, -0.3], [29.2, 1.05, -0.45], [30, 0.02, -0.55]
    ];
    const curve = k => new THREE.SplineCurve(profile.map(p => new THREE.Vector2(p[0], p[k])));
    const radius = curve(1), centre = curve(2);

    function fuselageGeometry(rows = 240, seg = 72) {
      const pos = [], uv = [], idx = [];
      const rPts = radius.getPoints(rows), cPts = centre.getPoints(rows);
      for (let i = 0; i <= rows; i++) {
        const { x, y: r } = rPts[i];
        for (let j = 0; j <= seg; j++) {
          const a = (j / seg) * Math.PI * 2;          // 0 = sopra, PI/2 = fianco destro
          pos.push(x, cPts[i].y + r * Math.cos(a), r * Math.sin(a));
          uv.push((x + 30) / 60, j / seg);
        }
      }
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < seg; j++) {
          const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1;
          idx.push(a, b, c, b, d, c);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    const skin = texture(4096, 1024, (g, W, H) => {
      const px = x => ((x + 30) / 60) * W;
      const py = deg => (1 - deg / 360) * H;
      g.fillStyle = LIVERY.white; g.fillRect(0, 0, W, H);

      // ventre bordeaux che risale verso la coda, con filetto oro
      const edge = x => x > -8 ? 122 : 122 - 100 * M.smoothstep(-x, 8, 27);
      g.beginPath();
      for (let x = -30; x <= 30; x += 0.5) g.lineTo(px(x), py(edge(x)));
      for (let x = 30; x >= -30; x -= 0.5) g.lineTo(px(x), py(360 - edge(x)));
      g.closePath();
      g.fillStyle = LIVERY.wine; g.fill();
      g.strokeStyle = LIVERY.gold; g.lineWidth = 16; g.stroke();

      // finestrini, porte, cabina di pilotaggio
      for (const side of [82, 278]) {
        g.fillStyle = LIVERY.wineDark;
        for (let x = -15; x <= 20; x += 1.15) {
          if (Math.abs(x + 1) < 1.2) continue;
          g.beginPath(); g.roundRect(px(x), py(side) - 17, 30, 34, 13); g.fill();
        }
        g.strokeStyle = '#b9778f'; g.lineWidth = 4;
        for (const x of [-17.5, -1.6, 21.6]) {
          g.beginPath(); g.roundRect(px(x), py(side) - 45, 74, 105, 16); g.stroke();
        }
      }
      g.fillStyle = '#1d0b16';
      for (const [from, to] of [[18, 68], [292, 342]]) {
        g.beginPath(); g.roundRect(px(24.3), py(to), px(26.6) - px(24.3), py(from) - py(to), 30); g.fill();
      }

      // nome sui due fianchi (specchiato quanto serve per la mappatura UV)
      g.font = '500 150px "Bodoni Moda", Didot, Georgia, serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = LIVERY.wine;
      for (const [deg, sx, sy] of [[54, 1, -1], [306, -1, 1]]) {
        g.save(); g.translate(px(6), py(deg)); g.scale(sx, sy);
        g.fillText(LIVERY.name, 0, 0, 1600);
        g.restore();
      }
    });
    mesh(fuselageGeometry(), mat('#ffffff', { map: skin, roughness: 0.35 }), body);

    // Superfici estruse da un profilo [x, y]
    function slab(points, depth, material, parent) {
      const shape = new THREE.Shape(points.map(p => new THREE.Vector2(p[0], p[1])));
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.12, bevelSegments: 2
      });
      return mesh(geo, material, parent);
    }

    // Deriva con mappamondo stilizzato
    const tailTex = texture(1024, 1024, (g, W) => {
      g.fillStyle = LIVERY.wine; g.fillRect(0, 0, W, W);
      g.strokeStyle = LIVERY.gold; g.lineWidth = 16;
      const cx = 440, cy = 450, r = 210;
      g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
      g.beginPath(); g.ellipse(cx, cy, r * 0.42, r, 0, 0, 7); g.stroke();
      for (const dy of [-0.5, 0, 0.5]) {
        const half = r * Math.sqrt(1 - dy * dy);
        g.beginPath(); g.moveTo(cx - half, cy + dy * r); g.lineTo(cx + half, cy + dy * r); g.stroke();
      }
      g.lineWidth = 44;
      g.beginPath(); g.moveTo(0, 930); g.quadraticCurveTo(500, 640, 1024, 820); g.stroke();
    });
    const box = { x: -32, y: 1.5, w: 15, h: 13 };   // ingombro della deriva per le UV
    tailTex.repeat.set(1 / box.w, 1 / box.h);
    tailTex.offset.set(-box.x / box.w, -box.y / box.h);
    slab([[-17, 2.2], [-28, 2.4], [-31.5, 14], [-27.5, 14]], 0.36,
      [mat('#ffffff', { map: tailTex }), wine], body).position.z = -0.18;

    // Ala e piano di coda: pianta [x, apertura] ruotata in orizzontale, poi specchiata
    function pair(points, depth, material, y, dihedral, extra) {
      for (const side of [1, -1]) {
        const mirror = new THREE.Group();
        const half = new THREE.Group();
        mirror.scale.z = side;
        half.position.y = y;
        half.rotation.x = -dihedral;
        slab(points, depth, material, half).rotation.x = Math.PI / 2;
        extra?.(half);
        mirror.add(half); body.add(mirror);
      }
    }

    const fans = [];
    const nacelle = new THREE.LatheGeometry(
      [[1.0, -3.6], [1.45, -2.6], [1.8, 0], [1.9, 2], [1.72, 3.2], [1.5, 3.3], [1.42, 2.6]]
        .map(p => new THREE.Vector2(p[0], p[1])), 48).rotateZ(-Math.PI / 2);
    const lip = new THREE.TorusGeometry(1.62, 0.17, 12, 48).rotateY(Math.PI / 2);

    pair([[7, 2], [-11, 29], [-15, 29], [-8, 11], [-8, 2]], 0.45, white, -1.2, 0.09, wing => {
      // winglet
      const tip = new THREE.Group();
      tip.position.set(0, -0.2, 28.9);
      slab([[-11, 0], [-14.6, 4.6], [-16, 4.6], [-15, 0]], 0.25, wine, tip);
      wing.add(tip);
      // motore con pilone e ventola
      const eng = new THREE.Group();
      eng.position.set(3.2, -2.4, 10.5);
      mesh(nacelle, mat(LIVERY.wine, { side: THREE.DoubleSide }), eng);
      mesh(lip, gold, eng, 3.25);
      mesh(new THREE.BoxGeometry(4.5, 1.5, 0.35), white, eng, -1.2, 1.9);
      const fan = new THREE.Group();
      fan.position.x = 2.4;
      for (let i = 0; i < 18; i++) {
        const blade = new THREE.Group();
        blade.rotation.x = (i / 18) * Math.PI * 2;
        mesh(new THREE.BoxGeometry(0.12, 1.15, 0.26), metal, blade, 0, 0.8).rotation.y = 0.5;
        fan.add(blade);
      }
      mesh(new THREE.ConeGeometry(0.45, 1, 24).rotateZ(-Math.PI / 2), gold, fan, 0.35);
      mesh(new THREE.CircleGeometry(1.45, 40).rotateY(Math.PI / 2), dark, eng, 2.1);
      eng.add(fan); fans.push(fan);
      wing.add(eng);
      // carenature dei flap
      for (const [x, z] of [[-6.6, 6], [-9, 16], [-11.6, 22]]) {
        mesh(new THREE.CapsuleGeometry(0.3, 3, 4, 10).rotateZ(Math.PI / 2), white, wing, x, -0.6, z);
      }
    });
    pair([[-21, 1], [-29, 11.5], [-31.5, 11.5], [-27.5, 1]], 0.25, white, 1.0, 0.12);

    // Carrello: perno in alto, così può ripiegarsi
    const gears = [], wheels = [];
    function gear(x, z, r, axles) {
      const g = new THREE.Group();
      const drop = 6.2 - 2.2 - r;              // dal perno al centro ruota
      g.position.set(x, -2.2, z);
      mesh(new THREE.CylinderGeometry(0.24, 0.3, drop, 12), metal, g, 0, -drop / 2);
      for (const ax of axles) {
        for (const side of [-0.65, 0.65]) {
          const w = new THREE.Group();
          w.position.set(ax, -drop, side);
          mesh(new THREE.CylinderGeometry(r, r, 0.65, 28).rotateX(Math.PI / 2), dark, w);
          mesh(new THREE.BoxGeometry(r * 1.1, r * 0.22, 0.7), gold, w);
          g.add(w); wheels.push(w);
        }
      }
      body.add(g); gears.push(g);
    }
    gear(-3, 4.2, 1.05, [-1.15, 1.15]);
    gear(-3, -4.2, 1.05, [-1.15, 1.15]);
    gear(22, 0, 0.85, [0]);

    // Luci di posizione e lampeggianti
    const glow = (color, x, y, z, s) => {
      const l = new THREE.Sprite(new THREE.SpriteMaterial(
        { map: soft, color, blending: THREE.AdditiveBlending, depthWrite: false }));
      l.scale.setScalar(s); l.position.set(x, y, z); body.add(l);
      return l;
    };
    glow('#ff3344', -13, 1.4, -31, 2.6);
    glow('#33ff99', -13, 1.4, 31, 2.6);
    const strobes = [glow('#ffffff', -15, 1.4, 31.2, 5), glow('#ffffff', -15, 1.4, -31.2, 5),
                     glow('#ff5566', 0, 3.6, 0, 3.5)];

    /* ---------- fumo al contatto ---------- */
    const X_END = 0, ROLL = 3.2, SPEED = 40;
    const X_TD = X_END - (SPEED * ROLL) / 2;
    const puffs = Array.from({ length: 36 }, (_, i) => ({
      s: sprite('#fff6f4', 0, 1, 1, 0, 0, 0, true),
      delay: (i % 12) * 0.045,
      z: (i % 2 ? 1 : -1) * (4.2 + (i % 3) * 0.5),
      seed: (i * 0.618) % 1
    }));

    /* ---------- animazione: tutto è funzione di t ---------- */
    const smooth = (a, b, t) => M.smoothstep(t, a, b);
    const xAt = t => {
      if (t < TOUCHDOWN) return X_TD - SPEED * (TOUCHDOWN - t);
      const s = Math.min(t - TOUCHDOWN, ROLL);
      return X_TD + SPEED * s - (SPEED * s * s) / (2 * ROLL);
    };

    let width = 0, height = 0;
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (w === width && h === height) return;
      width = w; height = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    const target = new Vector3();
    function render(t) {
      resize();
      const x = xAt(t);
      const alt = t < TOUCHDOWN ? 30 * ((TOUCHDOWN - t) / TOUCHDOWN) ** 2 : 0;
      plane.position.set(x, alt, 0);

      // discesa a 2.5°, richiamata a 6°, poi il ruotino scende
      pitch.rotation.z = M.degToRad(
        2.5 + 3.5 * smooth(1.6, TOUCHDOWN, t) - 6 * smooth(TOUCHDOWN + 0.4, TOUCHDOWN + 1.6, t));
      // ammortizzatori
      const s = t - TOUCHDOWN;
      body.position.y = 6.2 - (s > 0 ? 0.45 * Math.sin(s * 11) * Math.exp(-s * 4) : 0);

      // estrazione carrello
      const down = smooth(0.2, 1.5, t);
      gears.forEach(g => { g.rotation.z = (1 - down) * -1.5; g.visible = down > 0.02; });
      const spin = s > 0 ? (x - X_TD) / 1.05 : 0;
      wheels.forEach(w => { w.rotation.z = -spin; });
      fans.forEach(f => { f.rotation.x = t * 14; });
      const flash = (t % 1.1) < 0.08 || ((t + 0.18) % 1.1) < 0.08;
      strobes.forEach(l => { l.visible = flash; });

      for (const p of puffs) {
        const age = s - p.delay;
        const life = age / (1 + p.seed * 0.7);
        p.s.visible = age > 0 && life < 1;
        if (!p.s.visible) continue;
        p.s.position.set(xAt(TOUCHDOWN + p.delay) - 3 - age * (2 + p.seed * 7),
          0.8 + age * (1.5 + p.seed * 3), p.z * (1 + age * 0.35));
        p.s.scale.setScalar(2 + age * (8 + p.seed * 5));
        p.s.material.opacity = 0.75 * (1 - life);
      }

      // camera: da tre quarti anteriore a quasi laterale; si adatta allo schermo
      const portrait = camera.aspect < 0.8;
      const half = portrait ? 36 : 35;
      const dist = Math.max(95, half / (Math.tan(M.degToRad(camera.fov / 2)) * camera.aspect));
      const turn = smooth(0.3, 5.2, t);
      const azimuth = M.degToRad(M.lerp(48, 12, turn));
      target.set(x, 6 + alt * 0.75 + dist * 0.07, 0);
      camera.position.set(
        x + dist * Math.sin(azimuth),
        target.y + dist * M.lerp(0.02, 0.07, turn),
        dist * Math.cos(azimuth));
      camera.lookAt(target);

      sky.position.copy(camera.position);
      key.position.set(x - 40, 90, 70);
      key.target.position.set(x, 0, 0);
      scene.fog.near = dist + 250;
      scene.fog.far = dist + 1300;
      renderer.render(scene, camera);
    }

    render(0);
    return { render };
  }

  /* ---------- comandi: una volta per sessione, Salta, Esc, replay ---------- */
  overlay.addEventListener('animationend', e => { if (e.animationName === 'l-out') close(); });
  overlay.querySelector('#l-skip').addEventListener('click', skip);
  addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) skip(); });
  document.addEventListener('click', e => {
    if (!e.target.closest('#replay')) return;
    scrollTo({ top: 0, behavior: 'instant' });
    play();
  });

  let seen = location.hash.length > 1;
  try {
    seen = seen || sessionStorage.getItem('lahelly-volo');
    sessionStorage.setItem('lahelly-volo', '1');
  } catch { /* storage non disponibile */ }
  if (seen || reduced) close(); else play();
})();
