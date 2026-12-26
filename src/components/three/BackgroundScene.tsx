import { Canvas, useFrame } from '@react-three/fiber';
import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { type BgMode, PALETTES } from '../../data/themes';
import { usePlayer } from '../../store/playerStore';

interface ShapeData {
  type: 'box' | 'torus' | 'octa' | 'ico';
  pos: [number, number, number];
  rot: [number, number, number];
  speed: [number, number, number];
  floatSpeed: number;
  floatAmp: number;
  phase: number;
  scale: number;
  colorSlot: 0 | 1 | 2 | 3;
}

const FLOATING_SHAPES: ShapeData[] = [
  { type: 'box', pos: [-0.2, 2.2, -3.5], rot: [0.4, 0.7, 0.2], speed: [0.35, 0.45, 0.15], floatSpeed: 0.7, floatAmp: 0.35, phase: 0, scale: 0.85, colorSlot: 3 },
  { type: 'octa', pos: [-3.1, 1.3, -4.5], rot: [0.2, 0.5, 0.3], speed: [0.25, 0.55, 0.2], floatSpeed: 0.9, floatAmp: 0.42, phase: 1.4, scale: 0.68, colorSlot: 3 },
  { type: 'torus', pos: [3.2, 1.2, -4.2], rot: [0.8, 0.2, 0.6], speed: [0.4, 0.3, 0.35], floatSpeed: 0.8, floatAmp: 0.38, phase: 2.1, scale: 0.72, colorSlot: 2 },
  { type: 'box', pos: [5.4, -0.4, -4.8], rot: [0.3, 0.9, 0.5], speed: [0.3, 0.4, 0.25], floatSpeed: 0.65, floatAmp: 0.3, phase: 0.8, scale: 0.65, colorSlot: 2 },
  { type: 'box', pos: [-5.1, -0.7, -4.6], rot: [0.5, 0.2, 0.8], speed: [0.3, 0.35, 0.3], floatSpeed: 0.75, floatAmp: 0.35, phase: 3.1, scale: 0.62, colorSlot: 0 },
  { type: 'box', pos: [0.0, -2.55, -2.2], rot: [0.2, 0.3, 0.05], speed: [0.18, 0.38, 0.12], floatSpeed: 0.85, floatAmp: 0.28, phase: 1.8, scale: 0.68, colorSlot: 2 },
  { type: 'torus', pos: [-2.1, -2.15, -3.5], rot: [1.1, 0.4, 0.2], speed: [0.28, 0.42, 0.22], floatSpeed: 0.6, floatAmp: 0.3, phase: 4.0, scale: 0.55, colorSlot: 0 },
  { type: 'torus', pos: [4.6, -1.9, -4.0], rot: [0.5, 0.9, 0.4], speed: [0.35, 0.22, 0.4], floatSpeed: 0.7, floatAmp: 0.25, phase: 2.7, scale: 0.52, colorSlot: 2 },
  { type: 'box', pos: [3.6, -0.6, -5.6], rot: [0.2, 0.4, 0.3], speed: [0.2, 0.3, 0.15], floatSpeed: 0.55, floatAmp: 0.4, phase: 5.1, scale: 0.72, colorSlot: 2 },
  { type: 'ico', pos: [-4.6, 2.3, -6.5], rot: [0.1, 0.3, 0.2], speed: [0.22, 0.34, 0.18], floatSpeed: 0.6, floatAmp: 0.45, phase: 0.5, scale: 0.7, colorSlot: 1 },
  { type: 'ico', pos: [5.9, 2.0, -6.2], rot: [0.4, 0.6, 0.1], speed: [0.28, 0.2, 0.32], floatSpeed: 0.5, floatAmp: 0.35, phase: 3.6, scale: 0.62, colorSlot: 0 },
  { type: 'octa', pos: [1.5, 2.8, -6.0], rot: [0.3, 0.2, 0.4], speed: [0.32, 0.48, 0.16], floatSpeed: 0.8, floatAmp: 0.3, phase: 1.0, scale: 0.48, colorSlot: 2 },
];

