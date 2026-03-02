import { useRef, useState, useEffect } from 'react';
import * as THREE from 'three';

interface PlacedObjectData {
  id: string;
  type: string;
  name: string;
  color: string;
  imageUrl?: string;
  scale: [number, number, number];
  position: [number, number, number];
  rotation: [number, number, number];
  shape?: string;
  sides?: number;
  isFlipped: boolean;
  isLocked: boolean;
  diceValue?: number;
}

interface TabletopObjectProps {
  obj: PlacedObjectData;
  isSelected: boolean;
  isHovered: boolean;
  onPointerDown: (e: any, id: string) => void;
  onPointerEnter: (id: string) => void;
  onPointerLeave: () => void;
}

export function TabletopObject({
  obj,
  isHovered,
  onPointerDown,
  onPointerEnter,
  onPointerLeave
}: TabletopObjectProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const outlineRef = useRef<THREE.Mesh>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  // Загрузка текстуры
  useEffect(() => {
    if (obj.imageUrl) {
      const loader = new THREE.TextureLoader();
      loader.load(obj.imageUrl, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
      }, undefined, () => setTexture(null));
    } else {
      setTexture(null);
    }
  }, [obj.imageUrl]);

  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    onPointerDown(e, obj.id);
  };

  const handlePointerEnter = (e: any) => {
    e.stopPropagation();
    onPointerEnter(obj.id);
  };

  const rotation: [number, number, number] = [
    obj.rotation[0] + (obj.isFlipped ? Math.PI : 0),
    obj.rotation[1],
    obj.rotation[2]
  ];

  // Размер обводки (чуть больше объекта)
  const outlineScale: [number, number, number] = [
    obj.scale[0] * 1.08,
    obj.scale[1] * 1.08,
    obj.scale[2] * 1.08
  ];

  const renderGeometry = (forOutline = false) => {
    const scale = forOutline ? outlineScale : obj.scale;
    
    switch (obj.type) {
      case 'dice': {
        const size = forOutline ? scale[0] / 2 : obj.scale[0] / 2;
        switch (obj.sides) {
          case 4: return <tetrahedronGeometry args={[size]} />;
          case 8: return <octahedronGeometry args={[size]} />;
          case 12: return <dodecahedronGeometry args={[size]} />;
          case 20: return <icosahedronGeometry args={[size]} />;
          default: return <boxGeometry args={scale} />;
        }
      }
      case 'piece':
      case 'token':
        if (obj.shape === 'circle') {
          return <cylinderGeometry args={[scale[0] / 2, scale[0] / 2, scale[1], 16]} />;
        } else if (obj.shape === 'hexagon') {
          return <cylinderGeometry args={[scale[0] / 2, scale[0] / 2, scale[1], 6]} />;
        }
        return <boxGeometry args={scale} />;
      default:
        return <boxGeometry args={scale} />;
    }
  };

  // Цвет обводки
  const outlineColor = obj.isLocked ? '#ff6600' : '#44ff44';

  return (
    <group position={obj.position} rotation={rotation}>
      {/* Обводка при наведении */}
      {isHovered && (
        <mesh ref={outlineRef} renderOrder={-1}>
          {renderGeometry(true)}
          <meshBasicMaterial 
            color={outlineColor}
            side={THREE.BackSide}
            transparent
            opacity={0.8}
          />
        </mesh>
      )}
      
      {/* Основной объект */}
      <mesh
        ref={meshRef}
        onPointerDown={handlePointerDown}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={onPointerLeave}
      >
        {renderGeometry()}
        <meshLambertMaterial 
          color={texture ? '#ffffff' : obj.color} 
          map={texture}
        />
      </mesh>

      {/* Индикатор заблокированного объекта */}
      {obj.isLocked && (
        <mesh position={[0, obj.scale[1] / 2 + 0.05, 0]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshBasicMaterial color="#ff6600" />
        </mesh>
      )}

      {/* Значение кубика */}
      {obj.type === 'dice' && obj.diceValue && (
        <mesh position={[0, obj.scale[1] / 2 + 0.08, 0]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      )}
    </group>
  );
}
