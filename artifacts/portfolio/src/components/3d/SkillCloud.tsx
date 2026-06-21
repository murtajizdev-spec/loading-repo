import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

const SKILLS = [
  'React', 'TypeScript', 'Next.js', 'Node.js', 'PostgreSQL', 
  'Three.js', 'WebGL', 'Docker', 'AWS', 'Python', 
  'GraphQL', 'TailwindCSS', 'Figma', 'GSAP', 'Redis'
];

export default function SkillCloud() {
  const groupRef = useRef<THREE.Group>(null);

  const words = useMemo(() => {
    const temp: any[] = [];
    const spherical = new THREE.Spherical();
    const phiSpan = Math.PI / (SKILLS.length + 1);
    const thetaSpan = (Math.PI * 2) / SKILLS.length;

    for (let i = 1; i < SKILLS.length + 1; i++) {
      for (let j = 0; j < SKILLS.length; j++) {
        if (temp.length >= SKILLS.length) break;
        
        // Use golden ratio for even spherical distribution
        const phi = Math.acos(-1 + (2 * temp.length) / SKILLS.length);
        const theta = Math.sqrt(SKILLS.length * Math.PI) * phi;
        
        spherical.set(3.5, phi, theta);
        const position = new THREE.Vector3().setFromSpherical(spherical);
        temp.push({ position, word: SKILLS[temp.length] });
      }
    }
    return temp;
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.1;
      groupRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.05) * 0.2;
    }
  });

  return (
    <>
      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
      <group ref={groupRef}>
        {words.map(({ position, word }, i) => (
          <Text
            key={i}
            position={position}
            fontSize={0.4}
            color="#e2e8f0"
            font="https://fonts.gstatic.com/s/spacemono/v12/i7dPIFZifjKcF5UAWdDRYEF8RQ.woff"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.02}
            outlineColor="#0f172a"
          >
            {word}
          </Text>
        ))}
      </group>
    </>
  );
}
