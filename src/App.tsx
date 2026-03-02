import { useState, Suspense, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './components/Scene';
import { UI } from './components/UI';
import { GameEditor } from './components/GameEditor';
import { GameLibrary } from './components/GameLibrary';
import { GameData, HandCard } from './types';
import { ContextMenuData } from './components/Tabletop';

const STORAGE_KEY = 'game_collection';

function loadGames(): GameData[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveGames(games: GameData[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
}

function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-gradient-to-b from-slate-900 to-slate-800 flex flex-col items-center justify-center">
      <div className="text-6xl mb-4 animate-bounce">🎮</div>
      <h1 className="text-3xl font-bold text-amber-400 mb-2">Game Lobby</h1>
      <p className="text-gray-400">Загрузка 3D окружения...</p>
      <div className="mt-4 w-48 h-2 bg-slate-700 rounded-full overflow-hidden">
        <div className="h-full bg-amber-400 rounded-full animate-pulse" style={{ width: '60%' }}></div>
      </div>
    </div>
  );
}

// Контекстное меню для объектов
function ObjectContextMenu({ 
  menu, 
  onClose 
}: { 
  menu: ContextMenuData; 
  onClose: () => void;
}) {
  const actions = (window as any).tabletopActions;
  
  const buttonStyle: React.CSSProperties = {
    display: 'block',
    width: '100%',
    padding: '10px 14px',
    background: 'none',
    border: 'none',
    color: '#fff',
    textAlign: 'left',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'background-color 0.15s',
  };

  return (
    <div
      style={{
        position: 'fixed',
        left: menu.x,
        top: menu.y,
        background: 'linear-gradient(180deg, #2a2a4e 0%, #1a1a3e 100%)',
        border: '1px solid #4a4a8a',
        borderRadius: '10px',
        padding: '6px 0',
        minWidth: '180px',
        zIndex: 2000,
        boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ 
        padding: '8px 14px', 
        color: '#aaa', 
        fontSize: '12px', 
        borderBottom: '1px solid #3a3a6a', 
        marginBottom: '4px',
        fontWeight: 'bold'
      }}>
        {menu.objectName}
      </div>
      
      {/* Взять в руку (только для карт) */}
      {menu.objectType === 'card' && !menu.inHand && (
        <button 
          onClick={() => actions?.takeToHand(menu.objectId)} 
          style={{...buttonStyle, color: '#66ff99'}}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a5a4e'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          ✋ Взять в руку
        </button>
      )}
      
      {/* Положить из руки */}
      {menu.inHand && (
        <button 
          onClick={() => actions?.playFromHand(menu.objectId)} 
          style={{...buttonStyle, color: '#ffcc66'}}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#5a5a3e'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          📤 Положить на стол
        </button>
      )}
      
      <button 
        onClick={() => actions?.flipObject(menu.objectId)} 
        style={buttonStyle}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a3a6e'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        🔄 Перевернуть
      </button>
      
      <button 
        onClick={() => actions?.rotateObject(menu.objectId, Math.PI / 4)} 
        style={buttonStyle}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a3a6e'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        ↻ Повернуть 45°
      </button>
      
      <button 
        onClick={() => actions?.rotateObject(menu.objectId, Math.PI / 2)} 
        style={buttonStyle}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a3a6e'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        ↻ Повернуть 90°
      </button>
      
      {menu.objectType === 'dice' && (
        <button 
          onClick={() => actions?.rollDice(menu.objectId)} 
          style={{...buttonStyle, color: '#ffcc44'}}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a3a6e'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          🎲 Бросить кубик
        </button>
      )}
      
      <div style={{ borderTop: '1px solid #3a3a6a', margin: '4px 0' }} />
      
      <button 
        onClick={() => actions?.lockObject(menu.objectId)} 
        style={buttonStyle}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a3a6e'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        {menu.isLocked ? '🔓 Разблокировать' : '🔒 Заблокировать'}
      </button>
      
      <button 
        onClick={() => actions?.duplicateObject(menu.objectId)} 
        style={buttonStyle}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a3a6e'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        📋 Дублировать
      </button>
      
      <div style={{ borderTop: '1px solid #3a3a6a', margin: '4px 0' }} />
      
      <button 
        onClick={() => actions?.deleteObject(menu.objectId)} 
        style={{...buttonStyle, color: '#ff6666'}}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#4a2a3e'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        🗑️ Удалить
      </button>
      
      <div style={{ borderTop: '1px solid #3a3a6a', margin: '4px 0' }} />
      
      <button 
        onClick={() => actions?.resetAll()} 
        style={{...buttonStyle, color: '#88aaff'}}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a3a6e'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        🔄 Сбросить всё
      </button>
      
      <button 
        onClick={onClose} 
        style={{...buttonStyle, color: '#888'}}
        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a3a6e'}
        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        ✕ Закрыть
      </button>
    </div>
  );
}

// Компонент отображения карт в руке
function PlayerHandUI({ 
  hand, 
  onPlayCard 
}: { 
  hand: HandCard[]; 
  onPlayCard: (id: string) => void;
}) {
  if (hand.length === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      gap: '10px',
      padding: '15px',
      background: 'linear-gradient(180deg, rgba(30,30,60,0.95) 0%, rgba(20,20,50,0.95) 100%)',
      borderRadius: '15px',
      border: '2px solid #4a4a8a',
      boxShadow: '0 -5px 20px rgba(0,0,0,0.5)',
      zIndex: 1000,
    }}>
      <div style={{ 
        position: 'absolute', 
        top: '-25px', 
        left: '50%', 
        transform: 'translateX(-50%)',
        background: '#2a2a5e',
        padding: '4px 12px',
        borderRadius: '10px',
        border: '1px solid #4a4a8a',
        color: '#aaa',
        fontSize: '12px'
      }}>
        ✋ Карты в руке ({hand.length})
      </div>
      
      {hand.map((card) => (
        <div
          key={card.id}
          onClick={() => onPlayCard(card.id)}
          style={{
            width: '70px',
            height: '100px',
            background: card.object.imageUrl 
              ? `url(${card.object.imageUrl}) center/cover`
              : card.object.color,
            borderRadius: '8px',
            border: '2px solid #666',
            cursor: 'pointer',
            transition: 'transform 0.2s, box-shadow 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold',
            textShadow: '0 2px 4px rgba(0,0,0,0.8)',
            fontSize: '10px',
            textAlign: 'center',
            boxShadow: '0 4px 8px rgba(0,0,0,0.4)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-15px) scale(1.1)';
            e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.6)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.4)';
          }}
          title={`${card.object.name} - Нажмите чтобы положить на стол`}
        >
          {!card.object.imageUrl && card.object.name}
        </div>
      ))}
    </div>
  );
}

