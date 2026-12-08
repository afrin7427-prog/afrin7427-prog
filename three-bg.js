/* Hero background: a slowly rotating 3D network of data nodes.
   Reacts to the mouse, pauses off-screen, skipped for reduced-motion. */
(function () {
  'use strict';
  var canvas = document.getElementById('bg3d');
  if (!canvas || typeof THREE === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var small = window.innerWidth < 700;
  var COUNT = small ? 55 : 110;
  var LINK = small ? 1.25 : 1.1;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.z = 6;

  var group = new THREE.Group();
  scene.add(group);

  // Nodes spread in a flattened volume
  var pts = [], pos = new Float32Array(COUNT * 3), i, j;
  for (i = 0; i < COUNT; i++) {
    var p = new THREE.Vector3(
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 5,
      (Math.random() - 0.5) * 4
    );
    pts.push(p);
    pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
  }
  var pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  var pm = new THREE.PointsMaterial({ color: 0xf2ede4, size: small ? 0.07 : 0.06, transparent: true, opacity: 0.85 });
  group.add(new THREE.Points(pg, pm));

  // Edges between nearby nodes (computed once)
  var lines = [];
  for (i = 0; i < COUNT; i++) for (j = i + 1; j < COUNT; j++) {
    if (pts[i].distanceTo(pts[j]) < LINK) {
      lines.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
    }
  }
  var lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lines), 3));
  var lm = new THREE.LineBasicMaterial({ color: 0xd19a4e, transparent: true, opacity: 0.28 });
  group.add(new THREE.LineSegments(lg, lm));

  function resize() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  var mx = 0, my = 0, tx = 0, ty = 0;
  window.addEventListener('pointermove', function (e) {
    mx = e.clientX / window.innerWidth - 0.5;
    my = e.clientY / window.innerHeight - 0.5;
  });

  var visible = true, raf = null;
  function frame(t) {
    raf = null;
    if (!visible) return;
    tx += (mx - tx) * 0.04;
    ty += (my - ty) * 0.04;
    group.rotation.y = t * 0.00006 + tx * 0.6;
    group.rotation.x = ty * 0.4;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', function () {
    visible = !document.hidden;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  });

  canvas.classList.add('is-ready');
  raf = requestAnimationFrame(frame);
})();
