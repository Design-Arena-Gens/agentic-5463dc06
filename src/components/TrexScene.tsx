"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

function buildTRex(): THREE.Group {
  const trexGroup = new THREE.Group();

  const colorGreen = new THREE.Color("#6ac36a");
  const colorDark = new THREE.Color("#3a7d3a");
  const colorEye = new THREE.Color("#111111");

  const bodyMaterial = new THREE.MeshStandardMaterial({ color: colorGreen, roughness: 0.9, metalness: 0.0 });
  const darkMaterial = new THREE.MeshStandardMaterial({ color: colorDark, roughness: 0.9, metalness: 0.0 });
  const eyeMaterial = new THREE.MeshStandardMaterial({ color: colorEye, roughness: 0.4, metalness: 0.2 });

  // Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.2, 1.4), bodyMaterial);
  body.position.set(0, 1.1, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  trexGroup.add(body);

  // Belly (darker underside)
  const belly = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 1.1), darkMaterial);
  belly.position.set(0, 0.85, 0);
  belly.castShadow = true;
  belly.receiveShadow = true;
  trexGroup.add(belly);

  // Hips
  const hips = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 1.3), bodyMaterial);
  hips.position.set(-1.2, 0.8, 0);
  hips.castShadow = true;
  hips.receiveShadow = true;
  trexGroup.add(hips);

  // Neck
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.8), bodyMaterial);
  neck.position.set(1.5, 1.5, 0);
  neck.rotation.z = -0.25;
  neck.castShadow = true;
  trexGroup.add(neck);

  // Head group for easy animation
  const headGroup = new THREE.Group();
  headGroup.position.set(2.1, 1.9, 0);
  trexGroup.add(headGroup);

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.9), bodyMaterial);
  head.castShadow = true;
  headGroup.add(head);

  // Snout
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.7), darkMaterial);
  snout.position.set(0.55, -0.1, 0);
  snout.castShadow = true;
  headGroup.add(snout);

  // Jaw
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 0.7), bodyMaterial);
  jaw.position.set(0.55, -0.45, 0);
  jaw.castShadow = true;
  headGroup.add(jaw);

  // Eyes
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), eyeMaterial);
  leftEye.position.set(0.25, 0.25, 0.36);
  const rightEye = leftEye.clone();
  rightEye.position.z = -0.36;
  headGroup.add(leftEye, rightEye);

  // Arms
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.15, 0.15), darkMaterial);
  leftArm.position.set(0.8, 0.9, 0.45);
  leftArm.rotation.z = -0.3;
  const rightArm = leftArm.clone();
  rightArm.position.z = -0.45;
  trexGroup.add(leftArm, rightArm);

  // Legs group to allow small walk animation
  const leftLegGroup = new THREE.Group();
  leftLegGroup.position.set(-1.4, 0.35, 0.45);
  const rightLegGroup = new THREE.Group();
  rightLegGroup.position.set(-1.4, 0.35, -0.45);

  function makeLeg(material: THREE.Material): THREE.Group {
    const g = new THREE.Group();
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 0.4), material);
    thigh.position.set(0, 0.35, 0);
    thigh.castShadow = true;
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.6, 0.35), material);
    shin.position.set(0, -0.25, 0);
    shin.castShadow = true;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.5), material);
    foot.position.set(0.15, -0.65, 0);
    foot.castShadow = true;
    g.add(thigh, shin, foot);
    return g;
  }

  leftLegGroup.add(makeLeg(darkMaterial));
  rightLegGroup.add(makeLeg(darkMaterial));
  trexGroup.add(leftLegGroup, rightLegGroup);

  // Tail composed of a few segments for subtle motion
  const tailGroup = new THREE.Group();
  tailGroup.position.set(-2.1, 1.1, 0);
  const tail1 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.35, 0.35), bodyMaterial);
  tail1.position.set(-0.5, 0, 0);
  const tail2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.28, 0.28), bodyMaterial);
  tail2.position.set(-1.4, 0, 0);
  const tail3 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.2), bodyMaterial);
  tail3.position.set(-2.2, 0, 0);
  tail1.castShadow = tail2.castShadow = tail3.castShadow = true;
  tailGroup.add(tail1, tail2, tail3);
  trexGroup.add(tailGroup);

  // Slight initial pose
  trexGroup.rotation.y = Math.PI * 0.15;
  headGroup.rotation.x = 0.05;
  tailGroup.rotation.y = -0.15;

  // Attach helpers for animation
  trexGroup.userData.headGroup = headGroup;
  trexGroup.userData.tailGroup = tailGroup;
  trexGroup.userData.leftLegGroup = leftLegGroup;
  trexGroup.userData.rightLegGroup = rightLegGroup;

  return trexGroup;
}

export default function TrexScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const container = mountRef.current;

    // Scene and camera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1020");

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(4.5, 2.6, 4.5);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.5;
    controls.maxDistance = 12;
    controls.target.set(0.2, 1.1, 0);

    // Lights
    const hemi = new THREE.HemisphereLight(0xffffff, 0x223344, 0.7);
    scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
    dirLight.position.set(5, 7, 3);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 50;
    scene.add(dirLight);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(8, 64),
      new THREE.MeshStandardMaterial({ color: new THREE.Color("#1d2a44"), roughness: 1.0 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // T?Rex model
    const trex = buildTRex();
    trex.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).castShadow = true;
        (obj as THREE.Mesh).receiveShadow = true;
      }
    });
    scene.add(trex);

    // Handle resize
    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);

    // Initial size
    resize();

    let animationFrameId = 0;
    let t = 0;

    const renderLoop = () => {
      // Idle animation
      t += 0.016; // ~60fps
      const sway = Math.sin(t * 1.4) * 0.08;
      const bob = Math.sin(t * 2.0) * 0.03;

      type TrexUserData = {
        headGroup?: THREE.Group;
        tailGroup?: THREE.Group;
        leftLegGroup?: THREE.Group;
        rightLegGroup?: THREE.Group;
      };
      const { headGroup, tailGroup, leftLegGroup, rightLegGroup } = trex
        .userData as TrexUserData;

      if (headGroup) {
        headGroup.rotation.y = sway * 0.6;
        headGroup.position.y = 1.9 + bob * 0.3;
      }
      if (tailGroup) {
        tailGroup.rotation.y = -0.15 - sway * 0.8;
      }
      if (leftLegGroup && rightLegGroup) {
        leftLegGroup.rotation.x = Math.sin(t * 2.0 + Math.PI / 2) * 0.05;
        rightLegGroup.rotation.x = Math.sin(t * 2.0) * 0.05;
      }

      controls.update();
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-[min(80vh,700px)] rounded-xl border border-white/10 bg-gradient-to-b from-[#0e152b] to-[#04070f]"
      style={{ overflow: "hidden" }}
    />
  );
}
