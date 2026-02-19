'use client';

import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useSimulation } from '@/context/SimulationContext';
import * as THREE from 'three';

const MAX_DROPS = 2000;
const MAX_RIPPLES = 200;
const MAX_SPLASHES = 500;
const SURFACE_Y = 0;

function RainDrops() {
  const { state } = useSimulation();
  const stateRef = useRef(state);
  stateRef.current = state;

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  interface DropData {
    pos: THREE.Vector3;
    speed: number;
    size: number;
    active: boolean;
  }

  const drops = useRef<DropData[]>(
    Array.from({ length: MAX_DROPS }, () => ({
      pos: new THREE.Vector3(),
      speed: 0,
      size: 1,
      active: false,
    }))
  );

  const spawnIndex = useRef(0);

  useEffect(() => {
    drops.current.forEach((d) => (d.active = false));
  }, [state.resetKey]);

  useFrame((_, delta) => {
    const s = stateRef.current;
    if (!meshRef.current) return;
    const mesh = meshRef.current;
    const clampedDelta = Math.min(delta, 0.1);

    if (s.isPlaying) {
      const speed = s.playbackSpeed * clampedDelta * 60;
      const { params } = s;
      const angleRad = params.rainAngle * (Math.PI / 180);

      // Spawn
      const spawnCount = Math.ceil(params.rainDensity * 0.4 * s.playbackSpeed);
      for (let i = 0; i < spawnCount; i++) {
        const d = drops.current[spawnIndex.current % MAX_DROPS];
        d.pos.set(
          (Math.random() - 0.5) * 20,
          8 + Math.random() * 4,
          (Math.random() - 0.5) * 20
        );
        d.speed = params.dropSpeed * 0.1 * (0.7 + Math.random() * 0.6);
        d.size = params.dropSize * 0.1;
        d.active = true;
        spawnIndex.current++;
      }

      // Update
      for (let i = 0; i < MAX_DROPS; i++) {
        const d = drops.current[i];
        if (!d.active) continue;
        d.pos.y -= d.speed * speed;
        d.pos.x += Math.tan(angleRad) * d.speed * speed;
        if (d.pos.y <= SURFACE_Y) {
          d.active = false;
        }
      }
    }

    // Update instances
    let visibleCount = 0;
    for (let i = 0; i < MAX_DROPS; i++) {
      const d = drops.current[i];
      if (d.active) {
        dummy.position.copy(d.pos);
        dummy.scale.set(d.size * 0.3, d.size * 1.5, d.size * 0.3);
        dummy.updateMatrix();
        mesh.setMatrixAt(visibleCount, dummy.matrix);
        visibleCount++;
      }
    }
    // Hide remaining
    dummy.scale.set(0, 0, 0);
    dummy.updateMatrix();
    for (let i = visibleCount; i < MAX_DROPS; i++) {
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.count = MAX_DROPS;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_DROPS]}>
      <sphereGeometry args={[0.03, 6, 4]} />
      <meshStandardMaterial color="#8ec8ff" transparent opacity={0.7} />
    </instancedMesh>
  );
}

