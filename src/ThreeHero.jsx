import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Genuine Three.js WebGL scene: a 3D network topology with labelled nodes,
// orbit rings, travelling data pulses and a shield/core. Drag to rotate
// (with inertia), pointer parallax, scroll-responsive camera. Pauses
// off-screen, caps DPR, static frame when motion is off / reduced-motion,
// and a text fallback when WebGL is unavailable. Decorative: aria-hidden,
// all real content lives in the surrounding HTML.
export default function ThreeHero({ mode, motionOn, labels, title }) {
  const mountRef = useRef(null);
  const stateRef = useRef({ mode, motionOn });
  stateRef.current = { mode, motionOn };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      mount.classList.add('webgl-failed');
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    mount.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.touchAction = 'pan-y';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.set(0, 0.6, 11.5);

    const group = new THREE.Group();
    scene.add(group);

    const ACCENTS = { cyber: new THREE.Color('#ff5a5a'), network: new THREE.Color('#2dd4bf') };
    const accentMats = [];
    const track = (mat) => { accentMats.push(mat); return mat; };

    // Core (shield motif): wireframe icosahedron + solid inner core.
    const coreWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 1),
      track(new THREE.MeshBasicMaterial({ color: ACCENTS.cyber, wireframe: true, transparent: true, opacity: 0.85 })),
    );
    const coreSolid = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.62, 0),
      new THREE.MeshStandardMaterial({ color: 0x141c26, roughness: 0.35, metalness: 0.6, flatShading: true }),
    );
    group.add(coreWire, coreSolid);
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const point = new THREE.PointLight(0xffffff, 60);
    point.position.set(4, 5, 6);
    scene.add(point);

    // Orbit rings.
    const rings = [];
    [2.5, 3.3, 4.1].forEach((radius, i) => {
      const pts = [];
      for (let a = 0; a <= 96; a++) {
        const t = (a / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(t) * radius, 0, Math.sin(t) * radius));
      }
      const ring = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        track(new THREE.LineBasicMaterial({ color: ACCENTS.cyber, transparent: true, opacity: 0.28 - i * 0.05 })),
      );
      ring.rotation.x = Math.PI / 2.6 + i * 0.35;
      ring.rotation.z = i * 0.5;
      rings.push(ring);
      group.add(ring);
    });

    // Nodes on a sphere shell + links to core and neighbours.
    const nodeCount = 14;
    const nodePositions = [];
    for (let i = 0; i < nodeCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 3.15 + (i % 3) * 0.35;
      nodePositions.push(new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) * 0.82,
        r * Math.sin(phi) * Math.sin(theta),
      ));
    }
    const nodeGeo = new THREE.SphereGeometry(0.11, 18, 18);
    const nodes = nodePositions.map((pos, i) => {
      const mat = track(new THREE.MeshBasicMaterial({ color: ACCENTS.cyber }));
      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.position.copy(pos);
      mesh.userData.phase = i * 0.7;
      group.add(mesh);
      return mesh;
    });

    const linkPairs = [];
    nodePositions.forEach((pos, i) => {
      linkPairs.push([new THREE.Vector3(0, 0, 0), pos]);
      linkPairs.push([pos, nodePositions[(i + 3) % nodeCount]]);
    });
    const linkGeo = new THREE.BufferGeometry().setFromPoints(linkPairs.flat());
    const links = new THREE.LineSegments(
      linkGeo,
      track(new THREE.LineBasicMaterial({ color: ACCENTS.cyber, transparent: true, opacity: 0.22 })),
    );
    group.add(links);

    // Travelling pulses along links.
    const pulseCount = 26;
    const pulseGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const pulses = [];
    for (let i = 0; i < pulseCount; i++) {
      const mesh = new THREE.Mesh(pulseGeo, track(new THREE.MeshBasicMaterial({ color: ACCENTS.cyber })));
      mesh.userData = { link: i % linkPairs.length, t: Math.random(), speed: 0.25 + Math.random() * 0.5 };
      pulses.push(mesh);
      group.add(mesh);
    }

    // Text labels (canvas sprites) for the first 7 nodes.
    function makeLabel(text) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 96;
      const ctx = canvas.getContext('2d');
      ctx.font = '600 44px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(235,242,250,0.95)';
      ctx.fillText(text, 256, 48);
      const texture = new THREE.CanvasTexture(canvas);
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
      sprite.scale.set(1.9, 0.36, 1);
      return sprite;
    }
    let labelSprites = [];
    function buildLabels(texts) {
      labelSprites.forEach((s) => { group.remove(s); s.material.map.dispose(); s.material.dispose(); });
      labelSprites = texts.slice(0, 7).map((text, i) => {
        const sprite = makeLabel(text);
        sprite.position.copy(nodePositions[i * 2]).multiplyScalar(1.18);
        group.add(sprite);
        return sprite;
      });
    }
    buildLabels(labels);

    // Interaction state.
    let rotX = 0.18;
    let rotY = -0.4;
    let velX = 0;
    let velY = 0.0016;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let visible = true;
    let raf = 0;
    let lastMode = stateRef.current.mode;
    let lastLabels = labels.join('|');

    const el = renderer.domElement;
    const onPointerDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e) => {
      const rect = mount.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!dragging) return;
      velY = (e.clientX - lastX) * 0.00045;
      velX = (e.clientY - lastY) * 0.00045;
      rotY += (e.clientX - lastX) * 0.008;
      rotX += (e.clientY - lastY) * 0.008;
      rotX = Math.max(-1.1, Math.min(1.1, rotX));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerUp = () => { dragging = false; };
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerUp);

    function resize() {
      const w = mount.clientWidth || 600;
      const h = mount.clientHeight || 420;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    const resizeObs = new ResizeObserver(resize);
    resizeObs.observe(mount);
    const visObs = new IntersectionObserver(
      (entries) => { visible = entries[0].isIntersecting; },
      { threshold: 0.02 },
    );
    visObs.observe(mount);

    const clock = new THREE.Clock();
    function frame() {
      raf = requestAnimationFrame(frame);
      const { mode: currentMode, motionOn: motion } = stateRef.current;
      if (currentMode !== lastMode) {
        lastMode = currentMode;
        accentMats.forEach((m) => m.color.copy(ACCENTS[currentMode]));
      }
      const labelKey = stateRef.current.labelsKey;
      if (labelKey && labelKey !== lastLabels) {
        lastLabels = labelKey;
        buildLabels(labelKey.split('|'));
      }
      if (!visible || document.hidden) return;

      const t = clock.getElapsedTime();
      if (motion) {
        if (!dragging) {
          rotY += velY + 0.0016;
          rotX += velX;
          velX *= 0.94;
          velY *= 0.94;
          rotX += (0.18 - rotX) * 0.004;
        }
        coreWire.rotation.y = t * 0.35;
        coreWire.rotation.x = t * 0.18;
        coreSolid.rotation.y = -t * 0.22;
        rings.forEach((ring, i) => { ring.rotation.z += 0.0012 * (i + 1); });
        nodes.forEach((node, i) => {
          const s = 1 + Math.sin(t * 2.2 + node.userData.phase) * 0.35;
          node.scale.setScalar(s);
          node.position.y = nodePositions[i].y + Math.sin(t * 0.9 + i) * 0.07;
        });
        pulses.forEach((pulse) => {
          pulse.userData.t += pulse.userData.speed * 0.008;
          if (pulse.userData.t > 1) {
            pulse.userData.t = 0;
            pulse.userData.link = Math.floor(Math.random() * linkPairs.length);
          }
          const [a, b] = linkPairs[pulse.userData.link];
          pulse.position.lerpVectors(a, b, pulse.userData.t);
        });
      }
      group.rotation.set(rotX, rotY, 0);
      const scroll = Math.min(window.scrollY / 900, 1);
      camera.position.x += (pointerX * 0.7 - camera.position.x) * 0.04;
      camera.position.y += (0.6 - pointerY * 0.45 + scroll * 1.6 - camera.position.y) * 0.04;
      camera.position.z = 11.5 - scroll * 1.4;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    }
    frame();

    return () => {
      cancelAnimationFrame(raf);
      resizeObs.disconnect();
      visObs.disconnect();
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerUp);
      scene.traverse((obj) => {
        obj.geometry?.dispose?.();
        if (obj.material) {
          obj.material.map?.dispose?.();
          obj.material.dispose?.();
        }
      });
      renderer.dispose();
      mount.removeChild(el);
    };
    // Scene is built once; mode/labels/motion update via stateRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    stateRef.current.labelsKey = labels.join('|');
  }, [labels]);

  return (
    <figure className="scene-panel" aria-label={`${title}. Decorative interactive 3D diagram; drag to rotate.`}>
      <figcaption className="scene-head">
        <span className="status-dot" aria-hidden="true" />
        <span>{title}</span>
        <span className="scene-hint">drag to rotate</span>
      </figcaption>
      <div className="scene-mount" ref={mountRef} role="img" aria-label={title}>
        <p className="scene-fallback">
          {labels.join(' · ')} — connected around a protected core.
        </p>
      </div>
    </figure>
  );
}
