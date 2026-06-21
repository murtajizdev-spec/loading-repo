import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox, Float } from '@react-three/drei';
import * as THREE from 'three';

export default function ContactCard() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { mouse } = useThree();

  useFrame((state) => {
    if (!meshRef.current) return;
    
    // Smoothly tilt card based on mouse position
    const targetX = (mouse.y * Math.PI) / 8;
    const targetY = (mouse.x * Math.PI) / 8;
    
    meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetX, 0.1);
    meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetY, 0.1);
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <group>
        <RoundedBox ref={meshRef} args={[4, 2.5, 0.2]} radius={0.1} smoothness={4}>
          <meshPhysicalMaterial
            color="#0f172a"
            emissive="#00a8ff"
            emissiveIntensity={0.2}
            metalness={0.9}
            roughness={0.1}
            clearcoat={1}
            clearcoatRoughness={0.1}
            wireframe={true}
            transparent
            opacity={0.8}
          />
        </RoundedBox>
        
        {/* Glow effect behind the card */}
        <mesh position={[0, 0, -0.5]}>
          <planeGeometry args={[5, 3.5]} />
          <meshBasicMaterial color="#00a8ff" transparent opacity={0.1} blur />
        </mesh>
      </group>
    </Float>
  );
}
