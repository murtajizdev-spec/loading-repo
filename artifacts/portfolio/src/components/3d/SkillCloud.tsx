import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SkillCloudProps {
  skills?: string[];
}

const DEFAULT_SKILLS = [
  'React', 'TypeScript', 'Next.js', 'Node.js', 'PostgreSQL',
  'Three.js', 'WebGL', 'Docker', 'AWS', 'Python',
  'GraphQL', 'TailwindCSS', 'Figma', 'GSAP', 'Redis'
];

export default function SkillCloud({ skills = DEFAULT_SKILLS }: SkillCloudProps) {
  const groupRef = useRef<THREE.Group>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const words = useMemo(() => {
    const temp: { position: THREE.Vector3; word: string }[] = [];
    const spherical = new THREE.Spherical();
    const list = skills.slice(0, 30);

    for (let i = 0; i < list.length; i++) {
      const phi = Math.acos(-1 + (2 * i) / list.length);
      const theta = Math.sqrt(list.length * Math.PI) * phi;
      spherical.set(3.5, phi, theta);
      const position = new THREE.Vector3().setFromSpherical(spherical);
      temp.push({ position, word: list[i] });
    }
    return temp;
  }, [skills]);

  const meshes = useMemo(() => {
    return words.map(({ position, word }) => {
      // Create canvas texture for each word
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, 256, 64);
      ctx.fillStyle = 'rgba(255,255,255,0)';
      ctx.fillRect(0, 0, 256, 64);
      ctx.font = 'bold 28px monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(word, 128, 32);

      const texture = new THREE.CanvasTexture(canvas);
      const mat = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: THREE.DoubleSide });
      const geo = new THREE.PlaneGeometry(1.4, 0.35);
      return { position, mat, geo };
    });
  }, [words]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.12;
      groupRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.05) * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      {meshes.map(({ position, mat, geo }, i) => (
        <mesh key={i} position={position} geometry={geo} material={mat} />
      ))}
    </group>
  );
}
