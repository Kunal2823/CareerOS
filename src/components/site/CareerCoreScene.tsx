"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const AMBER = "#e8a33d";
const INK = "#e8eaed";
const MUTED = "#98a0ad";
const POS = "#5bbf8a";
const NEG = "#ef7b73";

type NodeDef = { r: number; speed: number; phase: number; tilt: number; color: string; size: number };

// Project nodes (amber), skill nodes (green), role node (ink). Gap nodes (red) sit on the outer ring.
const NODES: NodeDef[] = [
  { r: 1.7, speed: 0.5, phase: 0, tilt: 0.35, color: AMBER, size: 0.1 },
  { r: 1.7, speed: 0.5, phase: 2.1, tilt: 0.35, color: AMBER, size: 0.1 },
  { r: 1.7, speed: 0.5, phase: 4.2, tilt: 0.35, color: AMBER, size: 0.1 },
  { r: 2.35, speed: -0.32, phase: 0.6, tilt: -0.5, color: POS, size: 0.12 },
  { r: 2.35, speed: -0.32, phase: 1.9, tilt: -0.5, color: POS, size: 0.12 },
  { r: 2.35, speed: -0.32, phase: 3.3, tilt: -0.5, color: POS, size: 0.12 },
  { r: 2.35, speed: -0.32, phase: 4.6, tilt: -0.5, color: POS, size: 0.12 },
  { r: 3.0, speed: 0.2, phase: 1.2, tilt: 0.9, color: NEG, size: 0.14 },
  { r: 3.0, speed: 0.2, phase: 4.4, tilt: 0.9, color: INK, size: 0.18 },
];

function Ring({ r, tilt, color }: { r: number; tilt: number; color: string }) {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [r]);
  return (
    <group rotation={[tilt, 0, 0]}>
      <line>
        <primitive object={geo} attach="geometry" />
        <lineBasicMaterial color={color} transparent opacity={0.35} />
      </line>
    </group>
  );
}

function Orbiter({ n, animate }: { n: NodeDef; animate: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const a = n.phase + (animate ? clock.elapsedTime * n.speed : 0);
    m.position.set(Math.cos(a) * n.r, 0, Math.sin(a) * n.r);
  });
  return (
    <group rotation={[n.tilt, 0, 0]}>
      <mesh ref={mesh}>
        <octahedronGeometry args={[n.size, 0]} />
        <meshBasicMaterial color={n.color} />
      </mesh>
    </group>
  );
}

function Core({ animate }: { animate: boolean }) {
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Mesh>(null);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.05, 1)), []);
  useFrame(({ clock }) => {
    const t = animate ? clock.elapsedTime : 0;
    if (outer.current) {
      outer.current.rotation.y = t * 0.25;
      outer.current.rotation.x = t * 0.12;
    }
    if (inner.current) {
      const s = 1 + (animate ? Math.sin(t * 1.4) * 0.05 : 0);
      inner.current.scale.setScalar(s);
    }
  });
  return (
    <group>
      <mesh ref={inner}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshBasicMaterial color={AMBER} />
      </mesh>
      <group ref={outer}>
        <lineSegments geometry={edges}>
          <lineBasicMaterial color={AMBER} />
        </lineSegments>
      </group>
    </group>
  );
}

function Rig({ animate }: { animate: boolean }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (g.current) g.current.rotation.y = animate ? clock.elapsedTime * 0.08 : 0.4;
  });
  return (
    <group ref={g} rotation={[0.25, 0, 0]}>
      <Core animate={animate} />
      <Ring r={1.7} tilt={0.35} color={AMBER} />
      <Ring r={2.35} tilt={-0.5} color={POS} />
      <Ring r={3.0} tilt={0.9} color={MUTED} />
      {NODES.map((n, i) => (
        <Orbiter key={i} n={n} animate={animate} />
      ))}
    </group>
  );
}

export default function CareerCoreScene({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 1.4, 9.2], fov: 42 }}
      dpr={[1, 1.75]}
      frameloop={reducedMotion ? "demand" : "always"}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      aria-hidden
    >
      <Rig animate={!reducedMotion} />
    </Canvas>
  );
}