function LiquidSurface() {
  const { state } = useSimulation();
  const geoRef = useRef<THREE.PlaneGeometry>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useFrame(({ clock }) => {
    if (!geoRef.current) return;
    const s = stateRef.current;
    const geo = geoRef.current;
    const pos = geo.attributes.position;
    const time = clock.getElapsedTime();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const wave = Math.sin(x * 0.5 + time * 1.2) * 0.08 +
                   Math.sin(z * 0.7 + time * 0.8) * 0.05 +
                   Math.sin((x + z) * 0.3 + time * 1.5) * 0.04;
      pos.setY(i, wave * (1 - s.params.liquidViscosity * 0.5));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SURFACE_Y, 0]}>
      <planeGeometry ref={geoRef} args={[24, 24, 64, 64]} />
      <meshStandardMaterial
        color="#1a5080"
        transparent
        opacity={0.85}
        metalness={0.3}
        roughness={0.4}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function Ripples() {
  const { state } = useSimulation();
  const stateRef = useRef(state);
  stateRef.current = state;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  interface RippleData {
    pos: THREE.Vector3;
    radius: number;
    maxRadius: number;
    opacity: number;
    speed: number;
    active: boolean;
  }

  const ripples = useRef<RippleData[]>(
    Array.from({ length: MAX_RIPPLES }, () => ({
      pos: new THREE.Vector3(),
      radius: 0,
      maxRadius: 0,
      opacity: 0,
      speed: 0,
      active: false,
    }))
  );
  const spawnIdx = useRef(0);

  useEffect(() => {
    ripples.current.forEach((r) => (r.active = false));
  }, [state.resetKey]);

  useFrame((_, delta) => {
    const s = stateRef.current;
    if (!meshRef.current) return;
    const mesh = meshRef.current;
    const clampedDelta = Math.min(delta, 0.1);

    if (s.isPlaying) {
      const speed = s.playbackSpeed * clampedDelta * 60;

      // Spawn ripples based on density
      const spawnCount = Math.ceil(s.params.rainDensity * 0.06 * s.playbackSpeed);
      for (let i = 0; i < spawnCount; i++) {
        const r = ripples.current[spawnIdx.current % MAX_RIPPLES];
        r.pos.set(
          (Math.random() - 0.5) * 20,
          SURFACE_Y + 0.02,  // Just above the surface
          (Math.random() - 0.5) * 20
        );
        r.radius = 0.01;
        r.maxRadius = 0.3 + s.params.dropSize * 0.06 + s.params.surfaceTension * 0.3;
        r.opacity = 0.6;
        r.speed = (0.3 + (1 - s.params.liquidViscosity) * 0.7) * 0.04;
        r.active = true;
        spawnIdx.current++;
      }

      // Update
      for (const r of ripples.current) {
        if (!r.active) continue;
        r.radius += r.speed * speed;
        r.opacity -= 0.01 * speed;
        if (r.opacity <= 0 || r.radius >= r.maxRadius) r.active = false;
      }
    }

    let count = 0;
    for (const r of ripples.current) {
      if (!r.active) continue;
      dummy.position.copy(r.pos);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(r.radius, r.radius, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(count, dummy.matrix);
      count++;
    }
    dummy.scale.set(0, 0, 0);
    dummy.updateMatrix();
    for (let i = count; i < MAX_RIPPLES; i++) {
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_RIPPLES]}>
      <ringGeometry args={[0.8, 1, 32]} />
      <meshBasicMaterial color="#88ccff" transparent opacity={0.4} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

function SplashParticles() {
  const { state } = useSimulation();
  const stateRef = useRef(state);
  stateRef.current = state;
  const pointsRef = useRef<THREE.Points>(null);

  interface SplashData {
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    life: number;
    active: boolean;
  }

  const particles = useRef<SplashData[]>(
    Array.from({ length: MAX_SPLASHES }, () => ({
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      life: 0,
      active: false,
    }))
  );
  const spawnIdx = useRef(0);
  const posArray = useRef(new Float32Array(MAX_SPLASHES * 3));

  useEffect(() => {
    particles.current.forEach((p) => (p.active = false));
  }, [state.resetKey]);

  useFrame((_, delta) => {
    const s = stateRef.current;
    if (!pointsRef.current) return;
    const clampedDelta = Math.min(delta, 0.1);

    if (s.isPlaying) {
      const speed = s.playbackSpeed * clampedDelta * 60;

      // Spawn
      const spawnCount = Math.ceil(s.params.rainDensity * 0.1 * s.playbackSpeed);
      for (let i = 0; i < spawnCount; i++) {
        const p = particles.current[spawnIdx.current % MAX_SPLASHES];
        const x = (Math.random() - 0.5) * 20;
        const z = (Math.random() - 0.5) * 20;
        p.pos.set(x, SURFACE_Y, z);
        const angle = Math.random() * Math.PI * 2;
        const spd = 0.02 + Math.random() * 0.04 * (1 - s.params.liquidViscosity);
        p.vel.set(Math.cos(angle) * spd, 0.03 + Math.random() * 0.05, Math.sin(angle) * spd);
        p.life = 1;
        p.active = true;
        spawnIdx.current++;
      }

      // Update
      for (const p of particles.current) {
        if (!p.active) continue;
        p.pos.add(p.vel.clone().multiplyScalar(speed));
        p.vel.y -= 0.002 * speed;
        p.life -= 0.025 * speed;
        if (p.life <= 0 || p.pos.y < SURFACE_Y - 0.1) p.active = false;
      }
    }

    const arr = posArray.current;
    let count = 0;
    for (const p of particles.current) {
      if (!p.active) continue;
      arr[count * 3] = p.pos.x;
      arr[count * 3 + 1] = p.pos.y;
      arr[count * 3 + 2] = p.pos.z;
      count++;
    }
    // Zero remaining
    for (let i = count * 3; i < MAX_SPLASHES * 3; i++) arr[i] = 0;

    const geo = pointsRef.current.geometry;
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    geo.setDrawRange(0, count);
    geo.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry />
      <pointsMaterial color="#aaddff" size={0.05} transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 10, 5]} intensity={0.6} />
      <pointLight position={[-5, 5, -5]} intensity={0.3} color="#4488cc" />
      <RainDrops />
      <LiquidSurface />
      <Ripples />
      <SplashParticles />

      {/* Liquid depth volume — box below the surface */}
      <mesh position={[0, SURFACE_Y - 1.5, 0]}>
        <boxGeometry args={[24, 3, 24]} />
        <meshStandardMaterial color="#0d2840" transparent opacity={0.9} />
      </mesh>

      <OrbitControls
        enablePan={true}
        enableZoom={true}
        maxPolarAngle={Math.PI / 2}
        minDistance={3}
        maxDistance={25}
        target={[0, 0, 0]}
      />
      <fog attach="fog" args={['#0a0e1a', 10, 30]} />
    </>
  );
}

export default function Simulation3D() {
  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas
        camera={{ position: [8, 6, 8], fov: 55, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#0a0e1a' }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
