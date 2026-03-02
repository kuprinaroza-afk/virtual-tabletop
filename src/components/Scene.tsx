import { useRef, useEffect, useState, useCallback } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Player } from './Player';
import { Lobby } from './Lobby';
import { GameRoom } from './GameRoom';
import { rooms } from '../data/rooms';
import { GameData, Chair, HandCard } from '../types';
import { ContextMenuData } from './Tabletop';

interface SceneProps {
  currentRoom: number | null;
  setCurrentRoom: (room: number | null) => void;
  selectedGame: GameData | null;
  onContextMenu: (menu: ContextMenuData | null) => void;
  playerSitting: number | null;
  setPlayerSitting: (chair: number | null) => void;
  playerHand: HandCard[];
  onHandChange: (hand: HandCard[]) => void;
}

// Позиции дверей в лобби
const doorPositions: { pos: [number, number, number]; roomId: number }[] = [
  { pos: [-15, 0, -29], roomId: 1 },
  { pos: [0, 0, -29], roomId: 2 },
  { pos: [15, 0, -29], roomId: 3 },
  { pos: [29, 0, -10], roomId: 4 },
  { pos: [29, 0, 10], roomId: 5 },
  { pos: [15, 0, 29], roomId: 6 },
  { pos: [0, 0, 29], roomId: 7 },
  { pos: [-15, 0, 29], roomId: 8 },
  { pos: [-29, 0, 10], roomId: 9 },
  { pos: [-29, 0, -10], roomId: 10 },
];

// Генерация стульев для комнаты
function generateChairs(maxPlayers: number): Chair[] {
  const chairs: Chair[] = [];
  const tableRadius = 3.5;
  
  for (let i = 0; i < maxPlayers; i++) {
    const angle = (i / maxPlayers) * Math.PI * 2 - Math.PI / 2;
    chairs.push({
      id: i,
      position: [
        Math.cos(angle) * tableRadius,
        0,
        Math.sin(angle) * tableRadius
      ],
      rotation: angle + Math.PI,
      occupied: false,
      playerId: null
    });
  }
  
  return chairs;
}

