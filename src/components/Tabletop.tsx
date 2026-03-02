import { useState, useEffect, useCallback, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { TabletopObject } from './TabletopObject';
import { PlacedObject, GameData, GameObject, HandCard } from '../types';

interface TabletopProps {
  game: GameData | null;
  roomId: number;
  onContextMenu: (menu: ContextMenuData | null) => void;
  isPlayerSitting?: boolean;
  playerHand: HandCard[];
  onHandChange: (hand: HandCard[]) => void;
}

export interface ContextMenuData {
  x: number;
  y: number;
  objectId: string;
  objectName: string;
  objectType: string;
  isLocked: boolean;
  isFlipped: boolean;
  inHand?: boolean;
}

const TABLE_Y = 0.85;
const TABLE_SURFACE = TABLE_Y + 0.06;
const SCALE_MULTIPLIER = 0.35;

// Хранилище объектов по комнатам
const roomObjectsStorage: { [roomId: number]: PlacedObject[] } = {};

export function Tabletop({ game, roomId, onContextMenu, playerHand, onHandChange }: TabletopProps) {
  const { camera, gl } = useThree();
  const [objects, setObjects] = useState<PlacedObject[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPlacingCard, setIsPlacingCard] = useState<string | null>(null); // ID карты для размещения
  const [dragOffset, setDragOffset] = useState<[number, number]>([0, 0]);
  const tableRef = useRef<THREE.Mesh>(null);
  const [raycaster] = useState(() => new THREE.Raycaster());

  // Загрузка/сохранение объектов для конкретной комнаты
  useEffect(() => {
    if (roomObjectsStorage[roomId]) {
      setObjects(roomObjectsStorage[roomId]);
    } else if (game && game.objects.length > 0) {
      const placed = createObjectsFromGame(game);
      setObjects(placed);
      roomObjectsStorage[roomId] = placed;
    } else {
      setObjects([]);
    }
  }, [roomId]);

  // Сохраняем объекты при изменении
  useEffect(() => {
    if (objects.length > 0) {
      roomObjectsStorage[roomId] = objects;
    }
  }, [objects, roomId]);

  // Создание объектов из игры
  const createObjectsFromGame = (gameData: GameData): PlacedObject[] => {
    return gameData.objects.map((obj: GameObject, index: number) => {
      const scaledSize = [
        obj.scale[0] * SCALE_MULTIPLIER,
        obj.scale[1] * SCALE_MULTIPLIER,
        obj.scale[2] * SCALE_MULTIPLIER
      ] as [number, number, number];
      
      return {
        id: `obj_${roomId}_${Date.now()}_${index}`,
        templateId: obj.id,
        type: obj.type,
        name: obj.name,
        color: obj.color,
        imageUrl: obj.imageUrl,
        scale: scaledSize,
        position: [
          (index % 6 - 2.5) * 0.6,
          TABLE_SURFACE + scaledSize[1] / 2 + 0.005,
          Math.floor(index / 6) * 0.6 - 0.8
        ] as [number, number, number],
        rotation: [0, 0, 0] as [number, number, number],
        shape: obj.shape,
        sides: obj.sides,
        isFlipped: false,
        isLocked: false,
        diceValue: obj.type === 'dice' ? Math.floor(Math.random() * (obj.sides || 6)) + 1 : undefined,
        inHand: false,
        ownerId: null,
        zIndex: index
      };
    });
  };

  // Получение позиции мыши на столе
  const getTablePosition = useCallback((e: PointerEvent | React.PointerEvent): [number, number, number] | null => {
    const rect = gl.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(mouse, camera);
    
    // Пересечение с плоскостью стола
    const tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TABLE_SURFACE);
    const point = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(tablePlane, point)) {
      // Ограничиваем область стола
      const x = Math.max(-2.7, Math.min(2.7, point.x));
      const z = Math.max(-2.2, Math.min(2.2, point.z));
      return [x, TABLE_SURFACE, z];
    }
    return null;
  }, [camera, gl, raycaster]);

  // Перетаскивание объектов
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (isDragging && selectedId) {
        const pos = getTablePosition(e);
        if (pos) {
          const obj = objects.find(o => o.id === selectedId);
          if (obj && !obj.isLocked) {
            setObjects(prev => prev.map(o => 
              o.id === selectedId
                ? { 
                    ...o, 
                    position: [
                      pos[0] - dragOffset[0], 
                      pos[1] + 0.15 + o.scale[1] / 2, 
                      pos[2] - dragOffset[1]
                    ] as [number, number, number] 
                  }
                : o
            ));
          }
        }
      }
    };

    const handlePointerUp = () => {
      if (isDragging && selectedId) {
        // Опускаем объект - рассчитываем высоту с учётом других объектов
        setObjects(prev => {
          const draggedObj = prev.find(o => o.id === selectedId);
          if (!draggedObj) return prev;

          let landingHeight = TABLE_SURFACE;
          
          // Ищем объекты под текущим
          for (const other of prev) {
            if (other.id === selectedId || other.inHand) continue;
            
            const dx = Math.abs(draggedObj.position[0] - other.position[0]);
            const dz = Math.abs(draggedObj.position[2] - other.position[2]);
            const overlapX = (draggedObj.scale[0] + other.scale[0]) / 2;
            const overlapZ = (draggedObj.scale[2] + other.scale[2]) / 2;
            
            if (dx < overlapX * 0.7 && dz < overlapZ * 0.7) {
              const otherTop = other.position[1] + other.scale[1] / 2;
              landingHeight = Math.max(landingHeight, otherTop);
            }
          }

          const maxZ = Math.max(...prev.map(o => o.zIndex || 0));
          
          return prev.map(obj => {
            if (obj.id === selectedId) {
              return {
                ...obj,
                position: [
                  obj.position[0],
                  landingHeight + obj.scale[1] / 2 + 0.005,
                  obj.position[2]
                ] as [number, number, number],
                zIndex: maxZ + 1
              };
            }
            return obj;
          });
        });
        
        setIsDragging(false);
        setDragOffset([0, 0]);
        document.body.style.cursor = 'grab';
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, selectedId, getTablePosition, objects, dragOffset]);

  // Обработка клика на объект
  const handlePointerDown = (e: any, id: string) => {
    e.stopPropagation();
    const obj = objects.find(o => o.id === id);
    if (!obj) return;

    // ПКМ - контекстное меню
    if (e.button === 2) {
      const rect = gl.domElement.getBoundingClientRect();
      onContextMenu({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        objectId: id,
        objectName: obj.name,
        objectType: obj.type,
        isLocked: obj.isLocked,
        isFlipped: obj.isFlipped,
        inHand: obj.inHand
      });
      setSelectedId(id);
      return;
    }

    // ЛКМ - перетаскивание
    if (!obj.isLocked && !obj.inHand) {
      // Вычисляем смещение от центра объекта
      const pos = getTablePosition(e);
      if (pos) {
        setDragOffset([pos[0] - obj.position[0], pos[2] - obj.position[2]]);
      }
      setSelectedId(id);
      setIsDragging(true);
      onContextMenu(null);
      document.body.style.cursor = 'grabbing';
    }
  };

  // Клик по столу - для размещения карты из руки
  const handleTableClick = (e: any) => {
    if (e.button === 2) {
      onContextMenu(null);
      return;
    }
    
    // Если выбрана карта для размещения
    if (isPlacingCard) {
      const pos = getTablePosition(e);
      if (pos) {
        const handCard = playerHand.find(h => h.id === isPlacingCard);
        if (handCard) {
          // Удаляем из руки
          onHandChange(playerHand.filter(h => h.id !== isPlacingCard));
          
          // Размещаем на столе в выбранной позиции
          const maxZ = Math.max(...objects.map(o => o.zIndex || 0), 0);
          setObjects(prev => prev.map(o => 
            o.id === isPlacingCard ? { 
              ...o, 
              inHand: false, 
              ownerId: null,
              position: [pos[0], pos[1] + o.scale[1] / 2 + 0.005, pos[2]] as [number, number, number],
              zIndex: maxZ + 1,
              isFlipped: false
            } : o
          ));
        }
      }
      setIsPlacingCard(null);
      document.body.style.cursor = 'grab';
    } else {
      setSelectedId(null);
      onContextMenu(null);
    }
  };

  const handlePointerEnter = (id: string) => {
    if (!isDragging) {
      setHoveredId(id);
      document.body.style.cursor = 'grab';
    }
  };

  const handlePointerLeave = () => {
    if (!isDragging) {
      setHoveredId(null);
      document.body.style.cursor = isPlacingCard ? 'crosshair' : 'default';
    }
  };

  // Экспортируем функции для UI
  (window as any).tabletopActions = {
    flipObject: (id: string) => {
      setObjects(prev => prev.map(obj => 
        obj.id === id ? { ...obj, isFlipped: !obj.isFlipped } : obj
      ));
      onContextMenu(null);
    },
    rotateObject: (id: string, angle: number) => {
      setObjects(prev => prev.map(obj => 
        obj.id === id ? { ...obj, rotation: [obj.rotation[0], obj.rotation[1] + angle, obj.rotation[2]] as [number, number, number] } : obj
      ));
      onContextMenu(null);
    },
    rollDice: (id: string) => {
      setObjects(prev => prev.map(obj => {
        if (obj.id === id && obj.type === 'dice') {
          const sides = obj.sides || 6;
          return {
            ...obj,
            diceValue: Math.floor(Math.random() * sides) + 1,
            rotation: [Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, Math.random() * Math.PI * 2] as [number, number, number]
          };
        }
        return obj;
      }));
      onContextMenu(null);
    },
    lockObject: (id: string) => {
      setObjects(prev => prev.map(obj => 
        obj.id === id ? { ...obj, isLocked: !obj.isLocked } : obj
      ));
      onContextMenu(null);
    },
    duplicateObject: (id: string) => {
      const obj = objects.find(o => o.id === id);
      if (obj) {
        const maxZ = Math.max(...objects.map(o => o.zIndex || 0));
        const newObj: PlacedObject = {
          ...obj,
          id: `obj_${roomId}_${Date.now()}`,
          position: [obj.position[0] + 0.25, TABLE_SURFACE + obj.scale[1] / 2 + 0.005, obj.position[2] + 0.25] as [number, number, number],
          isLocked: false,
          inHand: false,
          ownerId: null,
          zIndex: maxZ + 1
        };
        setObjects(prev => [...prev, newObj]);
      }
      onContextMenu(null);
    },
    deleteObject: (id: string) => {
      setObjects(prev => prev.filter(o => o.id !== id));
      const newHand = playerHand.filter(h => h.id !== id);
      if (newHand.length !== playerHand.length) {
        onHandChange(newHand);
      }
      setSelectedId(null);
      onContextMenu(null);
    },
    takeToHand: (id: string) => {
      const obj = objects.find(o => o.id === id);
      if (obj && obj.type === 'card') {
        const newHandCard: HandCard = {
          id: obj.id,
          object: { ...obj, inHand: true, ownerId: 'player' },
          order: playerHand.length
        };
        onHandChange([...playerHand, newHandCard]);
        setObjects(prev => prev.map(o => 
          o.id === id ? { ...o, inHand: true, ownerId: 'player' } : o
        ));
      }
      onContextMenu(null);
    },
    // Начать размещение карты из руки
    startPlaceCard: (id: string) => {
      setIsPlacingCard(id);
      document.body.style.cursor = 'crosshair';
      onContextMenu(null);
    },
    cancelPlaceCard: () => {
      setIsPlacingCard(null);
      document.body.style.cursor = 'default';
    },
    isPlacingCard: () => isPlacingCard,
    loadGame: (gameData: GameData) => {
      const placed = createObjectsFromGame(gameData);
      setObjects(placed);
      roomObjectsStorage[roomId] = placed;
      onHandChange([]);
    },
    resetAll: () => {
      if (game) {
        const placed = createObjectsFromGame(game);
        setObjects(placed);
        roomObjectsStorage[roomId] = placed;
        onHandChange([]);
      }
      onContextMenu(null);
    },
    clearRoom: () => {
      setObjects([]);
      delete roomObjectsStorage[roomId];
      onHandChange([]);
      onContextMenu(null);
    }
  };

  if (!game && objects.length === 0) return null;

  const visibleObjects = objects.filter(obj => !obj.inHand);

  return (
    <group position={[0, 0, 0]}>
      {/* Игровой стол */}
      <mesh 
        ref={tableRef}
        position={[0, TABLE_Y, 0]} 
        onPointerDown={handleTableClick}
        onPointerEnter={() => { if (!isDragging && !isPlacingCard) document.body.style.cursor = 'default'; }}
      >
        <boxGeometry args={[6, 0.1, 5]} />
        <meshLambertMaterial color="#1a5a2e" />
      </mesh>

      {/* Разметка стола */}
      <mesh position={[0, TABLE_Y + 0.051, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.8, 0.82, 32]} />
        <meshBasicMaterial color="#2a7a3e" />
      </mesh>

      {/* Рама стола */}
      <mesh position={[0, TABLE_Y + 0.055, 0]}>
        <boxGeometry args={[6.15, 0.02, 5.15]} />
        <meshLambertMaterial color="#5a3825" />
      </mesh>

      {/* Ножки стола */}
      {[[-2.7, -2.2], [2.7, -2.2], [-2.7, 2.2], [2.7, 2.2]].map(([x, z], i) => (
        <mesh key={i} position={[x, TABLE_Y / 2, z]}>
          <cylinderGeometry args={[0.1, 0.12, TABLE_Y, 8]} />
          <meshLambertMaterial color="#4a3020" />
        </mesh>
      ))}

      {/* Индикатор размещения карты */}
      {isPlacingCard && (
        <mesh position={[0, TABLE_SURFACE + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.8, 4.8]} />
          <meshBasicMaterial color="#44ff44" transparent opacity={0.1} />
        </mesh>
      )}

      {/* Объекты на столе */}
      {visibleObjects.map(obj => (
        <TabletopObject
          key={obj.id}
          obj={obj}
          isSelected={false}
          isHovered={hoveredId === obj.id}
          onPointerDown={handlePointerDown}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
        />
      ))}
    </group>
  );
}
