'use client';

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles, OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

function SteamParticles() {
  const groupRef = useRef<THREE.Group>(null);
  const puffs = useMemo(
    () => [
      { x: -0.25, z: 0.1, speed: 0.55, offset: 0 },
      { x: 0.2, z: -0.15, speed: 0.7, offset: 1.5 },
      { x: 0.0, z: 0.22, speed: 0.6, offset: 3.1 },
      { x: -0.1, z: -0.2, speed: 0.5, offset: 4.2 },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const puff = puffs[idx];
      const cycle = ((t * puff.speed + puff.offset) % 3) / 3;
      child.position.y = 1.05 + cycle * 1.4;
      child.position.x = puff.x + Math.sin(t * 1.5 + puff.offset) * 0.12;
      const scale = Math.sin(cycle * Math.PI) * 0.28 + 0.05;
      child.scale.setScalar(scale);
    });
  });

  return (
    <group ref={groupRef}>
      {puffs.map((p, i) => (
        <mesh key={i} position={[p.x, 1.1, p.z]}>
          <sphereGeometry args={[0.45, 16, 16]} />
          <meshStandardMaterial
            color="#fff7e6"
            transparent
            opacity={0.22}
            roughness={1}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function OrbitingStars() {
  const starsRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (starsRef.current) {
      starsRef.current.rotation.y = clock.getElapsedTime() * 0.45;
    }
  });

  return (
    <group ref={starsRef}>
      {[0, 1, 2].map((i) => {
        const angle = (i * Math.PI * 2) / 3;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 1.85, 0.3 + (i % 2) * 0.4, Math.sin(angle) * 1.85]}
            rotation={[0.4, angle, 0.2]}
          >
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial
              color="#ffd76a"
              emissive="#f59e0b"
              emissiveIntensity={0.9}
              metalness={0.8}
              roughness={0.15}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function BiryaniBucketModel() {
  const bucketRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (bucketRef.current) {
      bucketRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.35) * 0.25;
    }
  });

  return (
    <Float speed={2.2} rotationIntensity={0.25} floatIntensity={0.55}>
      <group ref={bucketRef} position={[0, -0.25, 0]}>
        {/* Main Crimson Bucket Body */}
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[1.18, 0.86, 1.85, 48]} />
          <meshStandardMaterial
            color="#C80815"
            roughness={0.28}
            metalness={0.22}
          />
        </mesh>

        {/* Gold Decorative Band */}
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[1.08, 1.01, 0.38, 48, 1, true]} />
          <meshStandardMaterial
            color="#D4AF37"
            metalness={0.88}
            roughness={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Top Gold Rim */}
        <mesh position={[0, 0.93, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.19, 0.06, 20, 64]} />
          <meshStandardMaterial color="#F5C451" metalness={0.9} roughness={0.18} />
        </mesh>

        {/* Bottom Gold Rim */}
        <mesh position={[0, -0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.87, 0.05, 16, 48]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Gold Bucket Handle */}
        <mesh position={[0, 0.85, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[1.24, 0.035, 12, 48, Math.PI]} />
          <meshStandardMaterial color="#F5C451" metalness={0.92} roughness={0.18} />
        </mesh>

        {/* Saffron Biryani Mound */}
        <mesh position={[0, 0.82, 0]} scale={[1, 0.42, 1]}>
          <sphereGeometry args={[1.08, 32, 24]} />
          <meshStandardMaterial
            color="#e59a24"
            roughness={0.72}
            metalness={0.05}
          />
        </mesh>

        {/* Spice & Garnish Accents on Top */}
        {[
          [0.35, 1.06, 0.25, '#15803d'],
          [-0.38, 1.04, 0.18, '#b91c1c'],
          [0.1, 1.12, -0.32, '#fef08a'],
          [-0.2, 1.08, -0.25, '#166534'],
          [0.45, 0.98, -0.2, '#facc15'],
        ].map(([x, y, z, col], i) => (
          <mesh key={i} position={[x as number, y as number, z as number]}>
            <dodecahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial color={col as string} roughness={0.4} />
          </mesh>
        ))}

        {/* Rising Steam */}
        <SteamParticles />

        {/* Orbiting Christmas Stars */}
        <OrbitingStars />
      </group>
    </Float>
  );
}

export function BiryaniBucket3D() {
  return (
    <div className="relative h-[380px] w-full sm:h-[440px] lg:h-[500px]">
      {/* Radial glow behind bucket */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-72 w-72 rounded-full bg-gradient-to-tr from-[#C80815]/40 via-amber-500/25 to-emerald-600/20 blur-3xl" />
      </div>

      <Canvas
        camera={{ position: [0, 1.35, 4.35], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 4]} intensity={1.8} color="#fff5db" />
        <pointLight position={[-4, 2, -3]} intensity={1.2} color="#ff4d4d" />
        <pointLight position={[0, -2, 3]} intensity={0.8} color="#f59e0b" />

        <BiryaniBucketModel />

        <Sparkles
          count={48}
          scale={5}
          size={2.8}
          speed={0.45}
          color="#ffd76a"
        />

        <ContactShadows
          position={[0, -1.6, 0]}
          opacity={0.55}
          scale={7}
          blur={2.4}
          far={4}
          color="#000000"
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={1.1}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 2.1}
        />
      </Canvas>

      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-amber-400/30 bg-black/50 px-3.5 py-1 text-[11px] font-medium text-amber-200/90 backdrop-blur-md">
        Drag to rotate 3D Bucket • Christmas Special
      </div>
    </div>
  );
}
