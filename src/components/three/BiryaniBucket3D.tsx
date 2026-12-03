'use client';

import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles, OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

function useBucketBrandTexture() {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;

    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 768;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    const drawLabel = (logoImg?: HTMLImageElement) => {
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#D10A18');
      grad.addColorStop(0.5, '#B30612');
      grad.addColorStop(1, '#8A030C');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#F5C451';
      ctx.fillRect(0, 26, canvas.width, 10);
      ctx.fillRect(0, canvas.height - 36, canvas.width, 10);

      const centers = [canvas.width * 0.25, canvas.width * 0.75];

      centers.forEach((cx) => {
        ctx.save();

        const logoY = 260;
        const radius = 128;

        ctx.beginPath();
        ctx.arc(cx, logoY, radius + 12, 0, Math.PI * 2);
        ctx.fillStyle = '#F5C451';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, logoY, radius + 4, 0, Math.PI * 2);
        ctx.fillStyle = '#C80815';
        ctx.fill();

        if (logoImg) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, logoY, radius, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(
            logoImg,
            cx - radius,
            logoY - radius,
            radius * 2,
            radius * 2
          );
          ctx.restore();
        } else {
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.font = 'italic bold 96px Georgia, serif';
          ctx.fillText('JC', cx, logoY + 32);
        }

        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFDF8';
        ctx.font = 'bold 76px Georgia, serif';
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = 12;
        ctx.fillText('JESSY CATERERS', cx, 495);

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FDE047';
        ctx.font = 'bold 34px sans-serif';
        ctx.fillText('CHRISTMAS BIRYANI BUCKET', cx, 558);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.roundRect(cx - 170, 588, 340, 52, 26);
        ctx.fill();
        ctx.strokeStyle = '#F5C451';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText('★ SERVES 7–8 MEMBERS ★', cx, 623);

        ctx.restore();
      });

      tex.needsUpdate = true;
    };

    drawLabel(undefined);

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.src = '/images/jc-icon.png';
    img.onload = () => drawLabel(img);

    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

/**
 * Procedural high-detail Biryani Rice texture (saffron & white basmati grains,
 * caramelized onions, roasted cashews, coriander leaves & spiced masala).
 */
