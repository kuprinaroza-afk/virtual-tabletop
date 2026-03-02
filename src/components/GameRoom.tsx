import { Room, GameData, Chair, HandCard } from '../types';
import { Tabletop, ContextMenuData } from './Tabletop';
import { ThreeEvent } from '@react-three/fiber';

interface GameRoomProps {
  room: Room;
  selectedGame: GameData | null;
  onContextMenu: (menu: ContextMenuData | null) => void;
  chairs: Chair[];
  playerSitting: number | null;
  onSitDown: (chairId: number) => void;
  onStandUp: () => void;
  playerHand: HandCard[];
  onHandChange: (hand: HandCard[]) => void;
}

// Компонент стула
function ChairMesh({ 
  chair, 
  onSit,
  isLocalPlayer 
}: { 
  chair: Chair; 
  onSit: () => void;
  isLocalPlayer: boolean;
}) {
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!chair.occupied) {
      onSit();
    }
  };
  
  return (
    <group 
      position={chair.position} 
      rotation={[0, chair.rotation, 0]}
      onClick={handleClick}
    >
      {/* Сиденье */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.7, 0.1, 0.7]} />
        <meshLambertMaterial 
          color={chair.occupied ? (isLocalPlayer ? '#4a90d9' : '#d94a4a') : '#4a3020'} 
        />
      </mesh>
      
      {/* Подушка */}
      <mesh position={[0, 0.58, 0]}>
        <boxGeometry args={[0.55, 0.06, 0.55]} />
        <meshLambertMaterial 
          color={chair.occupied ? (isLocalPlayer ? '#6ab0f9' : '#f96a6a') : '#8b4513'} 
        />
      </mesh>
      
      {/* Ножки */}
      {[[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]].map(([sx, sz], j) => (
        <mesh key={j} position={[sx, 0.25, sz]}>
          <cylinderGeometry args={[0.04, 0.04, 0.5, 6]} />
          <meshLambertMaterial color="#3a2010" />
        </mesh>
      ))}
      
      {/* Спинка */}
      <mesh position={[0, 0.95, -0.32]}>
        <boxGeometry args={[0.65, 0.8, 0.08]} />
        <meshLambertMaterial 
          color={chair.occupied ? (isLocalPlayer ? '#4a90d9' : '#d94a4a') : '#4a3020'} 
        />
      </mesh>
      
      {/* Декор спинки */}
      <mesh position={[0, 1.0, -0.28]}>
        <boxGeometry args={[0.45, 0.5, 0.04]} />
        <meshLambertMaterial 
          color={chair.occupied ? (isLocalPlayer ? '#6ab0f9' : '#f96a6a') : '#5a4030'} 
        />
      </mesh>
      
      {/* Подлокотники */}
      <mesh position={[-0.38, 0.7, 0]}>
        <boxGeometry args={[0.08, 0.06, 0.5]} />
        <meshLambertMaterial color="#3a2010" />
      </mesh>
      <mesh position={[0.38, 0.7, 0]}>
        <boxGeometry args={[0.08, 0.06, 0.5]} />
        <meshLambertMaterial color="#3a2010" />
      </mesh>
      
      {/* Индикатор "Свободно" */}
      {!chair.occupied && (
        <mesh position={[0, 1.5, 0]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshBasicMaterial color="#44ff44" transparent opacity={0.8} />
        </mesh>
      )}
    </group>
  );
}