export function Scene({ 
  currentRoom, 
  setCurrentRoom, 
  selectedGame, 
  onContextMenu,
  playerSitting,
  setPlayerSitting,
  playerHand,
  onHandChange
}: SceneProps) {
  const [playerPosition, setPlayerPosition] = useState<[number, number, number]>([0, 0, 5]);
  const [playerRotation, setPlayerRotation] = useState(0);
  const [keys, setKeys] = useState<{ [key: string]: boolean }>({});
  const [cameraAngleX, setCameraAngleX] = useState(0);
  const [cameraAngleY, setCameraAngleY] = useState(0.4);
  const [isRightMouseDown, setIsRightMouseDown] = useState(false);
  const [chairs, setChairs] = useState<Chair[]>([]);
  const [fpsCameraDistance, setFpsCameraDistance] = useState(0.5); // Дальность камеры в режиме от первого лица
  const { camera, gl } = useThree();
  const cameraDistance = useRef(15);

  const roomData = currentRoom !== null 
    ? rooms.find(r => r.id === currentRoom) 
    : undefined;

  // Генерируем стулья при входе в комнату
  useEffect(() => {
    if (currentRoom !== null && roomData) {
      setChairs(generateChairs(roomData.maxPlayers));
      setPlayerSitting(null);
    }
  }, [currentRoom, roomData, setPlayerSitting]);

  // Обработка сидения
  const handleSitDown = useCallback((chairId: number) => {
    const chair = chairs.find(c => c.id === chairId);
    if (chair && !chair.occupied) {
      setChairs(prev => prev.map(c => 
        c.id === chairId ? { ...c, occupied: true, playerId: 'local' } : c
      ));
      setPlayerSitting(chairId);
      
      // Устанавливаем позицию игрока на стул
      setPlayerPosition([chair.position[0], 0.6, chair.position[2]]);
      setPlayerRotation(chair.rotation);
      setCameraAngleX(chair.rotation + Math.PI);
      setCameraAngleY(0.3);
      cameraDistance.current = 0.1; // Вид от первого лица
    }
  }, [chairs, setPlayerSitting]);

  const handleStandUp = useCallback(() => {
    if (playerSitting !== null) {
      const chair = chairs.find(c => c.id === playerSitting);
      if (chair) {
        // Встаём позади стула
        const standPos: [number, number, number] = [
          chair.position[0] + Math.sin(chair.rotation) * 1.5,
          0,
          chair.position[2] + Math.cos(chair.rotation) * 1.5
        ];
        setPlayerPosition(standPos);
        setPlayerRotation(chair.rotation);
      }
      
      setChairs(prev => prev.map(c => 
        c.id === playerSitting ? { ...c, occupied: false, playerId: null } : c
      ));
      setPlayerSitting(null);
      cameraDistance.current = 12;
      setCameraAngleY(0.4);
    }
  }, [playerSitting, chairs, setPlayerSitting]);

  // Управление камерой
  useEffect(() => {
    const canvas = gl.domElement;
    
    const handleMouseMove = (e: MouseEvent) => {
      // В режиме сидения - только по ПКМ
      if (playerSitting !== null) {
        if (isRightMouseDown) {
          setCameraAngleX(prev => prev - e.movementX * 0.003);
          setCameraAngleY(prev => Math.max(0.1, Math.min(0.6, prev - e.movementY * 0.003)));
        }
      } else {
        // В режиме ходьбы - всегда (pointer lock)
        setCameraAngleX(prev => prev - e.movementX * 0.003);
        setCameraAngleY(prev => Math.max(0.1, Math.min(0.9, prev - e.movementY * 0.003)));
      }
    };
    
    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 2) {
        setIsRightMouseDown(true);
      }
    };
    
    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 2) {
        setIsRightMouseDown(false);
      }
    };
    
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (playerSitting === null) {
        cameraDistance.current = Math.max(8, Math.min(25, cameraDistance.current + e.deltaY * 0.02));
      } else {
        // В режиме от первого лица - настройка дальности взгляда
        setFpsCameraDistance(prev => Math.max(0.3, Math.min(2.5, prev + e.deltaY * 0.002)));
      }
    };
    
    const handleClick = () => {
      if (playerSitting === null) {
        canvas.requestPointerLock();
      }
    };
    
    const handleContextMenu = (e: Event) => {
      e.preventDefault();
    };
    
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    canvas.addEventListener('contextmenu', handleContextMenu);
    
    return () => {
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('wheel', handleWheel);
      canvas.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [gl, playerSitting, isRightMouseDown]);

  // Клавиши
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        document.exitPointerLock();
        // Также можно встать со стула
        if (playerSitting !== null) {
          handleStandUp();
        }
      }
      setKeys(prev => ({ ...prev, [e.code]: true }));
      
      // E - вход/выход из комнаты (только если не сидим)
      if (e.code === 'KeyE' && playerSitting === null) {
        if (currentRoom === null) {
          for (const door of doorPositions) {
            const distance = Math.sqrt(
              Math.pow(playerPosition[0] - door.pos[0], 2) +
              Math.pow(playerPosition[2] - door.pos[2], 2)
            );
            if (distance < 4) {
              setCurrentRoom(door.roomId);
              setPlayerPosition([0, 0, 8]);
              setPlayerRotation(Math.PI);
              break;
            }
          }
        } else {
          const distanceToExit = Math.sqrt(
            Math.pow(playerPosition[0] - 0, 2) +
            Math.pow(playerPosition[2] - 10, 2)
          );
          if (distanceToExit < 4) {
            setCurrentRoom(null);
            setPlayerPosition([0, 0, 5]);
            setPlayerRotation(0);
          }
        }
      }
      
      // F - встать со стула
      if (e.code === 'KeyF' && playerSitting !== null) {
        handleStandUp();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setKeys(prev => ({ ...prev, [e.code]: false }));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [currentRoom, playerPosition, setCurrentRoom, playerSitting, handleStandUp]);

  const handlePlayerMove = useCallback((newPos: [number, number, number], newRot: number) => {
    if (playerSitting === null) {
      setPlayerPosition(newPos);
      setPlayerRotation(newRot);
    }
  }, [playerSitting]);

  // Камера
  useFrame(() => {
    if (playerSitting !== null) {
      // Вид от первого лица - камера на уровне глаз
      const chair = chairs.find(c => c.id === playerSitting);
      if (chair) {
        // fpsCameraDistance контролирует насколько далеко камера от стула (отклонение назад)
        const eyeHeight = 1.4 + fpsCameraDistance * 0.5;
        const lookDist = 3 + fpsCameraDistance * 2;
        const cameraBack = fpsCameraDistance * 0.8; // Насколько камера отодвинута назад
        
        camera.position.set(
          chair.position[0] - Math.sin(chair.rotation + Math.PI) * cameraBack,
          eyeHeight,
          chair.position[2] - Math.cos(chair.rotation + Math.PI) * cameraBack
        );
        
        camera.lookAt(
          chair.position[0] + Math.sin(cameraAngleX) * lookDist,
          0.9 + cameraAngleY * 1.5,
          chair.position[2] + Math.cos(cameraAngleX) * lookDist
        );
      }
    } else {
      // Вид от третьего лица
      const dist = cameraDistance.current;
      const height = 3 + cameraAngleY * 10;
      
      const targetPosition = new THREE.Vector3(
        playerPosition[0] + Math.sin(cameraAngleX) * dist * Math.cos(cameraAngleY),
        playerPosition[1] + height,
        playerPosition[2] + Math.cos(cameraAngleX) * dist * Math.cos(cameraAngleY)
      );
      
      camera.position.lerp(targetPosition, 0.1);
      camera.lookAt(playerPosition[0], playerPosition[1] + 1.5, playerPosition[2]);
    }
  });

  const boundaries = currentRoom === null
    ? { minX: -28, maxX: 28, minZ: -28, maxZ: 28 }
    : { minX: -9, maxX: 9, minZ: -9, maxZ: 9 };

  return (
    <>
      <color attach="background" args={['#2a2018']} />
      <ambientLight intensity={0.5} color="#fff8f0" />
      
      {/* Показываем игрока только если не сидим */}
      {playerSitting === null && (
        <Player
          position={playerPosition}
          rotation={playerRotation}
          keys={keys}
          onMove={handlePlayerMove}
          boundaries={boundaries}
          cameraAngle={cameraAngleX}
        />
      )}
      
      {currentRoom === null ? (
        <Lobby />
      ) : (
        roomData && (
          <GameRoom 
            room={roomData} 
            selectedGame={selectedGame} 
            onContextMenu={onContextMenu}
            chairs={chairs}
            playerSitting={playerSitting}
            onSitDown={handleSitDown}
            onStandUp={handleStandUp}
            playerHand={playerHand}
            onHandChange={onHandChange}
          />
        )
      )}
    </>
  );
}
