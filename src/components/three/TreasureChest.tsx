import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group, Mesh } from 'three';
import * as THREE from 'three';

function ResponsiveChestRig({ open, locksCleared }: { open: boolean; locksCleared: number }) {
  const { viewport } = useThree();
  const scale = Math.min(1, Math.max(0.66, viewport.width / 5.4));
  return (
    <group scale={scale}>
      <ChestModel open={open} locksCleared={locksCleared} />
    </group>
  );
}

function ChestModel({ open, locksCleared = 0 }: { open: boolean; locksCleared: number }) {
  const root = useRef<Group>(null);
  const lid = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const beam = useRef<Mesh>(null);
  const ringRefs = useRef<(Group | null)[]>([]);
  const sparkRef = useRef<THREE.Points>(null);

  const sparkPositions = useMemo(() => {
    const arr = new Float32Array(70 * 3);
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.2 + Math.random() * 1.4;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = Math.random() * 2.2;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);

  const ringColors = ['#FF2E93', '#00F5FF', '#CCFF00', '#FFE600', '#9D00FF'];

  useFrame(({ clock, pointer }, dt) => {
    const t = clock.elapsedTime;
    if (root.current) {
      root.current.rotation.y = Math.sin(t * 0.55) * 0.42 + pointer.x * 0.35;
      root.current.rotation.x = 0.14 + Math.sin(t * 0.4) * 0.05 - pointer.y * 0.15;
      root.current.position.y = Math.sin(t * 1.3) * 0.13 - 0.18;
    }
    if (lid.current) {
      const targetRot = open ? -1.85 : Math.min(0, -locksCleared * 0.06);
      lid.current.rotation.x += (targetRot - lid.current.rotation.x) * Math.min(1, dt * 4.5);
    }
    if (core.current) {
      core.current.rotation.y = t * 2.2;
      core.current.rotation.x = t * 1.4;
      const targetY = open ? 1.15 : 0.35;
      core.current.position.y += (targetY - core.current.position.y) * Math.min(1, dt * 3.5);
      const s = open ? 1.15 + Math.sin(t * 4) * 0.1 : 0.3 + locksCleared * 0.05;
      core.current.scale.setScalar(s);
    }
    if (beam.current) {
      const targetScale = open ? 1 : 0.001;
      beam.current.scale.y += (targetScale - beam.current.scale.y) * Math.min(1, dt * 4);
      beam.current.scale.x = open ? 1 + Math.sin(t * 5) * 0.08 : 0.001;
      beam.current.scale.z = beam.current.scale.x;
    }
    ringRefs.current.forEach((rg, i) => {
      if (!rg) return;
      const cleared = i < locksCleared || open;
      const targetScale = cleared ? 1.7 + i * 0.16 : 1;
      rg.scale.x += (targetScale - rg.scale.x) * Math.min(1, dt * 3);
      rg.scale.y = rg.scale.x;
      rg.scale.z = rg.scale.x;
      rg.rotation.z = t * (0.45 + i * 0.12) * (i % 2 === 0 ? 1 : -1);
      rg.rotation.x = Math.PI / 2 + Math.sin(t * 0.5 + i) * (cleared ? 0.6 : 0.25);
    });
    if (sparkRef.current) {
      sparkRef.current.rotation.y = t * 0.6;
      sparkRef.current.position.y = open ? 0.15 + Math.sin(t * 2) * 0.15 : -0.6;
      sparkRef.current.visible = open || locksCleared > 0;
    }
  });

  return (
    <group ref={root}>
      {/* Chest Base */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.35, 1.05, 1.45]} />
        <meshStandardMaterial color="#5B11B8" metalness={0.62} roughness={0.22} emissive="#4C1D95" emissiveIntensity={0.45} />
      </mesh>
      {/* Neon Trim Rails */}
      <mesh position={[0, -0.45, 0.74]}>
        <boxGeometry args={[2.42, 0.1, 0.08]} />
        <meshStandardMaterial color="#00F5FF" emissive="#00F5FF" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[0, 0.45, 0.74]}>
        <boxGeometry args={[2.42, 0.08, 0.08]} />
        <meshStandardMaterial color="#FF2E93" emissive="#FF2E93" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[-1.12, 0, 0.74]}>
        <boxGeometry args={[0.14, 1.08, 0.09]} />
        <meshStandardMaterial color="#CCFF00" emissive="#CCFF00" emissiveIntensity={0.85} />
      </mesh>
      <mesh position={[1.12, 0, 0.74]}>
        <boxGeometry args={[0.14, 1.08, 0.09]} />
        <meshStandardMaterial color="#CCFF00" emissive="#CCFF00" emissiveIntensity={0.85} />
      </mesh>

      {/* Chest Lid */}
      <group ref={lid} position={[0, 0.52, -0.72]}>
        <mesh position={[0, 0, 0.72]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.72, 0.72, 2.38, 28, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#FF2E93" metalness={0.58} roughness={0.24} emissive="#9D174D" emissiveIntensity={0.55} />
        </mesh>
        {/* Lid Glow Strap */}
        <mesh position={[0, 0.01, 0.72]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.75, 0.75, 0.28, 28, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#00F5FF" emissive="#00F5FF" emissiveIntensity={0.95} />
        </mesh>
      </group>

      {/* Center Lock Clasp */}
      <mesh position={[0, 0.28, 0.78]}>
        <boxGeometry args={[0.42, 0.54, 0.18]} />
        <meshStandardMaterial
          color={open ? '#00F5FF' : '#CCFF00'}
          emissive={open ? '#00F5FF' : '#CCFF00'}
          emissiveIntensity={1.25}
        />
      </mesh>

      {/* Inner Floating Treasure Core */}
      <mesh ref={core} position={[0, 0.4, 0]}>
        <octahedronGeometry args={[0.48, 0]} />
        <meshStandardMaterial color="#FFE600" emissive="#FFD166" emissiveIntensity={2.0} metalness={0.2} roughness={0.1} />
      </mesh>

      {/* Radiant Light Beam when Open */}
      <mesh ref={beam} position={[0, 1.5, 0]} scale={[0.001, 0.001, 0.001]}>
        <cylinderGeometry args={[1.15, 0.4, 2.8, 20, 1, true]} />
        <meshBasicMaterial color="#00F5FF" transparent opacity={0.25} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* 5 Orbiting Neon Lock Rings */}
      {[0, 1, 2, 3, 4].map((i) => {
        const cleared = i < locksCleared || open;
        return (
          <group
            key={i}
            ref={(el) => {
              ringRefs.current[i] = el;
            }}
            position={[0, 0.15, 0]}
          >
            <mesh>
              <torusGeometry args={[1.7 + i * 0.12, cleared ? 0.025 : 0.045, 10, 48]} />
              <meshBasicMaterial color={ringColors[i]} transparent opacity={cleared ? 0.35 : 0.85} />
            </mesh>
          </group>
        );
      })}

      {/* Rising Neon Sparkles */}
      <points ref={sparkRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sparkPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.09} color="#FFE600" transparent opacity={0.9} depthWrite={false} />
      </points>
    </group>
  );
}

export default function TreasureChest({
  open = false,
  locksCleared = 0,
  heightClass = 'h-60 sm:h-72',
}: {
  open?: boolean;
  locksCleared?: number;
  heightClass?: string;
}) {
  return (
    <div className={`relative w-full ${heightClass}`}>
      <Canvas
        camera={{ position: [0, 0.85, 5.2], fov: 46 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
        fallback={<div className="flex h-full items-center justify-center text-cyan">3D Treasure Chest</div>}
      >
        <ambientLight intensity={1.1} />
        <pointLight position={[-3, 3, 3.5]} color="#FF2E93" intensity={38} />
        <pointLight position={[3, 1.5, 3.5]} color="#00F5FF" intensity={38} />
        <pointLight position={[0, 2, 0]} color="#FFE600" intensity={open ? 45 : 10} />
        <ResponsiveChestRig open={open} locksCleared={locksCleared} />
      </Canvas>
    </div>
  );
}
