import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

interface DnaHelixCanvasProps {
  reducedMotion: boolean;
  isMobile: boolean;
}

interface FloatingMolecule {
  position: [number, number, number];
  scale: number;
  speed: number;
  phase: number;
  color: string;
}

const HELIX_STEPS = 22;
const HELIX_HEIGHT = 7.4;
const HELIX_RADIUS = 1.25;
const HELIX_TURNS = 1.85;

function DnaDoubleHelix({
  reducedMotion,
  isMobile,
  pointerRef,
}: {
  reducedMotion: boolean;
  isMobile: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Group>(null);

  const { strandAGeo, strandBGeo, rungs, molecules } = useMemo(() => {
    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];
    const rungData: Array<{
      mid: THREE.Vector3;
      quat: THREE.Quaternion;
      length: number;
      posA: THREE.Vector3;
      posB: THREE.Vector3;
      accent: boolean;
    }> = [];

    const upAxis = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i <= HELIX_STEPS; i++) {
      const t = i / HELIX_STEPS;
      const angle = t * Math.PI * 2 * HELIX_TURNS;
      const y = (t - 0.5) * HELIX_HEIGHT;

      const ax = Math.cos(angle) * HELIX_RADIUS;
      const az = Math.sin(angle) * HELIX_RADIUS;
      const bx = Math.cos(angle + Math.PI) * HELIX_RADIUS;
      const bz = Math.sin(angle + Math.PI) * HELIX_RADIUS;

      const pA = new THREE.Vector3(ax, y, az);
      const pB = new THREE.Vector3(bx, y, bz);
      ptsA.push(pA);
      ptsB.push(pB);

      if (i > 0 && i < HELIX_STEPS) {
        const dir = new THREE.Vector3().subVectors(pB, pA);
        const length = dir.length();
        const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
        const quat = new THREE.Quaternion().setFromUnitVectors(upAxis, dir.clone().normalize());
        rungData.push({
          mid,
          quat,
          length,
          posA: pA,
          posB: pB,
          accent: i % 3 === 0,
        });
      }
    }

    const curveA = new THREE.CatmullRomCurve3(ptsA);
    const curveB = new THREE.CatmullRomCurve3(ptsB);
    const tubularSegs = isMobile ? 48 : 84;
    const radialSegs = isMobile ? 8 : 14;

    const geoA = new THREE.TubeGeometry(curveA, tubularSegs, 0.085, radialSegs, false);
    const geoB = new THREE.TubeGeometry(curveB, tubularSegs, 0.085, radialSegs, false);

    const moleculeCount = isMobile ? 10 : 22;
    const mols: FloatingMolecule[] = [];
    const palette = ['#0F766E', '#0284C7', '#14B8A6', '#38BDF8', '#0EA5E9'];
    for (let i = 0; i < moleculeCount; i++) {
      const angle = (i / moleculeCount) * Math.PI * 2;
      const radius = 2.1 + ((i * 37) % 15) * 0.14;
      const y = (((i * 53) % 20) / 20 - 0.5) * 6.5;
      mols.push({
        position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius * 0.85],
        scale: 0.07 + ((i * 19) % 10) * 0.012,
        speed: 0.45 + (i % 5) * 0.14,
        phase: i * 0.75,
        color: palette[i % palette.length],
      });
    }

    return { strandAGeo: geoA, strandBGeo: geoB, rungs: rungData, molecules: mols };
  }, [isMobile]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      if (!reducedMotion) {
        groupRef.current.rotation.y += dt * 0.34;
      }
      const targetRotX = pointerRef.current.y * 0.24 - 0.12;
      const targetRotZ = -pointerRef.current.x * 0.18 + 0.26;
      const targetPosX = pointerRef.current.x * 0.35;
      const targetPosY = -pointerRef.current.y * 0.22;

      groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, targetRotX, 5, dt);
      groupRef.current.rotation.z = THREE.MathUtils.damp(groupRef.current.rotation.z, targetRotZ, 5, dt);
      groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, targetPosX, 5, dt);
      groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, targetPosY, 5, dt);
    }

    if (particlesRef.current && !reducedMotion) {
      const t = state.clock.elapsedTime;
      particlesRef.current.rotation.y = -t * 0.08 + pointerRef.current.x * 0.22;
      particlesRef.current.rotation.x = pointerRef.current.y * 0.14;
      particlesRef.current.children.forEach((child, idx) => {
        const mol = molecules[idx];
        if (mol) {
          child.position.y = mol.position[1] + Math.sin(t * mol.speed + mol.phase) * 0.24;
        }
      });
    }
  });

  return (
    <>
      <group ref={groupRef} rotation={[0, 0, 0.26]}>
        <mesh geometry={strandAGeo}>
          <meshPhysicalMaterial
            color="#0F766E"
            roughness={0.22}
            metalness={0.18}
            clearcoat={0.85}
            clearcoatRoughness={0.15}
          />
        </mesh>

        <mesh geometry={strandBGeo}>
          <meshPhysicalMaterial
            color="#0284C7"
            roughness={0.22}
            metalness={0.18}
            clearcoat={0.85}
            clearcoatRoughness={0.15}
          />
        </mesh>

        {rungs.map((rung, idx) => (
          <group key={idx}>
            <mesh position={rung.mid} quaternion={rung.quat}>
              <cylinderGeometry args={[0.032, 0.032, rung.length * 0.92, isMobile ? 6 : 10]} />
              <meshStandardMaterial
                color={rung.accent ? '#38BDF8' : '#CBD5E1'}
                roughness={0.35}
                metalness={0.45}
              />
            </mesh>
            <mesh position={rung.posA}>
              <sphereGeometry args={[0.135, isMobile ? 10 : 16, isMobile ? 10 : 16]} />
              <meshStandardMaterial color="#0D9488" roughness={0.25} metalness={0.2} />
            </mesh>
            <mesh position={rung.posB}>
              <sphereGeometry args={[0.135, isMobile ? 10 : 16, isMobile ? 10 : 16]} />
              <meshStandardMaterial color="#0EA5E9" roughness={0.25} metalness={0.2} />
            </mesh>
            <mesh position={rung.mid}>
              <sphereGeometry args={[0.072, isMobile ? 8 : 12, isMobile ? 8 : 12]} />
              <meshStandardMaterial
                color={rung.accent ? '#0284C7' : '#14B8A6'}
                roughness={0.2}
                metalness={0.6}
              />
            </mesh>
          </group>
        ))}
      </group>

      <group ref={particlesRef}>
        {molecules.map((mol, idx) => (
          <mesh key={idx} position={mol.position} scale={mol.scale}>
            <sphereGeometry args={[1, isMobile ? 8 : 14, isMobile ? 8 : 14]} />
            <meshPhysicalMaterial
              color={mol.color}
              roughness={0.18}
              metalness={0.15}
              clearcoat={0.7}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

function SceneRig({
  reducedMotion,
  isMobile,
  pointerRef,
}: {
  reducedMotion: boolean;
  isMobile: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const { gl } = useThree();
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.05;

  return (
    <>
      <hemisphereLight args={['#E0F2FE', '#F1F5F9', 0.95]} />
      <directionalLight position={[6, 8, 6]} intensity={1.55} color="#FFFBEB" />
      <directionalLight position={[-6, -4, -4]} intensity={0.75} color="#BAE6FD" />
      <pointLight position={[0, 3, 5]} intensity={0.65} color="#14B8A6" />

      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2} position={[5, 5, 5]} scale={[6, 6, 1]} color="#FFFFFF" />
        <Lightformer form="rect" intensity={1.2} position={[-5, 2, -4]} scale={[6, 4, 1]} color="#38BDF8" />
        <Lightformer form="ring" intensity={1} position={[0, -5, 2]} scale={[5, 5, 1]} color="#14B8A6" />
      </Environment>

      <DnaDoubleHelix reducedMotion={reducedMotion} isMobile={isMobile} pointerRef={pointerRef} />
    </>
  );
}

export default function DnaHelixCanvas({ reducedMotion, isMobile }: DnaHelixCanvasProps) {
  const [contextLost, setContextLost] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });

  if (contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-br from-teal-50 via-white to-sky-50 p-8 text-center">
        <div className="max-w-xs space-y-2">
          <p className="text-sm font-semibold text-slate-900">Molecular Precision Model</p>
          <p className="text-xs text-slate-600">
            Interactive biomarker matching across 8 clinical specialties.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full select-none"
      onPointerMove={(e) => {
        if (reducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
        pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
      }}
      onPointerLeave={() => {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
      }}
    >
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 8.2], fov: 42 }}
        gl={{ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            setContextLost(true);
          });
          canvas.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        <SceneRig reducedMotion={reducedMotion} isMobile={isMobile} pointerRef={pointerRef} />
      </Canvas>
    </div>
  );
}
