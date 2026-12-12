import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface MoleculeFieldCanvasProps {
  reducedMotion: boolean;
  isMobile: boolean;
}

function FloatingMolecules({
  reducedMotion,
  isMobile,
  pointerRef,
}: {
  reducedMotion: boolean;
  isMobile: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const count = isMobile ? 16 : 34;

  const nodes = useMemo(() => {
    const items: Array<{
      position: [number, number, number];
      scale: number;
      speed: number;
      phase: number;
      color: string;
    }> = [];
    const colors = ['#0F766E', '#0284C7', '#14B8A6', '#38BDF8', '#94A3B8'];
    for (let i = 0; i < count; i++) {
      const x = (((i * 73) % 100) / 100 - 0.5) * 14;
      const y = (((i * 41) % 100) / 100 - 0.5) * 9;
      const z = (((i * 29) % 100) / 100 - 0.5) * 5 - 1.5;
      items.push({
        position: [x, y, z],
        scale: 0.08 + ((i * 17) % 10) * 0.016,
        speed: 0.3 + (i % 4) * 0.12,
        phase: i * 0.9,
        color: colors[i % colors.length],
      });
    }
    return items;
  }, [count]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!groupRef.current) return;

    groupRef.current.rotation.y = THREE.MathUtils.damp(
      groupRef.current.rotation.y,
      pointerRef.current.x * 0.12,
      4,
      dt
    );
    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      -pointerRef.current.y * 0.08,
      4,
      dt
    );

    if (!reducedMotion) {
      const t = state.clock.elapsedTime;
      groupRef.current.children.forEach((child, idx) => {
        const node = nodes[idx];
        if (node) {
          child.position.y = node.position[1] + Math.sin(t * node.speed + node.phase) * 0.25;
          child.position.x = node.position[0] + Math.cos(t * node.speed * 0.7 + node.phase) * 0.14;
        }
      });
    }
  });

  return (
    <group ref={groupRef}>
      {nodes.map((node, idx) => (
        <mesh key={idx} position={node.position} scale={node.scale}>
          <sphereGeometry args={[1, isMobile ? 8 : 14, isMobile ? 8 : 14]} />
          <meshStandardMaterial color={node.color} roughness={0.3} metalness={0.2} transparent opacity={0.55} />
        </mesh>
      ))}
    </group>
  );
}

export default function MoleculeFieldCanvas({ reducedMotion, isMobile }: MoleculeFieldCanvasProps) {
  const [contextLost, setContextLost] = useState(false);
  const pointerRef = useRef({ x: 0, y: 0 });

  if (contextLost) {
    return null;
  }

  return (
    <div
      className="pointer-events-auto absolute inset-0 overflow-hidden"
      onPointerMove={(e) => {
        if (reducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      }}
    >
      <Canvas
        dpr={isMobile ? 1 : [1, 1.5]}
        camera={{ position: [0, 0, 7.5], fov: 45 }}
        gl={{ antialias: !isMobile, alpha: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[5, 6, 4]} intensity={1.1} color="#FFFFFF" />
        <directionalLight position={[-4, -3, 2]} intensity={0.5} color="#BAE6FD" />
        <FloatingMolecules reducedMotion={reducedMotion} isMobile={isMobile} pointerRef={pointerRef} />
      </Canvas>
    </div>
  );
}
