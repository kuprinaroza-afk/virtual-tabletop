import { Room } from '../types';

export interface RoomPortalProps {
  room: Room;
  position: [number, number, number];
  rotation: number;
}

export function RoomPortal({ room, position, rotation }: RoomPortalProps) {
  const isFull = room.currentPlayers >= room.maxPlayers;
  const fillPercent = room.currentPlayers / room.maxPlayers;
  const statusColor = isFull ? '#ff4444' : fillPercent > 0.7 ? '#ffaa00' : '#00ff88';
  
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Дверной проём - рамка */}
      <group position={[0, 0, 0.3]}>
        {/* Левая колонна */}
        <mesh position={[-1.8, 2.5, 0]}>
          <boxGeometry args={[0.5, 5, 0.5]} />
          <meshLambertMaterial color="#8b4513" />
        </mesh>
        {/* Правая колонна */}
        <mesh position={[1.8, 2.5, 0]}>
          <boxGeometry args={[0.5, 5, 0.5]} />
          <meshLambertMaterial color="#8b4513" />
        </mesh>
        {/* Верхняя перекладина */}
        <mesh position={[0, 5.2, 0]}>
          <boxGeometry args={[4.2, 0.6, 0.5]} />
          <meshLambertMaterial color="#8b4513" />
        </mesh>
        
        {/* Табличка с номером */}
        <mesh position={[0, 5.6, 0.3]}>
          <boxGeometry args={[2, 0.6, 0.1]} />
          <meshLambertMaterial color={room.color} />
        </mesh>
      </group>
      
      {/* Портал - светящаяся область */}
      <mesh position={[0, 2.5, 0.3]}>
        <planeGeometry args={[3, 5]} />
        <meshBasicMaterial 
          color={isFull ? '#333' : room.color}
          transparent
          opacity={0.7}
        />
      </mesh>
      
      {/* Индикатор заполненности */}
      <mesh position={[0, 0.3, 0.5]}>
        <boxGeometry args={[2.5, 0.3, 0.1]} />
        <meshBasicMaterial color={statusColor} />
      </mesh>
      
      {/* Свет от портала */}
      <pointLight 
        position={[0, 2.5, 1]} 
        color={isFull ? '#666' : room.color} 
        intensity={isFull ? 0.2 : 0.8} 
        distance={6} 
      />
    </group>
  );
}
