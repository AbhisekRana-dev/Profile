/* Real WebGL / Three.js scene for the existing portfolio intro.
   This is an additive visual layer. The original HTML logo, copy, tech labels and Skip Intro stay interactive above it. */
(function () {
  "use strict";

  var screen = document.getElementById("portfolio-opening-screen");
  var host = document.getElementById("portfolio-opening-3d");
  if (!screen || !host || screen.hidden || !screen.isConnected) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var moduleUrl = "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js";
  import(moduleUrl).then(function (THREE) {
    if (!screen.isConnected || screen.hidden) return;
    startScene(THREE);
  }).catch(function (error) {
    // CDN or WebGL failure must never block the original branded intro.
    host.classList.add("portfolio-opening-3d-unavailable");
    console.warn("[Portfolio intro] 3D scene unavailable; using the original intro.", error);
  });

  function startScene(THREE) {
    var isMobile = window.matchMedia("(max-width: 767px)").matches;
    var isCompact = window.matchMedia("(max-width: 1100px)").matches;
    var width = Math.max(1, host.clientWidth || window.innerWidth);
    var height = Math.max(1, host.clientHeight || window.innerHeight);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(43, width / height, 0.1, 90);
    camera.position.set(0, 0, 16.2);
    camera.lookAt(0, 0, 0);

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isMobile,
        powerPreference: "low-power",
        depth: true,
        stencil: false
      });
    } catch (error) {
      host.classList.add("portfolio-opening-3d-unavailable");
      console.warn("[Portfolio intro] WebGL is not available.", error);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.15 : 1.55));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    var colors = {
      navy: 0x071329,
      blue: 0x2563eb,
      cyan: 0x22d3ee,
      violet: 0x8b5cf6,
      white: 0xe8f5ff
    };

    scene.add(new THREE.AmbientLight(0x8bbcff, 1.05));
    var keyLight = new THREE.PointLight(colors.cyan, 42, 28, 1.7);
    keyLight.position.set(-3.2, 4.5, 5.5);
    scene.add(keyLight);
    var violetLight = new THREE.PointLight(colors.violet, 38, 26, 1.8);
    violetLight.position.set(4.8, -2.8, 3);
    scene.add(violetLight);
    var blueLight = new THREE.PointLight(colors.blue, 22, 24, 1.8);
    blueLight.position.set(0, 1.5, -4);
    scene.add(blueLight);

    function roundedShape(w, h, r) {
      var x = -w / 2, y = -h / 2;
      var shape = new THREE.Shape();
      shape.moveTo(x + r, y);
      shape.lineTo(x + w - r, y);
      shape.quadraticCurveTo(x + w, y, x + w, y + r);
      shape.lineTo(x + w, y + h - r);
      shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      shape.lineTo(x + r, y + h);
      shape.quadraticCurveTo(x, y + h, x, y + h - r);
      shape.lineTo(x, y + r);
      shape.quadraticCurveTo(x, y, x + r, y);
      return shape;
    }

    function makeTextTexture(label, accent) {
      var canvas = document.createElement("canvas");
      canvas.width = 768;
      canvas.height = 256;
      var context = canvas.getContext("2d");
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.font = "800 100px Arial, sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.shadowColor = accent;
      context.shadowBlur = 24;
      var gradient = context.createLinearGradient(120, 40, 650, 220);
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(.52, "#d9f7ff");
      gradient.addColorStop(1, "#b7a0ff");
      context.fillStyle = gradient;
      context.fillText(label, canvas.width / 2, canvas.height / 2 + 4);
      var texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      return texture;
    }

    // Cosmic particle field: separate depth layers create actual parallax as the camera moves.
    function createStarField(count, spreadX, spreadY, depth, size, opacity) {
      var positions = new Float32Array(count * 3);
      var pointColors = new Float32Array(count * 3);
      var palette = [
        new THREE.Color(colors.cyan),
        new THREE.Color(colors.blue),
        new THREE.Color(colors.violet),
        new THREE.Color(colors.white)
      ];
      for (var i = 0; i < count; i += 1) {
        positions[i * 3] = (Math.random() - .5) * spreadX;
        positions[i * 3 + 1] = (Math.random() - .5) * spreadY;
        positions[i * 3 + 2] = (Math.random() - .5) * depth;
        var color = palette[Math.floor(Math.random() * palette.length)].clone();
        color.multiplyScalar(.42 + Math.random() * 1.15);
        pointColors[i * 3] = color.r;
        pointColors[i * 3 + 1] = color.g;
        pointColors[i * 3 + 2] = color.b;
      }
      var geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(pointColors, 3));
      var material = new THREE.PointsMaterial({
        size: size,
        vertexColors: true,
        transparent: true,
        opacity: opacity,
        depthWrite: false,
        sizeAttenuation: true,
        blending: THREE.AdditiveBlending
      });
      var points = new THREE.Points(geometry, material);
      scene.add(points);
      return points;
    }

    var farStars = createStarField(isMobile ? 180 : 320, 23, 14, 24, isMobile ? .038 : .046, .58);
    var nearStars = createStarField(isMobile ? 55 : 90, 17, 10, 10, isMobile ? .065 : .075, .48);

    // A real 3D vortex tunnel, inspired by the supplied cosmic-portal reference.
    // The decreasing ring radii and depth offsets create a visible tunnel rather than a flat star field.
    var portalGroup = new THREE.Group();
    portalGroup.position.set(0, .72, -5.6);
    scene.add(portalGroup);

    var portalRings = [];
    var portalRingColors = [colors.cyan, colors.blue, colors.violet, colors.cyan];
    for (var pri = 0; pri < 13; pri += 1) {
      var portalDepth = pri / 12;
      var portalRadius = 4.35 - portalDepth * 3.45;
      var portalRing = new THREE.Mesh(
        new THREE.TorusGeometry(portalRadius, .012 + (1 - portalDepth) * .018, 8, 144),
        new THREE.MeshBasicMaterial({
          color: portalRingColors[pri % portalRingColors.length],
          transparent: true,
          opacity: .16 + (1 - portalDepth) * .22,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      portalRing.position.z = -portalDepth * 3.35;
      portalRing.rotation.z = pri * .105;
      portalRing.rotation.x = (pri % 2 ? 1 : -1) * .035;
      portalGroup.add(portalRing);
      portalRings.push(portalRing);
    }

    // Curved light filaments spiral into the centre of the portal.
    var portalSpirals = [];
    var spiralColors = [colors.cyan, colors.violet, colors.blue, colors.cyan];
    for (var arm = 0; arm < 4; arm += 1) {
      var spiralPoints = [];
      for (var sp = 0; sp <= 180; sp += 1) {
        var spiralT = sp / 180;
        var spiralRadius = 4.3 - spiralT * 3.42;
        var spiralAngle = spiralT * Math.PI * 4.7 + arm * Math.PI / 2;
        spiralPoints.push(new THREE.Vector3(
          Math.cos(spiralAngle) * spiralRadius,
          Math.sin(spiralAngle) * spiralRadius,
          -spiralT * 3.28
        ));
      }
      var spiralCurve = new THREE.CatmullRomCurve3(spiralPoints);
      var spiralMesh = new THREE.Mesh(
        new THREE.TubeGeometry(spiralCurve, 180, arm % 2 ? .014 : .022, 7, false),
        new THREE.MeshBasicMaterial({
          color: spiralColors[arm],
          transparent: true,
          opacity: arm % 2 ? .34 : .48,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      portalGroup.add(spiralMesh);
      portalSpirals.push(spiralMesh);
    }

    // Swirling 3D particles sit at different depths inside the vortex.
    var portalParticleCount = isMobile ? 210 : 430;
    var portalParticlePositions = new Float32Array(portalParticleCount * 3);
    var portalParticleColors = new Float32Array(portalParticleCount * 3);
    var portalPalette = [
      new THREE.Color(colors.cyan),
      new THREE.Color(colors.blue),
      new THREE.Color(colors.violet),
      new THREE.Color(0xcaf8ff)
    ];
    for (var ppi = 0; ppi < portalParticleCount; ppi += 1) {
      var particleT = Math.random();
      var particleAngle = particleT * Math.PI * 9.4 + Math.random() * 1.1;
      var particleRadius = 4.15 - particleT * 3.2 + (Math.random() - .5) * .34;
      portalParticlePositions[ppi * 3] = Math.cos(particleAngle) * particleRadius;
      portalParticlePositions[ppi * 3 + 1] = Math.sin(particleAngle) * particleRadius;
      portalParticlePositions[ppi * 3 + 2] = -particleT * 3.25 + (Math.random() - .5) * .32;
      var particleColor = portalPalette[Math.floor(Math.random() * portalPalette.length)].clone();
      particleColor.multiplyScalar(.65 + Math.random() * .65);
      portalParticleColors[ppi * 3] = particleColor.r;
      portalParticleColors[ppi * 3 + 1] = particleColor.g;
      portalParticleColors[ppi * 3 + 2] = particleColor.b;
    }
    var portalParticleGeometry = new THREE.BufferGeometry();
    portalParticleGeometry.setAttribute("position", new THREE.BufferAttribute(portalParticlePositions, 3));
    portalParticleGeometry.setAttribute("color", new THREE.BufferAttribute(portalParticleColors, 3));
    var portalParticles = new THREE.Points(
      portalParticleGeometry,
      new THREE.PointsMaterial({
        size: isMobile ? .034 : .045,
        vertexColors: true,
        transparent: true,
        opacity: .74,
        depthWrite: false,
        sizeAttenuation: true,
        blending: THREE.AdditiveBlending
      })
    );
    portalGroup.add(portalParticles);

    var portalCore = new THREE.Mesh(
      new THREE.SphereGeometry(.11, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0xd9fbff, transparent: true, opacity: .92 })
    );
    portalCore.position.set(0, 0, -3.42);
    portalGroup.add(portalCore);
    var portalCoreLight = new THREE.PointLight(colors.cyan, 24, 14, 1.65);
    portalCoreLight.position.set(0, .72, -8.7);
    scene.add(portalCoreLight);

    // Layered neon elliptical rings form the glowing platform at the bottom of the intro.
    var platformGroup = new THREE.Group();
    platformGroup.position.set(0, -3.82, -.72);
    scene.add(platformGroup);
    var platformRings = [];
    var platformRingColors = [colors.cyan, colors.blue, colors.violet, colors.cyan, colors.blue, colors.violet];
    for (var fri = 0; fri < 6; fri += 1) {
      var floorRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.45 + fri * .72, fri < 2 ? .024 : .014, 8, 180),
        new THREE.MeshBasicMaterial({
          color: platformRingColors[fri],
          transparent: true,
          opacity: .2 + (fri < 3 ? .19 : .08),
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      floorRing.scale.set(1, .225, 1);
      floorRing.rotation.z = (fri - 2.5) * .004;
      floorRing.position.z = -fri * .025;
      platformGroup.add(floorRing);
      platformRings.push(floorRing);
    }

    var platformCore = new THREE.Mesh(
      new THREE.SphereGeometry(.07, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xbdf8ff, transparent: true, opacity: .9 })
    );
    platformCore.position.set(0, 0, .06);
    platformGroup.add(platformCore);
    var platformLight = new THREE.PointLight(colors.blue, 18, 15, 1.8);
    platformLight.position.set(0, -3.55, 2.4);
    scene.add(platformLight);

    // Fine streaks add a cinematic sense of direction without filling the text area.
    var streakPositions = [];
    for (var si = 0; si < (isMobile ? 7 : 20); si += 1) {
      var sx = (Math.random() - .5) * 20;
      var sy = (Math.random() - .5) * 10;
      var sz = -7 - Math.random() * 8;
      streakPositions.push(sx, sy, sz, sx + .06 + Math.random() * .22, sy - .02 - Math.random() * .11, sz);
    }
    var streakGeometry = new THREE.BufferGeometry();
    streakGeometry.setAttribute("position", new THREE.Float32BufferAttribute(streakPositions, 3));
    var streaks = new THREE.LineSegments(streakGeometry, new THREE.LineBasicMaterial({
      color: colors.cyan, transparent: true, opacity: .19, blending: THREE.AdditiveBlending
    }));
    scene.add(streaks);

    // The centrepiece is a real extruded glass AR tile with a mapped monogram texture.
    var logoGroup = new THREE.Group();
    logoGroup.position.set(0, 4.0, -.35);
    scene.add(logoGroup);

    var logoGeometry = new THREE.ExtrudeGeometry(roundedShape(1.42, 1.42, .28), {
      depth: .2,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: .055,
      bevelThickness: .055,
      curveSegments: 12
    });
    logoGeometry.translate(0, 0, -.1);
    var glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x164a83,
      metalness: .28,
      roughness: .16,
      transparent: true,
      opacity: .76,
      transmission: .18,
      thickness: .85,
      clearcoat: 1,
      clearcoatRoughness: .08,
      emissive: 0x062a51,
      emissiveIntensity: .82
    });
    var glassTile = new THREE.Mesh(logoGeometry, glassMaterial);
    logoGroup.add(glassTile);

    var logoEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(logoGeometry, 18),
      new THREE.LineBasicMaterial({ color: 0x77eaff, transparent: true, opacity: .72 })
    );
    logoGroup.add(logoEdges);

    var monogramTexture = makeTextTexture("AR", "#22d3ee");
    var monogram = new THREE.Mesh(
      new THREE.PlaneGeometry(1.13, 1.05),
      new THREE.MeshBasicMaterial({ map: monogramTexture, transparent: true, depthWrite: false, toneMapped: false })
    );
    monogram.position.z = .17;
    logoGroup.add(monogram);

    // Neon orbital rings are separate 3D torus meshes with different planes and speeds.
    var orbitGroup = new THREE.Group();
    orbitGroup.position.copy(logoGroup.position);
    scene.add(orbitGroup);

    function addOrbit(radius, tube, color, opacity, rotation) {
      var ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, tube, 10, 160),
        new THREE.MeshBasicMaterial({
          color: color, transparent: true, opacity: opacity,
          blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      ring.rotation.set(rotation[0], rotation[1], rotation[2]);
      orbitGroup.add(ring);
      return ring;
    }
    var orbitOne = addOrbit(1.28, .018, colors.cyan, .9, [1.12, .22, -.32]);
    var orbitTwo = addOrbit(1.63, .014, colors.violet, .78, [.38, .92, .64]);
    var orbitThree = addOrbit(1.84, .009, colors.blue, .48, [1.52, .25, .2]);

    function addOrbitNode(radius, angle, color, size, rotation) {
      var node = new THREE.Mesh(
        new THREE.SphereGeometry(size, 14, 12),
        new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: .96 })
      );
      node.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      orbitGroup.add(node);
      return node;
    }
    var orbitNodes = [
      addOrbitNode(1.28, .3, colors.cyan, .07),
      addOrbitNode(1.63, 2.45, colors.violet, .06),
      addOrbitNode(1.84, 4.85, colors.blue, .045)
    ];

    // Four floating 3D technology plates sit at the outer edges on larger screens.
    function createBadge(label, accent, x, y, delay, plateWidth) {
      var group = new THREE.Group();
      group.position.set(x, y, -2.4);
      group.userData.floatPhase = delay;
      group.userData.baseY = y;

      var w = plateWidth || 1.65;
      var plateGeometry = new THREE.ExtrudeGeometry(roundedShape(w, .43, .13), {
        depth: .075, bevelEnabled: true, bevelSegments: 3, steps: 1,
        bevelSize: .025, bevelThickness: .02, curveSegments: 8
      });
      plateGeometry.translate(0, 0, -.0375);
      var plate = new THREE.Mesh(plateGeometry, new THREE.MeshPhysicalMaterial({
        color: 0x0b2142, metalness: .55, roughness: .22, transparent: true,
        opacity: .76, clearcoat: .9, emissive: accent, emissiveIntensity: .2
      }));
      group.add(plate);
      var edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(plateGeometry),
        new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: .55 })
      );
      group.add(edge);
      var texture = makeTextTexture(label, "#" + new THREE.Color(accent).getHexString());
      var labelMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w - .22, .30),
        new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false, depthWrite: false })
      );
      labelMesh.position.z = .045;
      group.add(labelMesh);
      var light = new THREE.Mesh(
        new THREE.SphereGeometry(.045, 12, 10),
        new THREE.MeshBasicMaterial({ color: accent })
      );
      light.position.set(-w / 2 + .12, 0, .095);
      group.add(light);

      scene.add(group);
      return group;
    }

    var badges = [];
    if (!isMobile && !isCompact) {
      badges.push(createBadge("JAVA", 0x22d3ee, -5.35, 1.25, .2, 1.42));
      badges.push(createBadge("SPRING BOOT", 0x61d99a, 5.15, 1.25, 1.1, 1.95));
      badges.push(createBadge("REACT.JS", 0x5aa9ff, -5.25, -1.42, 2.05, 1.72));
      badges.push(createBadge("SQL", 0x9b83ff, 5.1, -1.42, 2.8, 1.32));
    }

    // Small 3D motes follow orbital paths around the logo.
    var motes = [];
    var moteMaterial = new THREE.MeshBasicMaterial({ color: colors.cyan, transparent: true, opacity: .72 });
    for (var mi = 0; mi < (isMobile ? 12 : 24); mi += 1) {
      var mote = new THREE.Mesh(
        new THREE.SphereGeometry(.018 + Math.random() * .025, 8, 8),
        moteMaterial.clone()
      );
      mote.userData.angle = Math.random() * Math.PI * 2;
      mote.userData.radius = 2.15 + Math.random() * 1.15;
      mote.userData.speed = .12 + Math.random() * .22;
      mote.userData.height = (Math.random() - .5) * 1.25;
      scene.add(mote);
      motes.push(mote);
    }

    var pointer = { x: 0, y: 0 };
    function onPointerMove(event) {
      pointer.x = (event.clientX / Math.max(1, window.innerWidth) - .5) * 2;
      pointer.y = (event.clientY / Math.max(1, window.innerHeight) - .5) * 2;
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    var startTime = performance.now();
    var rafId = 0;
    var disposed = false;
    var lastRender = 0;
    var targetFpsInterval = isMobile ? 1000 / 30 : 1000 / 40;
    var startCameraZ = 16.2;
    var endCameraZ = 13.2;
    var exitStartedAt = 0;

    function resize() {
      if (disposed || !host.isConnected) return;
      width = Math.max(1, host.clientWidth || window.innerWidth);
      height = Math.max(1, host.clientHeight || window.innerHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.15 : 1.55));
      renderer.setSize(width, height, false);
    }
    window.addEventListener("resize", resize, { passive: true });
    var resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (resizeObserver) resizeObserver.observe(host);

    function dispose() {
      if (disposed) return;
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      if (resizeObserver) resizeObserver.disconnect();
      scene.traverse(function (object) {
        if (object.geometry && object.geometry.dispose) object.geometry.dispose();
        if (object.material) {
          var materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(function (material) {
            if (material.map) material.map.dispose();
            if (material.dispose) material.dispose();
          });
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    }

    var removeObserver = new MutationObserver(function () {
      if (!screen.isConnected) dispose();
    });
    removeObserver.observe(document.documentElement, { childList: true, subtree: true });

    function animate(now) {
      if (disposed) return;
      rafId = window.requestAnimationFrame(animate);
      if (!screen.isConnected) {
        removeObserver.disconnect();
        dispose();
        return;
      }
      if (document.hidden) return;
      if (now - lastRender < targetFpsInterval) return;
      lastRender = now;

      var elapsed = Math.max(0, (now - startTime) / 1000);
      var progress = Math.min(1, elapsed / 2.35);
      var ease = 1 - Math.pow(1 - progress, 3);
      var exiting = screen.classList.contains("is-exiting");
      if (exiting && !exitStartedAt) exitStartedAt = elapsed;

      camera.position.z = exiting
        ? THREE.MathUtils.damp(camera.position.z, 10.8, 3.8, .035)
        : THREE.MathUtils.lerp(startCameraZ, endCameraZ, ease);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * (isMobile ? .08 : .22) + Math.sin(elapsed * .23) * .10, 2.0, .035);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.y * (isMobile ? .05 : .13) + Math.cos(elapsed * .28) * .07, 2.0, .035);
      camera.lookAt(0, .05, 0);

      logoGroup.rotation.y = Math.sin(elapsed * .55) * .16 + pointer.x * (isMobile ? .015 : .035);
      logoGroup.rotation.x = Math.cos(elapsed * .42) * .09 - pointer.y * .025;
      logoGroup.position.y = 4.0 + Math.sin(elapsed * .9) * .07;
      orbitGroup.position.copy(logoGroup.position);
      orbitOne.rotation.z += .0036;
      orbitTwo.rotation.y += .003;
      orbitThree.rotation.x -= .0018;

      farStars.rotation.y = Math.sin(elapsed * .08) * .022;
      farStars.rotation.x = Math.cos(elapsed * .07) * .012;
      nearStars.rotation.y -= .00065;
      nearStars.rotation.x = Math.sin(elapsed * .17) * .018;
      streaks.rotation.z = Math.sin(elapsed * .12) * .012;

      // Slow tunnel roll and a gentle moving camera parallax keep the portal cinematic, not chaotic.
      portalGroup.rotation.z = Math.sin(elapsed * .12) * .035;
      portalGroup.rotation.y = Math.sin(elapsed * .18) * .045 + pointer.x * .012;
      portalGroup.position.y = .72 + Math.sin(elapsed * .52) * .035;
      portalParticles.rotation.z = elapsed * .012;
      portalCore.scale.setScalar(1 + Math.sin(elapsed * 1.7) * .12);
      portalCoreLight.intensity = 21 + (Math.sin(elapsed * 1.4) + 1) * 3;

      platformGroup.rotation.z = Math.sin(elapsed * .2) * .012;
      platformGroup.position.y = -3.82 + Math.sin(elapsed * .68) * .025;
      platformRings.forEach(function (ring, index) {
        ring.rotation.z = Math.sin(elapsed * .22 + index * .3) * .008;
      });

      keyLight.position.x = -3.2 + Math.sin(elapsed * .45) * .6;
      violetLight.position.y = -2.8 + Math.cos(elapsed * .38) * .55;

      badges.forEach(function (badge, index) {
        var phase = elapsed * .95 + badge.userData.floatPhase;
        badge.position.y = badge.userData.baseY + Math.sin(phase) * .13;
        badge.rotation.y = Math.sin(phase * .68) * .13;
        badge.rotation.x = Math.cos(phase * .55) * .045;
        badge.rotation.z = Math.sin(phase * .45) * .025;
      });

      motes.forEach(function (mote) {
        var angle = mote.userData.angle + elapsed * mote.userData.speed;
        mote.position.set(
          Math.cos(angle) * mote.userData.radius,
          3.05 + Math.sin(angle * 1.3) * mote.userData.height,
          Math.sin(angle) * 1.25 - .3
        );
        mote.material.opacity = .34 + (Math.sin(elapsed * 2.4 + mote.userData.angle) + 1) * .24;
      });

      host.style.opacity = exiting ? String(Math.max(.0, 1 - (elapsed - exitStartedAt) / .58)) : "1";
      renderer.render(scene, camera);

      if (exiting && elapsed - exitStartedAt > .75) {
        removeObserver.disconnect();
        dispose();
      }
    }

    host.classList.add("portfolio-opening-3d-ready");
    rafId = window.requestAnimationFrame(animate);
  }
})();
