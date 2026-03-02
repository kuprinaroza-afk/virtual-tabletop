import { rooms } from '../data/rooms';
import { RoomPortal } from './RoomPortal';

export function Lobby() {
  // Позиции дверей по периметру стен
  const doorPositions: { pos: [number, number, number]; rot: number }[] = [
    // Северная стена (3 двери)
    { pos: [-15, 0, -29], rot: 0 },
    { pos: [0, 0, -29], rot: 0 },
    { pos: [15, 0, -29], rot: 0 },
    // Восточная стена (2 двери)
    { pos: [29, 0, -10], rot: -Math.PI / 2 },
    { pos: [29, 0, 10], rot: -Math.PI / 2 },
    // Южная стена (3 двери)
    { pos: [15, 0, 29], rot: Math.PI },
    { pos: [0, 0, 29], rot: Math.PI },
    { pos: [-15, 0, 29], rot: Math.PI },
    // Западная стена (2 двери)
    { pos: [-29, 0, 10], rot: Math.PI / 2 },
    { pos: [-29, 0, -10], rot: Math.PI / 2 },
  ];

  return (
    <group>
      {/* Пол */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshLambertMaterial color="#6b4423" />
      </mesh>

      {/* Центральный ковёр */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[8, 16]} />
        <meshLambertMaterial color="#8b0000" />
      </mesh>

      {/* Стены */}
      <mesh position={[0, 5, -30]}>
        <boxGeometry args={[60, 10, 1]} />
        <meshLambertMaterial color="#d4c4a8" />
      </mesh>
      <mesh position={[0, 5, 30]}>
        <boxGeometry args={[60, 10, 1]} />
        <meshLambertMaterial color="#d4c4a8" />
      </mesh>
      <mesh position={[-30, 5, 0]}>
        <boxGeometry args={[1, 10, 60]} />
        <meshLambertMaterial color="#d4c4a8" />
      </mesh>
      <mesh position={[30, 5, 0]}>
        <boxGeometry args={[1, 10, 60]} />
        <meshLambertMaterial color="#d4c4a8" />
      </mesh>

      {/* Потолок */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 10, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshLambertMaterial color="#f5f5dc" />
      </mesh>

      {/* Освещение - только основное */}
      <ambientLight intensity={0.8} color="#fff8f0" />
      <pointLight position={[0, 8, 0]} intensity={1.5} color="#fff5e0" distance={40} />

      {/* Люстра (простая) */}
      <mesh position={[0, 8.5, 0]}>
        <sphereGeometry args={[0.5, 8, 8]} />
        <meshBasicMaterial color="#ffcc66" />
      </mesh>

      {/* 4 колонны по углам */}
      {[[-25, 0, -25], [25, 0, -25], [-25, 0, 25], [25, 0, 25]].map(([x, _, z], i) => (
        <mesh key={i} position={[x, 5, z]}>
          <cylinderGeometry args={[0.7, 0.8, 10, 8]} />
          <meshLambertMaterial color="#d4c4a8" />
        </mesh>
      ))}

      {/* Порталы-двери в комнаты */}
      {rooms.map((room, index) => (
        <RoomPortal 
          key={room.id} 
          room={room} 
          position={doorPositions[index].pos}
          rotation={doorPositions[index].rot}
        />
      ))}

      {/* Центральный фонтан (упрощённый) */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[2, 2.5, 1, 12]} />
        <meshLambertMaterial color="#808080" />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.5, 8, 8]} />
        <meshLambertMaterial color="#ffd700" />
      </mesh>
    </group>
  );
}
