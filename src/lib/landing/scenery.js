// @ts-nocheck — codice Three.js portato da legacy/scenery3d.js (non tipizzato)
// Scenografia dell'apertura: mare, spiaggia, palme e città. Temi: 'miami' | 'sanfrancisco'

/** Temi disponibili */
export const SCENERY_THEMES = ['miami', 'sanfrancisco'];

/**
 * @param {typeof import('three')} THREE
 * @param {import('three').Scene} scene
 * @param {{ texture: Function, soft: import('three').Texture, renderer: import('three').WebGLRenderer, theme?: string }} opts
 */
export function createScenery(THREE, scene, { texture, soft, renderer, theme }) {
  const THEMES = {
    miami: {
      sky: ['#ffd9b8', '#f58fb0', '#3f86c6'], fog: '#f7c3c0',
      sea: ['#12b5b0', '#2f7fb8'], ground: '#4f9d69', sun: '#ffd58a'
    },
    sanfrancisco: {
      sky: ['#ffe0ae', '#f2a08c', '#5a78b4'], fog: '#eec4ae',
      sea: ['#2a7f95', '#3c5f8e'], ground: '#6f8f55', sun: '#ffc36e'
    }
  };
  const name = theme;
  const id = THEMES[name] ? name : 'miami';
  const T = THEMES[id];
  const updates = [];                       // funzioni (t) richiamate a ogni fotogramma

  // casualità ripetibile: stessa scena a ogni replay
  let seed = 7;
  const rnd = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = list => list[Math.floor(rnd(0, list.length))];

  const cache = new Map();
  const mat = color => {
    if (!cache.has(color)) cache.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
    return cache.get(color);
  };
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const add = (geo, material, parent, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const box = (parent, color, w, h, d, x, y, z) => {
    const m = add(unitBox, mat(color), parent, x, y, z);
    m.scale.set(w, h, d);
    return m;
  };
  const flat = (w, d, color, x, y, z) => {
    const m = add(new THREE.PlaneGeometry(w, d), mat(color), scene, x, y, z);
    m.rotation.x = -Math.PI / 2;
    m.receiveShadow = true;
    return m;
  };
  const sprite = (color, opacity, sx, sy, x, y, z) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial(
      { map: soft, color, opacity, transparent: true, depthWrite: false, fog: false }));
    s.scale.set(sx, sy, 1);
    s.position.set(x, y, z);
    scene.add(s);
    return s;
  };

  /* ---------- cielo, sole, nuvole ---------- */
  const rgb = hex => ({ value: new THREE.Color(hex) });
  const sky = add(new THREE.SphereGeometry(2600, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { low: rgb(T.sky[0]), mid: rgb(T.sky[1]), top: rgb(T.sky[2]) },
    vertexShader: `varying float h; void main(){ h = normalize(position).y;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform vec3 low, mid, top; varying float h;
      void main(){
        vec3 c = mix(low, mid, smoothstep(0.0, 0.12, h));
        gl_FragColor = vec4(mix(c, top, smoothstep(0.09, 0.36, h)), 1.0);
        #include <colorspace_fragment>
      }`
  }), scene);
  sprite(T.sun, 1, 320, 320, -430, 75, -1300);
  sprite('#fff6dc', 1, 120, 120, -430, 75, -1299);
  const clouds = Array.from({ length: 16 }, (_, i) =>
    sprite('#fff0ee', 0.55, rnd(170, 330), rnd(30, 60), -1500 + i * 150, rnd(110, 280), rnd(-1200, -1000)));
  updates.push(t => clouds.forEach((c, i) => { c.position.x = -1500 + i * 150 + t * (3 + (i % 3)); }));

  /* ---------- terra, lungomare, spiaggia ---------- */
  flat(6000, 700, T.ground, 0, -0.12, 282);        // prato: da z = -68 verso la camera
  // Distanze dalla pista (asse z = 0): le ali arrivano a circa ±31 e una chioma si allarga di ~12,
  // quindi niente palme sopra |z| < 45, nemmeno in fase di discesa.
  const ROAD_Z = -54;
  flat(3000, 9, '#5b4a55', 0, -0.05, ROAD_Z);       // strada costiera
  flat(3000, 0.4, '#ffe9a8', 0, -0.02, ROAD_Z);
  flat(6000, 42, '#f3d3a2', 0, -0.08, -89);        // sabbia

  const flowers = ['#ff5d8f', '#ffb000', '#ffffff', '#c94fd0'];
  const tuft = new THREE.SphereGeometry(1, 8, 6);
  for (let i = 0; i < 260; i++) {
    const x = rnd(-700, 250), z = i % 2 ? rnd(27, 70) : rnd(-29, -25);
    add(tuft, mat('#2f7d4f'), scene, x, 0.3, z).scale.set(rnd(0.9, 1.8), rnd(0.5, 1), rnd(0.9, 1.6));
    add(tuft, mat(pick(flowers)), scene, x + rnd(-1, 1), 1, z).scale.setScalar(0.35);
  }

  /* ---------- mare con onde e riflesso del sole ---------- */
  const seaUniforms = { time: { value: 0 }, near: rgb(T.sea[0]), far: rgb(T.sea[1]), haze: rgb(T.fog) };
  const sea = add(new THREE.PlaneGeometry(6000, 2400), new THREE.ShaderMaterial({
    uniforms: seaUniforms,
    vertexShader: `varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float time; uniform vec3 near, far, haze; varying vec3 p;
      void main(){
        float depth = -p.z - 110.0;
        vec3 c = mix(near, far, smoothstep(0.0, 420.0, depth));
        float wave = sin(p.x * .11 + time * 1.6 + sin(p.z * .07) * 3.0) * sin(p.z * .23 - time * 2.1);
        c += smoothstep(.55, 1.0, wave) * .16;
        float path = exp(-pow((p.x - mix(-90.0, -430.0, clamp(depth / 1200.0, 0., 1.))) / (30.0 + depth * .12), 2.0));
        c += path * step(.2, sin(p.z * .9 + time * 5.0) * sin(p.x * .7 - time * 3.0)) * vec3(1., .72, .42) * .8;
        gl_FragColor = vec4(mix(c, haze, smoothstep(600.0, 2100.0, depth)), 1.0);
        #include <colorspace_fragment>
      }`
  }), scene, 0, -0.06, -1310);
  sea.rotation.x = -Math.PI / 2;
  updates.push(t => { seaUniforms.time.value = t; });

  // schiuma sulla battigia
  const foam = [0, 1].map(k => {
    const shape = new THREE.PlaneGeometry(3000, 1.6 - k * 0.6, 600, 1);
    const pos = shape.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) + Math.sin(pos.getX(i) * 0.09 + k * 2) * 1.4);
    const m = add(shape, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 - k * 0.3 }),
      scene, 0, 0.05 + k * 0.01, -110);
    m.rotation.x = -Math.PI / 2;
    return m;
  });
  updates.push(t => foam.forEach((f, k) => { f.position.z = -110 - k * 4 + Math.sin(t * 1.8 + k * 2.4) * 2; }));

  /* ---------- palme ---------- */
  // unisce più copie di una geometria in una sola (meno draw call)
  function merge(source, matrices) {
    const base = source.toNonIndexed(), out = [];
    const v = new THREE.Vector3();
    for (const m of matrices) {
      const p = base.attributes.position;
      for (let i = 0; i < p.count; i++) out.push(...v.fromBufferAttribute(p, i).applyMatrix4(m).toArray());
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
    geo.computeVertexNormals();
    return geo;
  }
  // foglia: striscia ad arco, larga al centro e frastagliata
  const leaf = new THREE.PlaneGeometry(9, 2.6, 18, 2).rotateX(-Math.PI / 2).translate(4.5, 0, 0);
  const lp = leaf.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const u = lp.getX(i) / 9, w = lp.getZ(i);
    lp.setZ(i, w * Math.sin(Math.PI * Math.min(0.95, u + 0.05)) * (i % 2 ? 1 : 0.6));
    lp.setY(i, 3.2 * u - 5.4 * u * u - Math.abs(w) * 0.35);
  }
  const crownGeo = merge(leaf, Array.from({ length: 11 }, (_, i) =>
    new THREE.Matrix4().makeRotationY((i / 11) * Math.PI * 2)
      .multiply(new THREE.Matrix4().makeRotationZ((i % 3) * 0.22 - 0.1))));
  const leafMats = ['#1f8a55', '#2a9d5c', '#17704a'].map(color =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.7, side: THREE.DoubleSide }));
  const trunkGeo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.3, 9, 0), new THREE.Vector3(2.6, 17, 0)), 14, 0.5, 8);

  const crowns = [];
  function palm(x, z, size) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(size);
    g.rotation.y = rnd(0, 6.28);
    add(trunkGeo, mat('#8b5a3c'), g);
    const crown = add(crownGeo, pick(leafMats), g, 2.6, 17, 0);
    for (let k = 0; k < 3; k++) add(tuft, mat('#6b3f22'), g, 2.6 + Math.cos(k * 2.1) * 0.6, 16.4, Math.sin(k * 2.1) * 0.6).scale.setScalar(0.55);
    crowns.push({ crown, phase: rnd(0, 6.28) });
    scene.add(g);
  }
  for (let x = -800; x < 280; x += 27) palm(x + rnd(-6, 6), rnd(-47, -46), rnd(0.8, 1));
  for (let x = -900; x < 280; x += 61) palm(x + rnd(-12, 12), rnd(-68, -62), rnd(0.9, 1.35));
  updates.push(t => crowns.forEach(({ crown, phase }) => {
    crown.rotation.z = Math.sin(t * 1.7 + phase) * 0.07;
    crown.rotation.x = Math.sin(t * 1.3 + phase) * 0.05;
  }));

  /* ---------- vita: ombrelloni, persone, auto, barche, uccelli ---------- */
  const bright = ['#ff5d73', '#ffb000', '#00a6c8', '#ffffff', '#8e5bd0', '#ff7a3d'];
  const cone = new THREE.ConeGeometry(3, 1.3, 10);
  const stick = new THREE.CylinderGeometry(0.12, 0.12, 3.4, 6);
  for (let x = -760; x < 250; x += rnd(9, 19)) {
    const z = rnd(-103, -74);
    add(stick, mat('#ffffff'), scene, x, 1.7, z);
    add(cone, mat(pick(bright)), scene, x, 3.8, z).rotation.z = rnd(-0.15, 0.15);
    box(scene, pick(bright), 1.6, 0.1, 3, x + 2.6, 0.05, z + 1);
  }

  const torso = new THREE.CapsuleGeometry(0.45, 1.1, 3, 8);
  const head = new THREE.SphereGeometry(0.42, 10, 8);
  const walkers = Array.from({ length: 46 }, (_, i) => {
    const g = new THREE.Group();
    add(torso, mat(pick(bright)), g, 0, 1.5);
    add(head, mat(pick(['#f1c27d', '#c68642', '#8d5524'])), g, 0, 2.9);
    for (const dz of [-0.22, 0.22]) box(g, '#3d2a40', 0.28, 1, 0.28, 0, 0.5, dz);
    const w = { g, x: rnd(-600, 200), z: i % 2 ? rnd(-61, -59) : rnd(-98, -72), v: rnd(2, 5) * (i % 3 ? 1 : -1) };
    g.position.z = w.z;
    scene.add(g);
    return w;
  });
  updates.push(t => walkers.forEach(w => {
    w.g.position.set(w.x + w.v * t, Math.abs(Math.sin(t * 7 + w.x)) * 0.25, w.z);
  }));

  const wheel = new THREE.CylinderGeometry(0.8, 0.8, 0.5, 14).rotateX(Math.PI / 2);
  const cars = Array.from({ length: 14 }, (_, i) => {
    const g = new THREE.Group();
    const dir = i % 2 ? 1 : -1;
    const color = pick(bright);
    box(g, color, 6.4, 1.2, 3, 0, 1.3, 0);
    box(g, '#bfe6f2', 0.3, 1, 2.6, dir * 0.9, 2.4, 0);
    box(g, color, 2, 0.7, 2.8, -dir * 1.6, 2.1, 0);
    for (const wx of [-2, 2]) for (const wz of [-1.4, 1.4]) add(wheel, mat('#241019'), g, wx, 0.8, wz);
    g.position.z = ROAD_Z + dir * 2.2;
    scene.add(g);
    return { g, x: -700 + i * 66, v: dir * rnd(18, 30) };
  });
  updates.push(t => cars.forEach(c => { c.g.position.x = c.x + c.v * t; }));

  const sail = new THREE.BufferGeometry();
  sail.setAttribute('position', new THREE.Float32BufferAttribute([0, 2, 0, 7, 2, 0, 0, 17, 0, -0.6, 2, 0, -5, 2, 0, -0.6, 13, 0], 3));
  sail.computeVertexNormals();
  const sailMats = ['#ffffff', '#ff6f61', '#ffd166'].map(c => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
  const boats = Array.from({ length: 16 }, (_, i) => {
    const g = new THREE.Group();
    box(g, '#ffffff', 11, 1.8, 3.4, 0, 0.9, 0);
    box(g, T.sea[1], 11.2, 0.4, 3.5, 0, 0.5, 0);
    add(sail, pick(sailMats), g);
    g.scale.setScalar(rnd(0.8, 1.5));
    scene.add(g);
    return { g, x: -950 + i * 78 + rnd(-20, 20), z: rnd(-320, -140), v: rnd(2, 6) * (i % 2 ? 1 : -1) };
  });
  updates.push(t => boats.forEach((b, i) => {
    b.g.position.set(b.x + b.v * t, Math.sin(t * 2 + i) * 0.35, b.z);
    b.g.rotation.z = Math.sin(t * 1.5 + i) * 0.04;
  }));

  const wing = new THREE.PlaneGeometry(2.6, 0.7).rotateX(-Math.PI / 2).translate(1.3, 0, 0);
  const feather = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide });
  const birds = Array.from({ length: 22 }, (_, i) => {
    const g = new THREE.Group();
    const left = add(wing, feather, g), right = add(wing, feather, g);
    scene.add(g);
    return { g, left, right, x: -520 + (i % 11) * 62 + rnd(-14, 14), y: rnd(36, 75), z: rnd(-240, -90), phase: rnd(0, 6) };
  });
  updates.push(t => birds.forEach(b => {
    const flap = Math.sin(t * 8 + b.phase) * 0.55;
    b.g.position.set(b.x + t * 11, b.y + Math.sin(t + b.phase) * 2, b.z);
    b.left.rotation.z = flap;
    b.right.rotation.z = Math.PI - flap;
  }));

  /* ---------- skyline e monumenti ---------- */
  const windows = texture(64, 128, g => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 128);
    for (let y = 6; y < 120; y += 10) for (let x = 6; x < 58; x += 13) {
      g.fillStyle = (x * 7 + y * 3) % 11 < 3 ? '#ffcf6b' : '#8a86b0';
      g.fillRect(x, y, 8, 6);
    }
  });
  const facades = new Map();
  const facade = color => {
    if (!facades.has(color)) facades.set(color, new THREE.MeshStandardMaterial({ color, map: windows, roughness: 0.6 }));
    return facades.get(color);
  };
  const tower = (x, z, w, h, color) => {
    add(unitBox, facade(color), scene, x, h / 2, z).scale.set(w, h, w);
    box(scene, '#ffffff', w * 0.6, 3, w * 0.6, x, h + 1.5, z);
  };
  const hill = new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2);

  if (id === 'miami') {
    flat(6000, 120, '#e8c79a', 0, 0.3, -680);                  // isola all'orizzonte
    const pastel = ['#ffd1dc', '#bfeee6', '#fff1c9', '#d9ccff', '#ffffff', '#ffc2a6'];
    for (let x = -1500; x < 600; x += rnd(19, 34)) {
      tower(x, rnd(-720, -650), rnd(13, 24), rnd(22, 62) + (rnd() > 0.88 ? 45 : 0), pick(pastel));
      if (rnd() > 0.5) palm(x + 12, -625, 1.3);
    }
    // torrette dei bagnini in stile Art Déco
    for (let x = -700; x < 200; x += 115) {
      for (const dx of [-2.5, 2.5]) for (const dz of [-2, 2]) box(scene, '#ffffff', 0.4, 4, 0.4, x + dx, 2, -82 + dz);
      box(scene, pick(['#ff6f91', '#2ec4b6', '#ffb000']), 7, 3.6, 5.5, x, 5.8, -82);
      box(scene, '#ffffff', 8.4, 0.6, 7, x, 7.9, -82);
      box(scene, '#3d0a22', 2.4, 2, 0.2, x, 5.4, -79.2);
    }
  } else {
    // colline sullo sfondo con case colorate
    for (let x = -1600; x < 700; x += 190) {
      const h = rnd(40, 95), z = rnd(-860, -760);
      add(hill, mat(pick(['#8a7a64', '#6f7f5c', '#99806c'])), scene, x, 0, z).scale.set(rnd(150, 230), h, 90);
      for (let i = 0; i < 26; i++) {
        const dx = rnd(-100, 100);
        box(scene, pick(['#fff1e0', '#ffd0c2', '#cfe3f5', '#f7e29c']), 8, rnd(8, 15), 8,
          x + dx, h * Math.sqrt(1 - (dx / 150) ** 2) * rnd(0.15, 0.6), z + 90);
      }
    }
    // Golden Gate: due torri, impalcato, cavi e tiranti
    const red = '#d9462b', BZ = -430, DECK = 24, TOP = 104, A = -270, B = 50;
    box(scene, red, 2400, 4, 12, -400, DECK, BZ);
    for (const x of [A, B]) {
      for (const dz of [-7, 7]) box(scene, red, 7, TOP, 4, x, TOP / 2, BZ + dz);
      for (const y of [45, 66, 85, TOP - 3]) box(scene, red, 6, 4.5, 15, x, y, BZ);
    }
    const spans = [[A - 260, DECK, A, TOP, 0], [A, TOP, B, TOP, 1], [B, TOP, B + 260, DECK, 0]];
    for (const [x0, y0, x1, y1, sag] of spans) {
      const points = Array.from({ length: 41 }, (_, i) => {
        const u = i / 40;
        return new THREE.Vector3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - 4 * u * (1 - u) * (sag ? 72 : 12), BZ);
      });
      for (const dz of [-6, 6]) {
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 60, 0.8, 6), mat(red), scene, 0, 0, dz);
      }
      points.forEach((p, i) => {
        if (i % 2 === 0 && p.y > DECK) box(scene, red, 0.35, p.y - DECK, 0.35, p.x, (p.y + DECK) / 2, BZ + 6);
      });
    }
    // nebbia bassa che scorre sotto il ponte
    const fog = Array.from({ length: 18 }, (_, i) =>
      sprite('#fff3ea', 0.5, rnd(150, 280), rnd(18, 34), -900 + i * 80, rnd(4, 16), rnd(-520, -360)));
    updates.push(t => fog.forEach((f, i) => { f.position.x = -900 + i * 80 + t * 7; }));
  }

  return {
    fog: T.fog,
    update(t, camera) {
      sky.position.copy(camera.position);
      updates.forEach(fn => fn(t));
    }
  };
}
