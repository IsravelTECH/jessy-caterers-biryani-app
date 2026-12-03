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
      grad.addColorStop(0.5, '#A80510');
      grad.addColorStop(1, '#750209');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#F5C451';
      ctx.fillRect(0, 24, canvas.width, 10);
      ctx.fillRect(0, canvas.height - 34, canvas.width, 10);

      // Front (25%) & Back (75%) Panels
      const centers = [canvas.width * 0.25, canvas.width * 0.75];

      centers.forEach((cx) => {
        ctx.save();

        // Gold circular crest border
        ctx.beginPath();
        ctx.arc(cx, 384, 245, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(20, 4, 5, 0.35)';
        ctx.fill();
        ctx.lineWidth = 8;
        ctx.strokeStyle = '#F5C451';
        ctx.stroke();

        // Official Jessy Caterers Logo inside crest
        const logoY = 265;
        const radius = 108;

        ctx.beginPath();
        ctx.arc(cx, logoY, radius + 6, 0, Math.PI * 2);
        ctx.fillStyle = '#F5C451';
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
        }

        // Brand Name: JESSY CATERERS
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFDF8';
        ctx.font = 'bold 64px Georgia, serif';
        ctx.shadowColor = 'rgba(0,0,0,0.65)';
        ctx.shadowBlur = 10;
        ctx.fillText('JESSY CATERERS', cx, 452);

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FDE047';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText('ROYAL CHRISTMAS BIRYANI', cx, 506);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText('★ SERVES 7–8 MEMBERS ★', cx, 552);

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
 * Extracts the real biryani rice & roasted chicken top region from
 * /images/real-biryani-bucket.jpg into a seamless 3D dome texture.
 */
function useRealBiryaniTopTexture() {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    // Warm saffron fallback while image loads
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 0, 1024, 1024);
    tex.needsUpdate = true;

    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.src = '/images/real-biryani-bucket.jpg';
    img.onload = () => {
      // Crop the lush biryani rice & chicken pile from the center-top of the photo
      const sx = img.width * 0.24;
      const sy = img.height * 0.22;
      const sw = img.width * 0.52;
      const sh = img.height * 0.24;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 1024, 1024);
      tex.needsUpdate = true;
    };

    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

function RealDisplacedBiryaniMound() {
  const riceTexture = useRealBiryaniTopTexture();

  // Create an organically bumpy 3D mound geometry so the rice & chicken pile has real 3D relief
  const geometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(1.12, 56, 36, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      // Organic multi-frequency displacement for realistic piled rice & meat contours
      const bump =
        Math.sin(x * 7.5 + z * 5.2) * 0.045 +
        Math.cos(z * 9.1 - x * 6.3) * 0.035 +
        Math.sin((x + z) * 14) * 0.018;
      const factor = 1 + bump * (y > 0.1 ? 1 : 0.2);
      pos.setXYZ(i, x * factor, y * 0.52 * factor, z * factor);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={geometry} position={[0, 0.85, 0]} castShadow receiveShadow>
      <meshStandardMaterial
        map={riceTexture ?? undefined}
        color="#ffffff"
        roughness={0.78}
        metalness={0.05}
      />
    </mesh>
  );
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

function BiryaniBucketModel() {
  const bucketRef = useRef<THREE.Group>(null);
  const brandTexture = useBucketBrandTexture();

  useFrame(({ clock }) => {
    if (bucketRef.current) {
      bucketRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.4) * 0.28;
    }
  });

  return (
    <group position={[0, -0.3, 0]}>
      <ChristmasTree3D position={[-1.95, -0.85, -0.45]} scale={0.95} />
      <ChristmasTree3D position={[1.95, -0.85, -0.35]} scale={0.85} />

      <mesh position={[-1.25, -0.78, 0.55]} rotation={[0, 0.35, 0]}>
        <boxGeometry args={[0.34, 0.3, 0.34]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.35} />
      </mesh>
      <mesh position={[1.3, -0.8, 0.5]} rotation={[0, -0.4, 0]}>
        <boxGeometry args={[0.3, 0.26, 0.3]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.75} roughness={0.25} />
      </mesh>

      <Float speed={2.4} rotationIntensity={0.2} floatIntensity={0.5}>
        <group ref={bucketRef}>
          {/* Main Crimson Bucket Body with Front & Back Jessy Caterers Logo + Name */}
          <mesh position={[0, 0, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow>
            <cylinderGeometry args={[1.18, 0.86, 1.85, 64]} />
            <meshStandardMaterial
              map={brandTexture ?? undefined}
              color={brandTexture ? '#ffffff' : '#C80815'}
              roughness={0.26}
              metalness={0.16}
            />
          </mesh>

          {/* Top Gold Rim */}
          <mesh position={[0, 0.93, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.19, 0.06, 20, 64]} />
            <meshStandardMaterial
              color="#F5C451"
              emissive="#8a6210"
              emissiveIntensity={0.28}
              metalness={0.7}
              roughness={0.2}
            />
          </mesh>

          {/* Bottom Gold Rim */}
          <mesh position={[0, -0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.87, 0.05, 16, 48]} />
            <meshStandardMaterial
              color="#F5C451"
              emissive="#8a6210"
              emissiveIntensity={0.28}
              metalness={0.7}
              roughness={0.2}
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

          {/* Realistic Photo-Textured Displaced 3D Biryani Rice Mound */}
          <RealDisplacedBiryaniMound />

          <SteamParticles />
          <OrbitingStars />
        </group>
      </Float>
    </group>
  );
}

export function BiryaniBucket3D() {
  return (
    <div className="relative h-[400px] w-full sm:h-[460px] lg:h-[520px]">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-72 w-72 rounded-full bg-gradient-to-tr from-[#C80815]/40 via-amber-500/25 to-emerald-600/25 blur-3xl" />
      </div>

      <Canvas
        camera={{ position: [0, 1.55, 4.75], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.95} />
        <directionalLight position={[4, 6, 4]} intensity={2.0} color="#fff5db" />
        <directionalLight position={[-4, 4, -4]} intensity={1.2} color="#fff5db" />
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
          autoRotateSpeed={1.2}
          minPolarAngle={Math.PI / 3.4}
          maxPolarAngle={Math.PI / 2.1}
        />
      </Canvas>

      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-amber-400/30 bg-black/60 px-4 py-1 text-[11px] font-medium text-amber-200/95 backdrop-blur-md">
        Drag to rotate 360° 3D Bucket • Serves 7–8 Members
      </div>
    </div>
  );
}
