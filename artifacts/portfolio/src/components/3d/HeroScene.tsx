import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html, Icosahedron } from '@react-three/drei';
import * as THREE from 'three';

const TECH_STACK = ['React', 'Next.js', 'Node', 'TypeScript', 'WebGL', 'GSAP'];

export default function HeroScene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={1} floatIntensity={2}>
        <Icosahedron args={[1.5, 1]} position={[0, 0, 0]}>
          <meshPhysicalMaterial
            color="#1e293b"
            emissive="#0f172a"
            wireframe
            transparent
            opacity={0.3}
          />
        </Icosahedron>
        
        {TECH_STACK.map((tech, index) => {
          const phi = Math.acos(-1 + (2 * index) / TECH_STACK.length);
          const theta = Math.sqrt(TECH_STACK.length * Math.PI) * phi;
          
          const x = 2.5 * Math.cos(theta) * Math.sin(phi);
          const y = 2.5 * Math.sin(theta) * Math.sin(phi);
          const z = 2.5 * Math.cos(phi);

          return (
            <Html
              key={tech}
              position={[x, y, z]}
              center
              className="pointer-events-none"
              distanceFactor={10}
            >
              <div className="px-3 py-1 bg-background/80 backdrop-blur-md border border-primary/20 rounded-full text-xs font-mono text-primary shadow-[0_0_15px_rgba(0,168,255,0.2)]">
                {tech}
              </div>
            </Html>
          );
        })}
      </Float>
    </group>
  );
}
