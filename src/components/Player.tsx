import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PlayerProps {
  position: [number, number, number];
  rotation: number;
  keys: { [key: string]: boolean };
  onMove: (position: [number, number, number], rotation: number) => void;
  boundaries: { minX: number; maxX: number; minZ: number; maxZ: number };
  cameraAngle: number;
}

export function Player({ position, rotation, keys, onMove, boundaries, cameraAngle }: PlayerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const speed = 0.18;
  
  useFrame(() => {
    let newX = position[0];
    let newZ = position[2];
    let newRotation = rotation;
    
    const moveAngle = cameraAngle;
    
    // Forward/Backward
    if (keys['KeyW'] || keys['ArrowUp']) {
      newX -= Math.sin(moveAngle) * speed;
      newZ -= Math.cos(moveAngle) * speed;
      newRotation = moveAngle + Math.PI;
    }
    if (keys['KeyS'] || keys['ArrowDown']) {
      newX += Math.sin(moveAngle) * speed;
      newZ += Math.cos(moveAngle) * speed;
      newRotation = moveAngle;
    }
    
    // Strafe Left/Right
    if (keys['KeyA'] || keys['ArrowLeft']) {
      newX -= Math.cos(moveAngle) * speed;
      newZ += Math.sin(moveAngle) * speed;
      newRotation = moveAngle + Math.PI / 2;
    }
    if (keys['KeyD'] || keys['ArrowRight']) {
      newX += Math.cos(moveAngle) * speed;
      newZ -= Math.sin(moveAngle) * speed;
      newRotation = moveAngle - Math.PI / 2;
    }
    
    // Apply boundaries
    newX = Math.max(boundaries.minX, Math.min(boundaries.maxX, newX));
    newZ = Math.max(boundaries.minZ, Math.min(boundaries.maxZ, newZ));
    
    if (newX !== position[0] || newZ !== position[2] || newRotation !== rotation) {
      onMove([newX, position[1], newZ], newRotation);
    }
    
    if (groupRef.current) {
      groupRef.current.position.set(position[0], position[1], position[2]);
      
      // Плавный поворот
      const targetRotation = rotation;
      const currentRotation = groupRef.current.rotation.y;
      let diff = targetRotation - currentRotation;
      
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      
      groupRef.current.rotation.y += diff * 0.15;
    }
  });
  
  return (
    <group ref={groupRef}>
      {/* Тень */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.5, 12]} />
        <meshBasicMaterial color="#000" transparent opacity={0.3} />
      </mesh>
      
      {/* Тело - вытянутый эллипсоид */}
      <mesh position={[0, 0.9, 0]}>
        <sphereGeometry args={[0.4, 12, 12]} />
        <meshLambertMaterial color="#8b5cf6" />
      </mesh>
      
      <mesh position={[0, 1.4, 0]}>
        <sphereGeometry args={[0.35, 12, 12]} />
        <meshLambertMaterial color="#8b5cf6" />
      </mesh>
      
      {/* Голова */}
      <mesh position={[0, 1.9, 0]}>
        <sphereGeometry args={[0.3, 12, 12]} />
        <meshLambertMaterial color="#c4b5fd" />
      </mesh>
      
      {/* Глаза */}
      <mesh position={[-0.1, 1.95, 0.25]}>
        <sphereGeometry args={[0.05, 6, 6]} />
        <meshBasicMaterial color="#1e1e1e" />
      </mesh>
      <mesh position={[0.1, 1.95, 0.25]}>
        <sphereGeometry args={[0.05, 6, 6]} />
        <meshBasicMaterial color="#1e1e1e" />
      </mesh>
      
      {/* Направление */}
      <mesh position={[0, 2.25, 0]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.08, 0.15, 6]} />
        <meshBasicMaterial color="#a855f7" />
      </mesh>
    </group>
  );
}