function Starfield({ count = 780, accentColor }: { count?: number; accentColor: React.MutableRefObject<THREE.Color> }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, colors, starTex } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#6EFBFF'),
      new THREE.Color('#FFFFFF'),
      new THREE.Color('#FF79C6'),
      new THREE.Color('#DBFF4D'),
      new THREE.Color('#E0AAFF'),
      new THREE.Color('#00F5FF'),
    ];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 42;
      pos[i * 3 + 1] = (Math.random() - 0.42) * 26;
      pos[i * 3 + 2] = -1.5 - Math.random() * 24;
      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    // Crisp circular glowing star sprite so stars read bright and twinkly instead of tiny dim squares
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.28, 'rgba(255,255,255,0.95)');
      grad.addColorStop(0.6, 'rgba(255,255,255,0.28)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    return { positions: pos, colors: col, starTex: tex };
  }, [count]);

  useEffect(() => () => starTex.dispose(), [starTex]);

  const matRef = useRef<THREE.PointsMaterial>(null);
  const whiteColor = useMemo(() => new THREE.Color('#ffffff'), []);

  useFrame(({ clock }, dt) => {
    if (!ref.current) return;
    ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.04) * 0.05;
    ref.current.rotation.y += dt * 0.012;
    if (matRef.current) {
      matRef.current.size = 0.24 + Math.sin(clock.elapsedTime * 1.8) * 0.04;
      matRef.current.color.lerp(accentColor.current, Math.min(1, dt * 1.2)).lerp(whiteColor, 0.72);
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={matRef}
        map={starTex}
        size={0.24}
        vertexColors
        transparent
        opacity={1}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function FloatingShapes({
  colors,
  reduced,
}: {
  colors: React.MutableRefObject<THREE.Color[]>;
  reduced: boolean;
}) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const matRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const groupRef = useRef<THREE.Group>(null);

  const geos = useMemo(
    () => ({
      box: new THREE.BoxGeometry(1, 1, 1),
      torus: new THREE.TorusGeometry(0.55, 0.18, 12, 28),
      octa: new THREE.OctahedronGeometry(0.72),
      ico: new THREE.IcosahedronGeometry(0.68, 0),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  useFrame(({ clock, pointer }, dt) => {
    const t = clock.elapsedTime;
    const speedMult = reduced ? 0.3 : 1;
    if (groupRef.current) {
      groupRef.current.position.x += (pointer.x * 0.7 - groupRef.current.position.x) * Math.min(1, dt * 2.5);
      groupRef.current.position.y += (pointer.y * 0.45 - groupRef.current.position.y) * Math.min(1, dt * 2.5);
    }
    FLOATING_SHAPES.forEach((s, i) => {
      const m = meshRefs.current[i];
      if (m) {
        m.rotation.x = s.rot[0] + t * s.speed[0] * speedMult;
        m.rotation.y = s.rot[1] + t * s.speed[1] * speedMult;
        m.rotation.z = s.rot[2] + t * s.speed[2] * speedMult;
        m.position.y = s.pos[1] + Math.sin(t * s.floatSpeed + s.phase) * s.floatAmp * speedMult;
      }
      const mat = matRefs.current[i];
      if (mat) {
        const target = colors.current[s.colorSlot];
        mat.color.lerp(target, Math.min(1, dt * 2.2));
        mat.emissive.lerp(target, Math.min(1, dt * 2.2));
      }
    });
  });

  return (
    <group ref={groupRef}>
      {FLOATING_SHAPES.map((s, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          geometry={geos[s.type]}
          position={s.pos}
          scale={s.scale}
        >
          <meshStandardMaterial
            ref={(el) => {
              matRefs.current[i] = el;
            }}
            color={
              [PALETTES[0].primary, PALETTES[0].secondary, PALETTES[0].accent, PALETTES[0].highlight][s.colorSlot]
            }
            emissive={
              [PALETTES[0].primary, PALETTES[0].secondary, PALETTES[0].accent, PALETTES[0].highlight][s.colorSlot]
            }
            metalness={0.35}
            roughness={0.22}
            emissiveIntensity={0.62}
            transparent
            opacity={0.86}
          />
        </mesh>
      ))}
    </group>
  );
}

function SynthwaveGrid({ colors, reduced }: { colors: React.MutableRefObject<THREE.Color[]>; reduced: boolean }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const sunMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const shader = useMemo(
    () => ({
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(PALETTES[0].primary) },
        uColorB: { value: new THREE.Color(PALETTES[0].accent) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying vec2 vUv;
        void main() {
          vec2 uv = vUv;
          float gx = abs(fract(uv.x * 32.0 - 0.5) - 0.5);
          float gy = abs(fract(uv.y * 26.0 - uTime * 1.4 - 0.5) - 0.5);
          float lineX = 1.0 - smoothstep(0.0, 0.065, gx);
          float lineY = 1.0 - smoothstep(0.0, 0.065, gy);
          float line = max(lineX, lineY);
          float glowX = (1.0 - smoothstep(0.0, 0.22, gx)) * 0.28;
          float glowY = (1.0 - smoothstep(0.0, 0.22, gy)) * 0.28;
          float glow = max(glowX, glowY);
          float distFade = smoothstep(0.0, 0.12, uv.y) * smoothstep(1.0, 0.08, uv.y);
          vec3 col = mix(uColorA, uColorB, smoothstep(0.0, 0.9, uv.y));
          float horizon = smoothstep(0.68, 1.0, uv.y) * 0.55;
          vec3 finalCol = col * (line * 1.45 + glow) + mix(uColorA, uColorB, 0.4) * horizon * 0.6;
          float alpha = clamp((line * 0.95 + glow * 0.85) * distFade + horizon * 0.35, 0.0, 0.95);
          gl_FragColor = vec4(finalCol, alpha);
        }
      `,
    }),
    []
  );

  useFrame((_, dt) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value += dt * (reduced ? 0.25 : 1.0);
    matRef.current.uniforms.uColorA.value.lerp(colors.current[0], Math.min(1, dt * 1.8));
    matRef.current.uniforms.uColorB.value.lerp(colors.current[2], Math.min(1, dt * 1.8));
    if (sunMatRef.current) sunMatRef.current.color.lerp(colors.current[0], Math.min(1, dt * 1.8));
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2.24, 0, 0]} position={[0, -2.35, -8.5]}>
        <planeGeometry args={[56, 36, 1, 1]} />
        <shaderMaterial
          ref={matRef}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          uniforms={shader.uniforms}
          vertexShader={shader.vertexShader}
          fragmentShader={shader.fragmentShader}
        />
      </mesh>
      {/* Glowing Horizon Sun Halo */}
      <mesh position={[0, 0.6, -15]}>
        <circleGeometry args={[3.4, 48]} />
        <meshBasicMaterial ref={sunMatRef} color={PALETTES[0].primary} transparent opacity={0.18} depthWrite={false} />
      </mesh>
    </group>
  );
}

function WarpTunnel({ colors, reduced }: { colors: React.MutableRefObject<THREE.Color[]>; reduced: boolean }) {
  const count = 18;
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const matRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const geo = useMemo(() => new THREE.TorusGeometry(6.2, 0.095, 10, 6), []);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime * (reduced ? 0.3 : 1);
    for (let i = 0; i < count; i++) {
      const mesh = refs.current[i];
      const mat = matRefs.current[i];
      const z = ((i / count) * 32 + t * 5.6) % 32;
      const worldZ = -26 + z;
      if (mesh) {
        mesh.position.z = worldZ;
        mesh.rotation.z = t * 0.3 + i * 0.18;
        const s = 0.72 + Math.sin(t + i) * 0.05;
        mesh.scale.setScalar(s);
      }
      if (mat) {
        mat.color.lerp(colors.current[i % 4], Math.min(1, dt * 2.5));
        mat.opacity = Math.min(0.92, Math.max(0.18, (z / 32) * 1.0));
      }
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {Array.from({ length: count }).map((_, i) => (
        <mesh
          key={i}
          geometry={geo}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          <meshBasicMaterial
            ref={(el) => {
              matRefs.current[i] = el;
            }}
            color={[PALETTES[0].primary, PALETTES[0].secondary, PALETTES[0].accent, PALETTES[0].highlight][i % 4]}
            transparent
            opacity={0.78}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function AuroraWaves({ colors, reduced }: { colors: React.MutableRefObject<THREE.Color[]>; reduced: boolean }) {
  const meshRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const matRef2 = useRef<THREE.MeshBasicMaterial>(null);
  const matRef3 = useRef<THREE.MeshBasicMaterial>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(42, 24, 44, 24), []);
  const geo2 = useMemo(() => new THREE.PlaneGeometry(42, 24, 44, 24), []);
  const geo3 = useMemo(() => new THREE.PlaneGeometry(42, 20, 36, 18), []);

  useEffect(() => {
    return () => {
      geo.dispose();
      geo2.dispose();
      geo3.dispose();
    };
  }, [geo, geo2, geo3]);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime * (reduced ? 0.3 : 1.0);
    const updateWave = (g: THREE.PlaneGeometry, offset: number, amp: number) => {
      const pos = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z =
          Math.sin(x * 0.32 + t * 1.15 + offset) * amp +
          Math.cos(y * 0.38 + t * 0.85 - offset) * (amp * 0.72);
        pos.setZ(i, z);
      }
      pos.needsUpdate = true;
    };
    updateWave(geo, 0, 1.15);
    updateWave(geo2, 2.2, 0.95);
    updateWave(geo3, 4.1, 0.85);
    if (matRef.current) matRef.current.color.lerp(colors.current[0], Math.min(1, dt * 1.8));
    if (matRef2.current) matRef2.current.color.lerp(colors.current[2], Math.min(1, dt * 1.8));
    if (matRef3.current) matRef3.current.color.lerp(colors.current[3], Math.min(1, dt * 1.8));
    if (meshRef.current) meshRef.current.rotation.z = Math.sin(t * 0.22) * 0.05;
  });

  return (
    <group ref={meshRef} position={[0, -1.6, -8]}>
      <mesh geometry={geo} rotation={[-Math.PI / 2.45, 0, 0]}>
        <meshBasicMaterial ref={matRef} color={PALETTES[0].primary} wireframe transparent opacity={0.68} depthWrite={false} />
      </mesh>
      <mesh geometry={geo2} rotation={[-Math.PI / 2.65, 0, 0]} position={[0, 2.2, -1.8]}>
        <meshBasicMaterial ref={matRef2} color={PALETTES[0].accent} wireframe transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh geometry={geo3} rotation={[-Math.PI / 2.9, 0, 0]} position={[0, 4.5, -4]}>
        <meshBasicMaterial ref={matRef3} color={PALETTES[0].highlight} wireframe transparent opacity={0.34} depthWrite={false} />
      </mesh>
    </group>
  );
}

function CrystalOrbit({ colors, reduced }: { colors: React.MutableRefObject<THREE.Color[]>; reduced: boolean }) {
  const gRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const matRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const crystalRefs = useRef<(THREE.Mesh | null)[]>([]);
  const crystalMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const torusGeo = useMemo(() => new THREE.TorusGeometry(4.4, 0.095, 14, 96), []);
  const diamondGeo = useMemo(() => new THREE.OctahedronGeometry(0.46, 0), []);
  const coreGeo = useMemo(() => new THREE.IcosahedronGeometry(1.15, 0), []);

  useEffect(() => {
    return () => {
      torusGeo.dispose();
      diamondGeo.dispose();
      coreGeo.dispose();
    };
  }, [torusGeo, diamondGeo, coreGeo]);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime * (reduced ? 0.3 : 1);
    if (gRef.current) {
      gRef.current.rotation.y = t * 0.16;
    }
    if (coreRef.current) {
      coreRef.current.rotation.x = t * 0.35;
      coreRef.current.rotation.y = -t * 0.45;
      const pulse = 1 + Math.sin(t * 2.2) * 0.1;
      coreRef.current.scale.setScalar(pulse);
    }
    for (let i = 0; i < 4; i++) {
      const m = ringRefs.current[i];
      if (m) {
        m.rotation.x = i * 0.72 + t * (0.24 + i * 0.08);
        m.rotation.y = i * 1.08 - t * (0.19 + i * 0.06);
        m.scale.setScalar(0.86 + i * 0.22 + Math.sin(t * 1.2 + i) * 0.05);
      }
      const mat = matRefs.current[i];
      if (mat) mat.color.lerp(colors.current[i % 4], Math.min(1, dt * 2.4));
    }
    for (let i = 0; i < 8; i++) {
      const cm = crystalRefs.current[i];
      if (cm) {
        const angle = (i / 8) * Math.PI * 2 + t * 0.5;
        const r = 4.6 + (i % 2) * 1.1;
        cm.position.set(Math.cos(angle) * r, Math.sin(angle * 1.5 + i) * 2.2, Math.sin(angle) * r * 0.7);
        cm.rotation.x = t + i;
        cm.rotation.y = t * 1.3;
      }
      const cmat = crystalMats.current[i];
      if (cmat) {
        const target = colors.current[i % 4];
        cmat.color.lerp(target, Math.min(1, dt * 2.2));
        cmat.emissive.lerp(target, Math.min(1, dt * 2.2));
      }
    }
  });

  const initColors = [PALETTES[0].primary, PALETTES[0].secondary, PALETTES[0].accent, PALETTES[0].highlight];

  return (
    <group ref={gRef} position={[0, 0, -5.6]}>
      {/* Central Pulsing Wireframe Crystal Core */}
      <mesh ref={coreRef} geometry={coreGeo}>
        <meshBasicMaterial color={PALETTES[0].accent} wireframe transparent opacity={0.55} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          geometry={torusGeo}
          ref={(el) => {
            ringRefs.current[i] = el;
          }}
        >
          <meshBasicMaterial
            ref={(el) => {
              matRefs.current[i] = el;
            }}
            color={initColors[i]}
            transparent
            opacity={0.82}
            depthWrite={false}
          />
        </mesh>
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh
          key={`c-${i}`}
          geometry={diamondGeo}
          ref={(el) => {
            crystalRefs.current[i] = el;
          }}
        >
          <meshStandardMaterial
            ref={(el) => {
              crystalMats.current[i] = el;
            }}
            color={initColors[i % 4]}
            emissive={initColors[i % 4]}
            emissiveIntensity={0.9}
            metalness={0.35}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

function PrismMatrix({ colors, reduced }: { colors: React.MutableRefObject<THREE.Color[]>; reduced: boolean }) {
  const instRef = useRef<THREE.InstancedMesh>(null);
  const cols = 14;
  const rows = 9;
  const total = cols * rows;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const boxGeo = useMemo(() => new THREE.BoxGeometry(0.68, 0.72, 0.68), []);

  useEffect(() => () => boxGeo.dispose(), [boxGeo]);

  useFrame(({ clock }) => {
    const inst = instRef.current;
    if (!inst) return;
    const t = clock.elapsedTime * (reduced ? 0.3 : 1);
    let idx = 0;
    for (let x = 0; x < cols; x++) {
      for (let z = 0; z < rows; z++) {
        const px = (x - (cols - 1) / 2) * 1.48;
        const pz = -4.5 - z * 1.48;
        const wave = Math.sin(x * 0.62 + t * 1.65) * Math.cos(z * 0.58 + t * 1.25);
        const h = 1.0 + (wave + 1) * 2.1;
        const py = -2.6 + (wave + 1) * 0.95;
        dummy.position.set(px, py, pz);
        dummy.scale.set(1, h, 1);
        dummy.rotation.y = t * 0.22 + (x + z) * 0.08;
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);

        // Multi-color wave blend across the active neon palette
        const slot = (x + z) % 4;
        const nextSlot = (slot + 1) % 4;
        tmpColor.copy(colors.current[slot]).lerp(colors.current[nextSlot], (wave + 1) * 0.5);
        inst.setColorAt(idx, tmpColor);
        idx++;
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={instRef} args={[boxGeo, undefined, total]} frustumCulled={false}>
      <meshStandardMaterial
        color="#ffffff"
        metalness={0.3}
        roughness={0.2}
        emissive="#2d1259"
        emissiveIntensity={0.45}
        transparent
        opacity={0.86}
      />
    </instancedMesh>
  );
}

function SceneCore({ mode, paletteIndex, reduced }: { mode: BgMode; paletteIndex: number; reduced: boolean }) {
  const colorsRef = useRef<THREE.Color[]>([
    new THREE.Color(PALETTES[0].primary),
    new THREE.Color(PALETTES[0].secondary),
    new THREE.Color(PALETTES[0].accent),
    new THREE.Color(PALETTES[0].highlight),
  ]);
  const accentRef = useRef<THREE.Color>(new THREE.Color(PALETTES[0].accent));
  const bgRef = useRef<THREE.Color>(new THREE.Color(PALETTES[0].bg));
  const lightARef = useRef<THREE.PointLight>(null);
  const lightBRef = useRef<THREE.PointLight>(null);

  const targetColors = useMemo(
    () =>
      PALETTES.map((p) => ({
        primary: new THREE.Color(p.primary),
        secondary: new THREE.Color(p.secondary),
        accent: new THREE.Color(p.accent),
        highlight: new THREE.Color(p.highlight),
        bg: new THREE.Color(p.bg),
      })),
    []
  );

  useFrame(({ size, camera }, dt) => {
    const p = targetColors[paletteIndex % targetColors.length];
    const step = Math.min(1, dt * 1.8);
    colorsRef.current[0].lerp(p.primary, step);
    colorsRef.current[1].lerp(p.secondary, step);
    colorsRef.current[2].lerp(p.accent, step);
    colorsRef.current[3].lerp(p.highlight, step);
    accentRef.current.copy(colorsRef.current[2]);
    bgRef.current.lerp(p.bg, step);
    if (lightARef.current) lightARef.current.color.copy(colorsRef.current[0]);
    if (lightBRef.current) lightBRef.current.color.copy(colorsRef.current[2]);

    // Adapt camera distance smoothly for narrow portrait phones vs wide desktops
    const aspect = size.width / Math.max(1, size.height);
    const targetZ = aspect < 0.75 ? 8.6 : aspect < 1.1 ? 7.2 : 6.2;
    camera.position.z += (targetZ - camera.position.z) * Math.min(1, dt * 3);
  });

  return (
    <>
      <ambientLight intensity={0.95} />
      <pointLight ref={lightARef} position={[-6, 4, 4]} intensity={48} distance={30} />
      <pointLight ref={lightBRef} position={[6, -1, 4]} intensity={48} distance={30} />
      <directionalLight position={[0, 6, 5]} intensity={1.0} color="#ffffff" />
      <Starfield count={reduced ? 300 : 780} accentColor={accentRef} />
      <FloatingShapes colors={colorsRef} reduced={reduced} />
      {mode === 'synthgrid' && <SynthwaveGrid colors={colorsRef} reduced={reduced} />}
      {mode === 'tunnel' && <WarpTunnel colors={colorsRef} reduced={reduced} />}
      {mode === 'aurora' && <AuroraWaves colors={colorsRef} reduced={reduced} />}
      {mode === 'orbit' && <CrystalOrbit colors={colorsRef} reduced={reduced} />}
      {mode === 'prism' && <PrismMatrix colors={colorsRef} reduced={reduced} />}
    </>
  );
}

class CanvasErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export default function BackgroundScene() {
  const bgMode = usePlayer((s) => s.bgMode);
  const paletteIndex = usePlayer((s) => s.paletteIndex);
  const autoCycleBg = usePlayer((s) => s.autoCycleBg);
  const shiftPalette = usePlayer((s) => s.shiftPalette);
  const reducedFx = usePlayer((s) => s.reducedFx);
  const [hidden, setHidden] = useState(false);

  // Sync CSS theme variables with the active shifting neon palette
  useEffect(() => {
    const p = PALETTES[paletteIndex % PALETTES.length];
    const root = document.documentElement;
    root.style.setProperty('--nmv-bg', p.bg);
    root.style.setProperty('--nmv-primary', p.primary);
    root.style.setProperty('--nmv-secondary', p.secondary);
    root.style.setProperty('--nmv-accent', p.accent);
    root.style.setProperty('--nmv-highlight', p.highlight);
  }, [paletteIndex]);

  // Smooth automatic color palette shifting
  useEffect(() => {
    if (!autoCycleBg || hidden) return;
    const id = setInterval(() => {
      shiftPalette();
    }, 10000);
    return () => clearInterval(id);
  }, [autoCycleBg, hidden, shiftPalette]);

  // Pause rendering updates when tab is backgrounded
  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const palette = PALETTES[paletteIndex % PALETTES.length];

  const cssFallback = (
    <div
      className="fixed inset-0 -z-20"
      style={{
        background: `radial-gradient(ellipse at 50% 0%, ${palette.secondary}33, transparent 60%), radial-gradient(ellipse at 50% 100%, ${palette.primary}33, transparent 58%), ${palette.bg}`,
      }}
    />
  );

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-[1500ms]"
      style={{ backgroundColor: palette.bg }}
      aria-hidden="true"
    >
      {/* Vibrant ambient shifting radial glow VISIBLE beneath the transparent 3D scene */}
      <div
        className="absolute inset-0 transition-all duration-[2000ms]"
        style={{
          background: `radial-gradient(circle at 18% 22%, ${palette.secondary}4A, transparent 52%), radial-gradient(circle at 82% 72%, ${palette.primary}44, transparent 54%), radial-gradient(circle at 50% 8%, ${palette.accent}30, transparent 50%)`,
        }}
      />
      {!hidden && (
        <CanvasErrorBoundary fallback={cssFallback}>
          <Canvas
            dpr={[1, reducedFx ? 1 : 1.5]}
            camera={{ position: [0, 0.2, 6.2], fov: 56 }}
            gl={{ antialias: !reducedFx, powerPreference: 'high-performance', alpha: true }}
            style={{ background: 'transparent' }}
          >
            <SceneCore mode={bgMode} paletteIndex={paletteIndex} reduced={reducedFx} />
          </Canvas>
        </CanvasErrorBoundary>
      )}
    </div>
  );
}