function useBiryaniRiceTexture() {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Warm spiced saffron base
    const baseGrad = ctx.createRadialGradient(512, 512, 60, 512, 512, 512);
    baseGrad.addColorStop(0, '#f59e0b');
    baseGrad.addColorStop(0.55, '#d97706');
    baseGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 1024, 1024);

    // Deterministic pseudo-random helper
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const riceColors = [
      '#fef3c7', // white/cream basmati
      '#fde68a', // light saffron
      '#fbbf24', // golden saffron
      '#f59e0b', // deep saffron
      '#ea580c', // masala coated grain
      '#fffbeb', // steamed white grain
    ];

    // Draw 4,200 individual basmati rice grains
    for (let i = 0; i < 4200; i++) {
      const x = rand() * 1024;
      const y = rand() * 1024;
      const angle = rand() * Math.PI * 2;
      const len = 10 + rand() * 11;
      const wid = 2.6 + rand() * 1.4;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = riceColors[Math.floor(rand() * riceColors.length)];
      ctx.beginPath();
      ctx.ellipse(0, 0, len / 2, wid / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Caramelized crispy fried onions (birista)
    for (let i = 0; i < 180; i++) {
      const x = rand() * 1024;
      const y = rand() * 1024;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rand() * Math.PI);
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 8 + rand() * 8, 0, Math.PI * 0.9);
      ctx.stroke();
      ctx.restore();
    }

    // Fresh chopped coriander & mint specks
    for (let i = 0; i < 160; i++) {
      const x = rand() * 1024;
      const y = rand() * 1024;
      ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#22c55e';
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 2.8, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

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
      child.position.y = 1.25 + cycle * 1.45;
      child.position.x = puff.x + Math.sin(t * 1.5 + puff.offset) * 0.12;
      const scale = Math.sin(cycle * Math.PI) * 0.28 + 0.05;
      child.scale.setScalar(scale);
    });
  });

  return (
    <group ref={groupRef}>
      {puffs.map((p, i) => (
        <mesh key={i} position={[p.x, 1.3, p.z]}>
          <sphereGeometry args={[0.45, 16, 16]} />
          <meshStandardMaterial
            color="#fff7e6"
            transparent
            opacity={0.2}
            roughness={1}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function ChristmasTree3D({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  const starRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (starRef.current) {
      starRef.current.rotation.y = clock.getElapsedTime() * 1.4;
    }
  });

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.08, 0.11, 0.35, 12]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.55, 0]} castShadow>
        <coneGeometry args={[0.58, 0.72, 16]} />
        <meshStandardMaterial color="#14532d" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <coneGeometry args={[0.44, 0.62, 16]} />
        <meshStandardMaterial color="#166534" roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.3, 0]} castShadow>
        <coneGeometry args={[0.28, 0.5, 16]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      <mesh ref={starRef} position={[0, 1.62, 0]}>
        <octahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial
          color="#fde047"
          emissive="#f59e0b"
          emissiveIntensity={1.4}
          metalness={0.8}
          roughness={0.15}
        />
      </mesh>
      {[
        [0.28, 0.45, 0.25, '#ef4444'],
        [-0.25, 0.5, 0.28, '#fbbf24'],
        [0.18, 0.85, -0.22, '#ef4444'],
        [-0.18, 0.92, 0.2, '#fbbf24'],
        [0.08, 1.2, 0.14, '#ffffff'],
      ].map(([x, y, z, col], idx) => (
        <mesh key={idx} position={[x as number, y as number, z as number]}>
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshStandardMaterial
            color={col as string}
            emissive={col as string}
            emissiveIntensity={0.45}
            metalness={0.6}
            roughness={0.2}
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
      starsRef.current.rotation.y = clock.getElapsedTime() * 0.5;
    }
  });

  return (
    <group ref={starsRef}>
      {[0, 1, 2, 3].map((i) => {
        const angle = (i * Math.PI * 2) / 4;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 1.95, 0.45 + (i % 2) * 0.35, Math.sin(angle) * 1.95]}
            rotation={[0.4, angle, 0.2]}
          >
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial
              color="#ffd76a"
              emissive="#f59e0b"
              emissiveIntensity={0.95}
              metalness={0.8}
              roughness={0.15}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function BiryaniTopMound() {
  const riceTexture = useBiryaniRiceTexture();

  // Individual 3D rice grain clusters & spiced meat/garnish pieces piled high
  const chickenPieces = useMemo(
    () => [
      { pos: [-0.22, 1.18, 0.18] as [number, number, number], rot: [0.3, 0.5, 0.2] as [number, number, number], scale: [0.24, 0.14, 0.16] as [number, number, number] },
      { pos: [0.26, 1.16, -0.08] as [number, number, number], rot: [-0.2, 1.1, 0.4] as [number, number, number], scale: [0.22, 0.13, 0.15] as [number, number, number] },
      { pos: [0.02, 1.24, -0.22] as [number, number, number], rot: [0.4, -0.4, 0.1] as [number, number, number], scale: [0.2, 0.12, 0.14] as [number, number, number] },
      { pos: [-0.08, 1.26, 0.02] as [number, number, number], rot: [0.1, 0.8, -0.3] as [number, number, number], scale: [0.25, 0.14, 0.16] as [number, number, number] },
    ],
    []
  );

  const garnishes = useMemo(
    () => [
      { pos: [0.35, 1.12, 0.35] as [number, number, number], color: '#15803d', size: 0.065 },
      { pos: [-0.42, 1.1, 0.22] as [number, number, number], color: '#16a34a', size: 0.06 },
      { pos: [0.18, 1.22, 0.25] as [number, number, number], color: '#fef08a', size: 0.05 },
      { pos: [-0.25, 1.15, -0.35] as [number, number, number], color: '#15803d', size: 0.065 },
      { pos: [0.48, 1.04, -0.24] as [number, number, number], color: '#22c55e', size: 0.055 },
      { pos: [0.05, 1.3, 0.12] as [number, number, number], color: '#22c55e', size: 0.06 },
      { pos: [-0.35, 1.06, 0.45] as [number, number, number], color: '#fde047', size: 0.045 },
    ],
    []
  );

  return (
    <group>
      {/* Main Textured Biryani Rice Dome (Piled High Above Rim) */}
      <mesh position={[0, 0.86, 0]} scale={[1.04, 0.48, 1.04]}>
        <sphereGeometry args={[1.08, 48, 32]} />
        <meshStandardMaterial
          map={riceTexture ?? undefined}
          color="#ffffff"
          roughness={0.82}
          metalness={0.04}
        />
      </mesh>

      {/* Top Peak Biryani Mound */}
      <mesh position={[0, 1.12, 0]} scale={[0.72, 0.32, 0.72]}>
        <sphereGeometry args={[0.92, 32, 24]} />
        <meshStandardMaterial
          map={riceTexture ?? undefined}
          color="#ffffff"
          roughness={0.85}
          metalness={0.04}
        />
      </mesh>

      {/* Roasted Spiced Chicken / Mutton Pieces on Top */}
      {chickenPieces.map((p, idx) => (
        <mesh key={idx} position={p.pos} rotation={p.rot} scale={p.scale}>
          <dodecahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color="#b43c12" roughness={0.55} metalness={0.08} />
        </mesh>
      ))}

      {/* Fresh Coriander, Mint & Roasted Cashew Garnishes */}
      {garnishes.map((g, idx) => (
        <mesh key={idx} position={g.pos} rotation={[idx * 0.5, idx * 0.7, 0]}>
          <dodecahedronGeometry args={[g.size, 0]} />
          <meshStandardMaterial color={g.color} roughness={0.5} />
        </mesh>
      ))}

      {/* Green Chili Accent */}
      <mesh position={[0.14, 1.19, 0.38]} rotation={[0.4, 0.6, 0.9]}>
        <capsuleGeometry args={[0.028, 0.22, 6, 12]} />
        <meshStandardMaterial color="#16a34a" roughness={0.35} />
      </mesh>
    </group>
  );
}

function BiryaniBucketModel() {
  const bucketRef = useRef<THREE.Group>(null);
  const brandTexture = useBucketBrandTexture();

  useFrame(({ clock }) => {
    if (bucketRef.current) {
      bucketRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.4) * 0.25;
    }
  });

  return (
    <group position={[0, -0.3, 0]}>
      <ChristmasTree3D position={[-1.9, -0.85, -0.45]} scale={0.95} />
      <ChristmasTree3D position={[1.9, -0.85, -0.35]} scale={0.85} />

      <mesh position={[-1.25, -0.78, 0.55]} rotation={[0, 0.35, 0]}>
        <boxGeometry args={[0.34, 0.3, 0.34]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.35} />
      </mesh>
      <mesh position={[1.3, -0.8, 0.5]} rotation={[0, -0.4, 0]}>
        <boxGeometry args={[0.3, 0.26, 0.3]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.75} roughness={0.25} />
      </mesh>

      <Float speed={2.4} rotationIntensity={0.22} floatIntensity={0.52}>
        <group ref={bucketRef}>
          {/* Main Crimson Bucket Body with Front & Back Jessy Caterers Logo + Name */}
          <mesh position={[0, 0, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow>
            <cylinderGeometry args={[1.18, 0.86, 1.85, 64]} />
            <meshStandardMaterial
              map={brandTexture ?? undefined}
              color={brandTexture ? '#ffffff' : '#C80815'}
              roughness={0.32}
              metalness={0.12}
            />
          </mesh>

          {/* Top Gold Rim */}
          <mesh position={[0, 0.93, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.19, 0.06, 20, 64]} />
            <meshStandardMaterial
              color="#F5C451"
              emissive="#8a6210"
              emissiveIntensity={0.28}
              metalness={0.68}
              roughness={0.22}
            />
          </mesh>

          {/* Bottom Gold Rim */}
          <mesh position={[0, -0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.87, 0.05, 16, 48]} />
            <meshStandardMaterial
              color="#F5C451"
              emissive="#8a6210"
              emissiveIntensity={0.28}
              metalness={0.68}
              roughness={0.22}
            />
          </mesh>

          {/* Gold Bucket Handle */}
          <mesh position={[0, 0.85, 0]}>
            <torusGeometry args={[1.24, 0.035, 12, 48, Math.PI]} />
            <meshStandardMaterial
              color="#F5C451"
              emissive="#8a6210"
              emissiveIntensity={0.25}
              metalness={0.72}
              roughness={0.22}
            />
          </mesh>

          {/* Textured Biryani Rice Mound & Spiced Pieces */}
          <BiryaniTopMound />

          <SteamParticles />
          <OrbitingStars />
        </group>
      </Float>
    </group>
  );
}

export function BiryaniBucket3D() {
  return (
    <div className="relative h-[380px] w-full sm:h-[440px] lg:h-[500px]">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-72 w-72 rounded-full bg-gradient-to-tr from-[#C80815]/40 via-amber-500/25 to-emerald-600/25 blur-3xl" />
      </div>

      <Canvas
        camera={{ position: [0, 1.55, 4.75], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.95} />
        <directionalLight position={[4, 6, 4]} intensity={1.95} color="#fff5db" />
        <directionalLight position={[-4, 4, -4]} intensity={1.15} color="#fff5db" />
        <pointLight position={[0, -2, 3]} intensity={0.9} color="#f59e0b" />

        <BiryaniBucketModel />

        <Sparkles count={45} scale={5.5} size={2.8} speed={0.45} color="#ffd76a" />
        <Sparkles count={60} scale={6.5} size={2.2} speed={0.7} color="#ffffff" />

        <ContactShadows
          position={[0, -1.55, 0]}
          opacity={0.55}
          scale={8}
          blur={2.4}
          far={4}
          color="#000000"
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={1.25}
          minPolarAngle={Math.PI / 3.4}
          maxPolarAngle={Math.PI / 2.1}
        />
      </Canvas>

      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-amber-400/30 bg-black/55 px-3.5 py-1 text-[11px] font-medium text-amber-200/90 backdrop-blur-md">
        Drag to rotate 3D Biryani Bucket • Chicken &amp; Mutton Available
      </div>
    </div>
  );
}