function App() {
  const [currentRoom, setCurrentRoom] = useState<number | null>(null);
  const [games, setGames] = useState<GameData[]>([]);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editingGame, setEditingGame] = useState<GameData | null>(null);
  const [selectedGamesByRoom, setSelectedGamesByRoom] = useState<{ [roomId: number]: GameData }>({});
  const [contextMenu, setContextMenu] = useState<ContextMenuData | null>(null);
  const [playerSitting, setPlayerSitting] = useState<number | null>(null);
  const [playerHand, setPlayerHand] = useState<HandCard[]>([]);

  // Получаем игру для текущей комнаты
  const selectedGame = currentRoom !== null ? selectedGamesByRoom[currentRoom] || null : null;

  // Загрузка игр при старте
  useEffect(() => {
    setGames(loadGames());
  }, []);

  // Закрытие контекстного меню при клике вне
  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  // Очистка руки при выходе из комнаты
  useEffect(() => {
    if (currentRoom === null) {
      setPlayerHand([]);
    }
  }, [currentRoom]);

  // Сохранение игры
  const handleSaveGame = useCallback((game: GameData) => {
    setGames(prev => {
      const exists = prev.find(g => g.id === game.id);
      const newGames = exists 
        ? prev.map(g => g.id === game.id ? game : g)
        : [...prev, game];
      saveGames(newGames);
      return newGames;
    });
    setShowEditor(false);
    setEditingGame(null);
  }, []);

  // Удаление игры
  const handleDeleteGame = useCallback((gameId: string) => {
    setGames(prev => {
      const newGames = prev.filter(g => g.id !== gameId);
      saveGames(newGames);
      return newGames;
    });
    // Удаляем игру из всех комнат где она выбрана
    setSelectedGamesByRoom(prev => {
      const newState = { ...prev };
      for (const roomId in newState) {
        if (newState[roomId]?.id === gameId) {
          delete newState[roomId];
        }
      }
      return newState;
    });
  }, []);

  // Редактирование игры
  const handleEditGame = useCallback((game: GameData) => {
    setEditingGame(game);
    setShowLibrary(false);
    setShowEditor(true);
  }, []);

  // Создание новой игры
  const handleCreateNew = useCallback(() => {
    setEditingGame(null);
    setShowLibrary(false);
    setShowEditor(true);
  }, []);

  // Выбор игры для текущей комнаты
  const handleSelectGame = useCallback((game: GameData) => {
    if (currentRoom !== null) {
      setSelectedGamesByRoom(prev => ({ ...prev, [currentRoom]: game }));
      // Загружаем игру в Tabletop
      const actions = (window as any).tabletopActions;
      if (actions?.loadGame) {
        actions.loadGame(game);
      }
    }
    setShowLibrary(false);
  }, [currentRoom]);

  // Открытие библиотеки
  const handleOpenLibrary = useCallback(() => {
    setShowLibrary(true);
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }, []);

  // Контекстное меню
  const handleContextMenu = useCallback((menu: ContextMenuData | null) => {
    setContextMenu(menu);
  }, []);

  // Изменение руки игрока
  const handleHandChange = useCallback((hand: HandCard[]) => {
    setPlayerHand(hand);
  }, []);

  // Положить карту из руки
  const handlePlayCard = useCallback((cardId: string) => {
    const actions = (window as any).tabletopActions;
    if (actions?.playFromHand) {
      actions.playFromHand(cardId);
    }
  }, []);

  return (
    <div className="w-screen h-screen bg-black overflow-hidden" style={{ cursor: playerSitting !== null ? 'grab' : 'default' }}>
      <Suspense fallback={<LoadingScreen />}>
        <Canvas
          camera={{ position: [0, 10, 20], fov: 60 }}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
        >
          <Scene 
            currentRoom={currentRoom} 
            setCurrentRoom={setCurrentRoom}
            selectedGame={selectedGame}
            onContextMenu={handleContextMenu}
            playerSitting={playerSitting}
            setPlayerSitting={setPlayerSitting}
            playerHand={playerHand}
            onHandChange={handleHandChange}
          />
        </Canvas>
      </Suspense>
      
      <UI 
        currentRoom={currentRoom}
        onOpenLibrary={handleOpenLibrary}
        selectedGame={selectedGame}
        playerSitting={playerSitting}
        onStandUp={() => setPlayerSitting(null)}
        playerHand={playerHand}
      />
      
      {/* Карты в руке */}
      {playerSitting !== null && (
        <PlayerHandUI hand={playerHand} onPlayCard={handlePlayCard} />
      )}
      
      {/* Контекстное меню для объектов */}
      {contextMenu && (
        <ObjectContextMenu 
          menu={contextMenu} 
          onClose={() => setContextMenu(null)} 
        />
      )}
      
      {/* Библиотека игр */}
      {showLibrary && (
        <GameLibrary
          games={games}
          selectedGameId={selectedGame?.id}
          onCreateNew={handleCreateNew}
          onEdit={handleEditGame}
          onDelete={handleDeleteGame}
          onSelect={handleSelectGame}
          onClose={() => setShowLibrary(false)}
        />
      )}
      
      {/* Редактор игр */}
      {showEditor && (
        <GameEditor
          editingGame={editingGame}
          onSave={handleSaveGame}
          onClose={() => {
            setShowEditor(false);
            setEditingGame(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