export function GameRoom({ 
  room, 
  selectedGame, 
  onContextMenu,
  chairs,
  playerSitting,
  onSitDown,
  onStandUp,
  playerHand,
  onHandChange
}: GameRoomProps) {
  const roomSize = 20;
  
  return (
    <group>
      {/* Пол */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[roomSize, roomSize]} />
        <meshLambertMaterial color="#5c4033" />
      </mesh>
      
      {/* Центральный ковёр */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshBasicMaterial color={room.color} transparent opacity={0.2} />
      </mesh>
      
      {/* Стены */}
      <mesh position={[0, 4, -roomSize/2]}>
        <boxGeometry args={[roomSize, 8, 0.4]} />
        <meshLambertMaterial color="#d4c4a8" />
      </mesh>
      <mesh position={[-roomSize/2, 4, 0]}>
        <boxGeometry args={[0.4, 8, roomSize]} />
        <meshLambertMaterial color="#d4c4a8" />
      </mesh>
      <mesh position={[roomSize/2, 4, 0]}>
        <boxGeometry args={[0.4, 8, roomSize]} />
        <meshLambertMaterial color="#d4c4a8" />
      </mesh>
      
      {/* Передняя стена с проёмом */}
      <mesh position={[-6.5, 4, roomSize/2]}>
        <boxGeometry args={[7, 8, 0.4]} />
        <meshLambertMaterial color="#d4c4a8" />
      </mesh>
      <mesh position={[6.5, 4, roomSize/2]}>
        <boxGeometry args={[7, 8, 0.4]} />
        <meshLambertMaterial color="#d4c4a8" />
      </mesh>
      <mesh position={[0, 7, roomSize/2]}>
        <boxGeometry args={[6, 2, 0.4]} />
        <meshLambertMaterial color="#d4c4a8" />
      </mesh>
      
      {/* Потолок */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 8, 0]}>
        <planeGeometry args={[roomSize, roomSize]} />
        <meshLambertMaterial color="#f5f5dc" />
      </mesh>
      
      {/* Освещение */}
      <ambientLight intensity={0.6} color="#fff8f0" />
      <pointLight position={[0, 6, 0]} intensity={1} color="#fff5e0" distance={20} />
      
      {/* Люстра */}
      <mesh position={[0, 7, 0]}>
        <sphereGeometry args={[0.4, 8, 8]} />
        <meshBasicMaterial color="#ffcc66" />
      </mesh>
      <mesh position={[0, 7.5, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 1, 4]} />
        <meshLambertMaterial color="#333" />
      </mesh>
      
      {/* Табличка с номером */}
      <mesh position={[0, 6, -roomSize/2 + 0.3]}>
        <boxGeometry args={[4, 1.2, 0.15]} />
        <meshLambertMaterial color={room.color} />
      </mesh>
      
      {/* Дверь выхода */}
      <group position={[0, 0, roomSize/2 - 0.15]}>
        {/* Рама */}
        <mesh position={[-1.7, 3, 0]}>
          <boxGeometry args={[0.4, 6, 0.4]} />
          <meshLambertMaterial color="#5c4033" />
        </mesh>
        <mesh position={[1.7, 3, 0]}>
          <boxGeometry args={[0.4, 6, 0.4]} />
          <meshLambertMaterial color="#5c4033" />
        </mesh>
        <mesh position={[0, 6.2, 0]}>
          <boxGeometry args={[3.8, 0.5, 0.4]} />
          <meshLambertMaterial color="#5c4033" />
        </mesh>
        
        {/* Портал выхода */}
        <mesh position={[0, 3, 0.05]}>
          <planeGeometry args={[3, 5.5]} />
          <meshBasicMaterial color="#00cc66" transparent opacity={0.6} />
        </mesh>
        
        <pointLight position={[0, 3, 1]} color="#00ff88" intensity={0.5} distance={5} />
      </group>
      
      {/* Интерактивный стол с игрой */}
      <Tabletop 
        game={selectedGame}
        roomId={room.id}
        onContextMenu={onContextMenu} 
        isPlayerSitting={playerSitting !== null}
        playerHand={playerHand}
        onHandChange={onHandChange}
      />
      
      {/* Стулья вокруг стола */}
      {chairs.map((chair) => (
        <ChairMesh 
          key={chair.id} 
          chair={chair}
          onSit={() => onSitDown(chair.id)}
          isLocalPlayer={playerSitting === chair.id}
        />
      ))}
      
      {/* Кнопка "Встать" если сидим */}
      {playerSitting !== null && (
        <mesh 
          position={[0, 2.5, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onStandUp();
          }}
        >
          <boxGeometry args={[0.01, 0.01, 0.01]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      )}
    </group>
  );
}
