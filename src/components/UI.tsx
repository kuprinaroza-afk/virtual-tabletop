import { rooms } from '../data/rooms';
import { GameData, HandCard } from '../types';

interface UIProps {
  currentRoom: number | null;
  onOpenLibrary: () => void;
  selectedGame: GameData | null;
  playerSitting: number | null;
  onStandUp: () => void;
  playerHand: HandCard[];
}

export function UI({ currentRoom, onOpenLibrary, selectedGame, playerSitting, onStandUp, playerHand }: UIProps) {
  const roomData = currentRoom !== null 
    ? rooms.find(r => r.id === currentRoom) 
    : undefined;

  const handlePlayCard = (cardId: string) => {
    const actions = (window as any).tabletopActions;
    if (actions?.startPlaceCard) {
      actions.startPlaceCard(cardId);
    }
  };

  const isPlacingCard = () => {
    const actions = (window as any).tabletopActions;
    return actions?.isPlacingCard?.();
  };

  const cancelPlaceCard = () => {
    const actions = (window as any).tabletopActions;
    if (actions?.cancelPlaceCard) {
      actions.cancelPlaceCard();
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none">
      {/* Верхняя панель */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-amber-900/80 backdrop-blur-sm rounded-xl px-8 py-4 border border-amber-600/30">
        <h1 className="text-2xl font-bold text-amber-100 text-center">
          {currentRoom === null ? '🏰 Главный Холл' : `🚪 ${roomData?.name}`}
        </h1>
        {roomData && (
          <p className="text-sm text-amber-300/80 text-center mt-1">
            Вместимость: до {roomData.maxPlayers} игроков
          </p>
        )}
        {playerSitting !== null && (
          <p className="text-sm text-green-400 text-center mt-1">
            🪑 Вы сидите за столом (место #{playerSitting + 1})
          </p>
        )}
      </div>
      
      {/* Управление */}
      <div className="absolute bottom-4 left-4 bg-stone-800/90 backdrop-blur-sm rounded-xl p-4 border border-stone-600/30">
        <h3 className="text-sm font-bold text-amber-400 mb-3">⚔️ Управление</h3>
        <div className="space-y-2 text-sm text-stone-300">
          {playerSitting !== null ? (
            <>
              <p><span className="font-mono bg-purple-700 px-2 py-0.5 rounded text-xs">ПКМ + 🖱️</span> — Осмотреться</p>
              <p><span className="font-mono bg-blue-700 px-2 py-0.5 rounded text-xs">ЛКМ</span> — Взять/перетащить объект</p>
              <p><span className="font-mono bg-cyan-700 px-2 py-0.5 rounded text-xs">Колесо</span> — Дальность обзора</p>
              <p><span className="font-mono bg-red-600 px-2 py-0.5 rounded text-xs">F / ESC</span> — Встать</p>
            </>
          ) : (
            <>
              <p><span className="font-mono bg-stone-700 px-2 py-0.5 rounded text-xs">W A S D</span> — Перемещение</p>
              <p><span className="font-mono bg-stone-700 px-2 py-0.5 rounded text-xs">🖱️ Мышь</span> — Вращение камеры</p>
              <p><span className="font-mono bg-stone-700 px-2 py-0.5 rounded text-xs">Колесо</span> — Приближение</p>
              <p><span className="font-mono bg-amber-600 px-2 py-0.5 rounded text-xs">E</span> — Войти/выйти</p>
            </>
          )}
          {currentRoom !== null && !playerSitting && (
            <div className="border-t border-stone-600 pt-2 mt-2">
              <p className="text-green-400 text-xs">🪑 Кликните на стул чтобы сесть</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Подсказка о режиме камеры */}
      {playerSitting === null && (
        <div className="absolute top-4 left-4 bg-blue-900/80 backdrop-blur-sm rounded-xl px-4 py-2 border border-blue-500/30">
          <p className="text-blue-200 text-sm">🖱️ Кликните для управления камерой</p>
        </div>
      )}
      
      {/* Кнопка "Встать" когда сидим */}
      {playerSitting !== null && (
        <div className="absolute top-4 left-4 bg-red-900/90 backdrop-blur-sm rounded-xl px-4 py-3 border border-red-500/50 pointer-events-auto">
          <p className="text-red-200 text-sm mb-2">🪑 Вы сидите за столом</p>
          <button
            onClick={onStandUp}
            className="w-full bg-red-600 hover:bg-red-500 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
          >
            🚶 Встать (F)
          </button>
        </div>
      )}

      {/* Индикатор размещения карты */}
      {isPlacingCard() && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-green-800/90 backdrop-blur-sm rounded-xl px-6 py-4 border-2 border-green-400 pointer-events-auto">
          <p className="text-green-100 text-lg font-bold text-center mb-2">🃏 Разместите карту на столе</p>
          <p className="text-green-300 text-sm text-center mb-3">Кликните на место, куда хотите положить карту</p>
          <button
            onClick={cancelPlaceCard}
            className="w-full bg-red-600 hover:bg-red-500 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
          >
            ✕ Отмена
          </button>
        </div>
      )}

      {/* Карты в руке игрока */}
      {playerSitting !== null && playerHand.length > 0 && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-stone-900/95 backdrop-blur-sm rounded-xl p-4 border border-amber-600/50 pointer-events-auto">
          <p className="text-amber-400 text-sm font-bold mb-3 text-center">🃏 Ваши карты ({playerHand.length})</p>
          <div className="flex gap-3 justify-center flex-wrap max-w-lg">
            {playerHand.map((card) => (
              <div
                key={card.id}
                className="relative group cursor-pointer"
                onClick={() => handlePlayCard(card.id)}
              >
                <div 
                  className="w-16 h-24 rounded-lg border-2 border-amber-500 flex items-center justify-center transition-all group-hover:scale-110 group-hover:border-green-400 group-hover:shadow-lg group-hover:shadow-green-400/30"
                  style={{ backgroundColor: card.object.color }}
                >
                  {card.object.imageUrl ? (
                    <img 
                      src={card.object.imageUrl} 
                      alt={card.object.name}
                      className="w-full h-full object-cover rounded-md"
                    />
                  ) : (
                    <span className="text-white text-xs text-center px-1">{card.object.name}</span>
                  )}
                </div>
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs text-green-400 whitespace-nowrap bg-stone-800 px-2 py-1 rounded">
                    Положить на стол
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-stone-500 text-xs text-center mt-3">
            Кликните на карту, чтобы положить её на стол
          </p>
        </div>
      )}
      
      {/* Список комнат в лобби */}
      {currentRoom === null && (
        <div className="absolute top-24 right-4 bg-stone-800/90 backdrop-blur-sm rounded-xl p-4 border border-stone-600/30 max-h-[70vh] overflow-y-auto pointer-events-auto">
          <h3 className="text-sm font-bold text-amber-400 mb-3">🚪 Комнаты</h3>
          <div className="space-y-2">
            {rooms.map(room => {
              const isFull = room.currentPlayers >= room.maxPlayers;
              const fillPercent = room.currentPlayers / room.maxPlayers;
              
              return (
                <div 
                  key={room.id}
                  className="flex items-center gap-3 p-2 rounded-lg bg-stone-700/30 border border-stone-600/20"
                >
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                    style={{ backgroundColor: room.color }}
                  >
                    №{room.id}
                  </div>
                  <div className="flex-1">
                    <p className="text-stone-200 text-sm">{room.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 bg-stone-600/50 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            isFull ? 'bg-red-500' : fillPercent > 0.7 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${fillPercent * 100}%` }}
                        />
                      </div>
                      <span className={`text-xs ${isFull ? 'text-red-400' : fillPercent > 0.7 ? 'text-yellow-400' : 'text-green-400'}`}>
                        {room.currentPlayers}/{room.maxPlayers}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-stone-500 mt-3 text-center">
            Подойдите к двери и нажмите E
          </p>
        </div>
      )}
      
      {/* Информация о комнате */}
      {currentRoom !== null && roomData && (
        <div className="absolute top-24 right-4 bg-stone-800/90 backdrop-blur-sm rounded-xl p-5 border border-stone-600/30 pointer-events-auto max-w-xs">
          <div 
            className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-bold text-2xl mb-4 mx-auto"
            style={{ backgroundColor: roomData.color }}
          >
            №{roomData.id}
          </div>
          <h3 className="text-xl font-bold text-stone-100 mb-2 text-center">{roomData.name}</h3>
          <p className="text-sm text-stone-400 text-center">👥 До {roomData.maxPlayers} игроков</p>
          
          {/* Выбранная игра */}
          {selectedGame ? (
            <div className="border-t border-stone-600/30 pt-4 mt-4">
              <p className="text-xs text-stone-500 mb-2">🎮 Текущая игра:</p>
              <div className="bg-stone-700/50 rounded-lg p-3">
                <p className="text-amber-300 font-medium text-sm">{selectedGame.name}</p>
                <p className="text-xs text-stone-400 mt-1">
                  {selectedGame.objects.length} объектов на столе
                </p>
              </div>
              {playerSitting !== null && (
                <div className="mt-3 p-3 bg-blue-900/30 rounded-lg border border-blue-700/30">
                  <p className="text-xs text-blue-300">
                    💡 ЛКМ — взять/перетащить<br/>
                    💡 ПКМ — меню действий<br/>
                    💡 Обводка = можно взять
                  </p>
                </div>
              )}
              <button
                onClick={() => (window as any).tabletopActions?.resetAll?.()}
                className="w-full mt-3 bg-stone-600 hover:bg-stone-500 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
              >
                🔄 Сбросить игру
              </button>
            </div>
          ) : (
            <div className="border-t border-stone-600/30 pt-4 mt-4">
              <p className="text-xs text-stone-500 text-center mb-2">
                Игра не выбрана
              </p>
              <p className="text-xs text-stone-400 text-center">
                Откройте коллекцию и выберите игру
              </p>
            </div>
          )}
          
          <button
            onClick={onOpenLibrary}
            className="w-full mt-3 bg-amber-600 hover:bg-amber-500 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
          >
            📚 {selectedGame ? 'Сменить игру' : 'Выбрать игру'}
          </button>

          {selectedGame && (
            <button
              onClick={() => (window as any).tabletopActions?.clearRoom?.()}
              className="w-full mt-2 bg-red-700 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
            >
              🗑️ Убрать игру
            </button>
          )}
        </div>
      )}
      
      {/* Подсказка выхода */}
      {currentRoom !== null && playerSitting === null && (
        <div className="absolute bottom-4 right-4 bg-emerald-900/80 backdrop-blur-sm rounded-xl px-5 py-3 border border-emerald-500/30">
          <p className="text-emerald-300 text-sm">
            🚪 Подойдите к двери и нажмите <span className="font-bold bg-emerald-600/50 px-2 py-0.5 rounded">E</span> для выхода
          </p>
        </div>
      )}
      
      {/* Подсказка в лобби */}
      {currentRoom === null && (
        <div className="absolute bottom-4 right-4 bg-amber-900/80 backdrop-blur-sm rounded-xl px-5 py-3 border border-amber-500/30 pointer-events-auto">
          <p className="text-amber-300 text-sm mb-3">✨ Выберите комнату и подойдите к двери</p>
          <button
            onClick={onOpenLibrary}
            className="w-full bg-amber-600 hover:bg-amber-500 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
          >
            📚 Редактор игр
          </button>
        </div>
      )}
    </div>
  );
}
