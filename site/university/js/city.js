/* Interstitium Labs — The Catalog City (AO-D-02 Flyover Cinema, interactive).
   Same dataset as the Blender film: data/city-layout.json (registry-derived).
   F2 map-first -> F3 morph -> F4 continuous flight -> F5 legend -> F6 real data.
   Three.js r128 (estate-vendored). Enhancement-only: never throws into page code. */
(function () {
  'use strict';
  var mount = document.getElementById('city-canvas');
  if (!mount || typeof THREE === 'undefined') return;

  var reduced = false;
  try {
    var saved = localStorage.getItem('il_motion_reduced');
    if (saved === '1') reduced = true;
    else if (saved === '0') reduced = false;
    else reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) {}

  fetch('data/city-layout.json').then(function (r) { return r.json(); }).then(function (city) {
    var meta = city.meta, districts = city.districts, buildings = city.buildings;
    var dmap = {};
    districts.forEach(function (d) { dmap[d.id] = d; });

    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05070d);
    scene.fog = new THREE.FogExp2(0x05070d, 0.0011);
    var camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 1200);

    scene.add(new THREE.HemisphereLight(0xbdd3ff, 0x1a1408, 0.75));
    var sun = new THREE.DirectionalLight(0xffd9a0, 1.15);
    sun.position.set(120, 180, 60);
    scene.add(sun);

    var W = meta.bounds[0], D = meta.bounds[1];
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(W + 130, D + 130),
      new THREE.MeshStandardMaterial({ color: 0x070a12, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.3;
    scene.add(ground);

    districts.forEach(function (d) {
      var slab = new THREE.Mesh(new THREE.BoxGeometry(d.bounds[2] + 1.2, 0.34, d.bounds[3] + 1.2),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(d.color), roughness: 0.85,
          emissive: new THREE.Color(d.color), emissiveIntensity: 0.10 }));
      slab.position.set(d.center[0], 0.17, d.center[1]);
      scene.add(slab);
    });

    var box = new THREE.BoxGeometry(1, 1, 1);
    var bodyMesh = new THREE.InstancedMesh(box,
      new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.05 }), buildings.length);
    var roofMesh = new THREE.InstancedMesh(box,
      new THREE.MeshStandardMaterial({ roughness: 0.45, emissiveIntensity: 0.35 }), buildings.length);
    var idxOf = [];
    buildings.forEach(function (b, i) {
      bodyMesh.setColorAt(i, new THREE.Color(dmap[b.district].color));
      var roof = new THREE.Color(b.roof || dmap[b.district].color);
      roofMesh.setColorAt(i, roof);
      idxOf[i] = b;
    });
    scene.add(bodyMesh); scene.add(roofMesh);

    var crowns = buildings.filter(function (b) { return b.degree; });
    var crownMesh = new THREE.InstancedMesh(new THREE.TorusGeometry(0.55, 0.045, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0xffd75e, emissive: 0xffd75e, emissiveIntensity: 0.7 }),
      Math.max(crowns.length, 1));
    crowns.forEach(function (b, i) { b._crown = i; });
    scene.add(crownMesh);
    var spired = buildings.filter(function (b) { return b.cert; });
    var spireMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 1.7, 6),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.8 }),
      Math.max(spired.length, 1));
    spired.forEach(function (b, i) { b._spire = i; });
    scene.add(spireMesh);

    var dummy = new THREE.Object3D();
    function layout(extrude) {
      buildings.forEach(function (b, i) {
        var h = b.h * extrude;
        dummy.position.set(b.x, 0.35 + h / 2, b.z);
        dummy.scale.set(b.w, h, b.d);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        bodyMesh.setMatrixAt(i, dummy.matrix);
        dummy.position.y = 0.35 + h + 0.09;
        dummy.scale.set(b.w * 1.04, 0.18, b.d * 1.04);
        dummy.updateMatrix();
        roofMesh.setMatrixAt(i, dummy.matrix);
        if (b._crown !== undefined) {
          dummy.position.set(b.x, 0.35 + h + 0.42, b.z);
          dummy.scale.set(b.w, b.w, 1);
          dummy.rotation.set(Math.PI / 2, 0, 0);
          dummy.updateMatrix();
          crownMesh.setMatrixAt(b._crown, dummy.matrix);
        }
        if (b._spire !== undefined) {
          dummy.position.set(b.x, 0.35 + h + 1.0, b.z);
          dummy.scale.set(1, Math.max(extrude, 0.001), 1);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          spireMesh.setMatrixAt(b._spire, dummy.matrix);
        }
      });
      bodyMesh.instanceMatrix.needsUpdate = true;
      roofMesh.instanceMatrix.needsUpdate = true;
      crownMesh.instanceMatrix.needsUpdate = true;
      spireMesh.instanceMatrix.needsUpdate = true;
    }

    // district labels (sprites with real names + counts)
    districts.forEach(function (d) {
      if (d.count < 10) return;
      var c = document.createElement('canvas'); c.width = 512; c.height = 96;
      var g = c.getContext('2d');
      g.font = '600 44px "Space Grotesk", sans-serif';
      g.textAlign = 'center'; g.fillStyle = 'rgba(242,245,250,0.95)';
      g.fillText(d.name + ' \u00B7 ' + d.count, 256, 58);
      var tex = new THREE.CanvasTexture(c);
      var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
      spr.position.set(d.center[0], 7.5, d.bounds[1] - 3);
      spr.scale.set(30, 5.6, 1);
      scene.add(spr);
    });

    // ---- camera state: tour (scripted flight) + free (orbit/glide) ----
    var TOUR = [ // sec, cam[x,y,z], tgt[x,y,z] — mirrors the Blender path (spec sec.4)
      [0.0, [0, 150, -105], [0, 0, 5]], [4.6, [0, 118, -92], [0, 0, 5]],
      [9.0, [55, 52, -88], [-10, 8, 0]], [13.3, [-15, 40, -70], [-20, 10, 10]],
      [17.9, [-72, 34, -55], [0, 12, 20]], [22.5, [-38, 24, -5], [20, 14, 25]],
      [27.1, [40, 22, 28], [60, 16, 40]], [30.4, [30, 70, -40], [0, 6, 0]],
      [34.0, [0, 150, -105], [0, 0, 5]]];
    var mode = 'map'; // map | tour | free
    var tourT = 0, extrude = reduced ? 1 : 0.03, last = performance.now();
    var free = { tgt: new THREE.Vector3(0, 0, 5), sph: new THREE.Spherical(150, 0.62, Math.PI) };
    function tourPose(t) {
      for (var i = 1; i < TOUR.length; i++) {
        if (t <= TOUR[i][0]) {
          var a = TOUR[i - 1], b = TOUR[i], f = (t - a[0]) / (b[0] - a[0]);
          f = f * f * (3 - 2 * f);
          var lerp = function (u, v) { return u + (v - u) * f; };
          camera.position.set(lerp(a[1][0], b[1][0]), lerp(a[1][1], b[1][1]), lerp(a[1][2], b[1][2]));
          camera.lookAt(lerp(a[2][0], b[2][0]), lerp(a[2][1], b[2][1]), lerp(a[2][2], b[2][2]));
          return;
        }
      }
      var e = TOUR[TOUR.length - 1];
      camera.position.set(e[1][0], e[1][1], e[1][2]); camera.lookAt(e[2][0], e[2][1], e[2][2]);
    }
    function freePose() {
      camera.position.setFromSpherical(free.sph).add(free.tgt);
      camera.lookAt(free.tgt);
    }
    tourPose(0);

    // free-flight input
    var drag = null, keys = {};
    var el = renderer.domElement;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', function (ev) {
      drag = { x: ev.clientX, y: ev.clientY };
      if (mode !== 'free') setMode('free');
      el.setPointerCapture(ev.pointerId);
    });
    el.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      free.sph.theta -= (ev.clientX - drag.x) * 0.005;
      free.sph.phi = Math.max(0.08, Math.min(1.52, free.sph.phi - (ev.clientY - drag.y) * 0.005));
      drag = { x: ev.clientX, y: ev.clientY };
    });
    el.addEventListener('pointerup', function () { drag = null; });
    el.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      if (mode !== 'free') setMode('free');
      free.sph.radius = Math.max(6, Math.min(420, free.sph.radius * (ev.deltaY > 0 ? 1.12 : 0.9)));
    }, { passive: false });
    window.addEventListener('keydown', function (ev) { keys[ev.key.toLowerCase()] = true; });
    window.addEventListener('keyup', function (ev) { keys[ev.key.toLowerCase()] = false; });

    // picking
    var ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), downAt = null;
    el.addEventListener('pointerdown', function (ev) { downAt = [ev.clientX, ev.clientY]; });
    el.addEventListener('pointerup', function (ev) {
      if (!downAt) return;
      var moved = Math.abs(ev.clientX - downAt[0]) + Math.abs(ev.clientY - downAt[1]);
      downAt = null;
      if (moved > 6) return;
      var rect = el.getBoundingClientRect();
      mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(mouse, camera);
      var hit = ray.intersectObject(bodyMesh)[0];
      if (hit && hit.instanceId !== undefined) showBuilding(idxOf[hit.instanceId]);
    });
    var info = document.getElementById('city-info');
    var preserveFreeTgt = false;
    function showBuilding(b) {
      if (!info || !b) return;
      var d = dmap[b.district];
      info.innerHTML = '<h3>' + esc(b.title) + '</h3>' +
        '<p class="ci-meta">' + esc(d.name) + ' \u00B7 ' + b.lessons + (b.kind === 'course' ? ' modules' : ' lessons') +
        (b.degree ? ' \u00B7 degree program' : '') + (b.cert ? ' \u00B7 certification-mapped' : '') + '</p>' +
        '<a class="ci-open" href="' + b.href + '">Open ' + (b.kind === 'course' ? 'course' : 'program') + ' \u2192</a>';
      info.hidden = false;
      free.tgt.set(b.x, Math.min(b.h, 20), b.z);
      if (mode !== 'free') { preserveFreeTgt = true; setMode('free'); preserveFreeTgt = false; }
      free.sph.radius = Math.min(free.sph.radius, 60);
    }
    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function setMode(m) {
      mode = m;
      if (m === 'tour') { tourT = 0; if (!reduced && extrude >= 1) extrude = 0.03; }
      if (m === 'free') { /* keep current camera as orbit start */
        if (!preserveFreeTgt) free.tgt.set(0, 0, 5);
        var off = camera.position.clone().sub(free.tgt);
        free.sph.setFromVector3(off);
      }
      document.querySelectorAll('[data-city-mode]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-city-mode') === m ? 'true' : 'false');
      });
    }
    document.querySelectorAll('[data-city-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () { setMode(btn.getAttribute('data-city-mode')); });
    });

    function resize() {
      var w = mount.clientWidth, h = Math.round(w * 9 / 16);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize);
    resize();
    layout(extrude);

    // AO-S-02 Wave 1: per-program/course orientation deep links.
    // ?focus=<slug> opens that building's panel, fully extruded, camera on it;
    // ?district=<id> frames that district. Unknown values are a silent no-op.
    try {
      var qs = new URLSearchParams(window.location.search || '');
      var focusSlug = qs.get('focus'), districtId = qs.get('district');
      if (focusSlug) {
        var fb = null;
        buildings.forEach(function (b) { if (b.slug === focusSlug) fb = b; });
        if (fb) { extrude = 1; layout(1); showBuilding(fb); }
      } else if (districtId && dmap[districtId]) {
        var dd = dmap[districtId];
        extrude = 1; layout(1);
        preserveFreeTgt = true; setMode('free'); preserveFreeTgt = false;
        free.tgt.set(dd.center[0], 6, dd.center[1]);
        free.sph.radius = 70;
      }
    } catch (e) {}

    function tick(now) {
      requestAnimationFrame(tick);
      var dt = Math.min((now - last) / 1000, 0.05); last = now;
      if (mode === 'tour') {
        tourT += dt;
        if (tourT >= 34) { tourT = 34; setMode('map'); }
        var target = tourT < 4.6 ? 0.03 : tourT > 9 ? 1 : 0.03 + (tourT - 4.6) / 4.4 * 0.97;
        if (Math.abs(target - extrude) > 0.001) { extrude = target; layout(extrude); }
        tourPose(tourT);
      } else if (mode === 'map') {
        tourPose(0);
      } else {
        var sp = free.sph.radius * 0.55 * dt;
        var fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
        var right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0));
        if (keys['w']) free.tgt.addScaledVector(fwd, sp);
        if (keys['s']) free.tgt.addScaledVector(fwd, -sp);
        if (keys['a']) free.tgt.addScaledVector(right, -sp);
        if (keys['d']) free.tgt.addScaledVector(right, sp);
        if (keys['q']) free.tgt.y -= sp;
        if (keys['e']) free.tgt.y += sp;
        freePose();
      }
      renderer.render(scene, camera);
    }
    requestAnimationFrame(tick);
  }).catch(function () {
    mount.innerHTML = '<p class="ci-fallback">The interactive city could not load its catalog data. The film above carries the same flight.</p>';
  });
})();
