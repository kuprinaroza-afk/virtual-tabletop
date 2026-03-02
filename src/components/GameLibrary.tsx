import React, { useState } from 'react';
import { GameData } from '../types';

interface GameLibraryProps {
  games: GameData[];
  onCreateNew: () => void;
  onEdit: (game: GameData) => void;
  onDelete: (gameId: string) => void;
  onSelect: (game: GameData) => void;
  onClose: () => void;
  selectedGameId?: string;
}

export const GameLibrary: React.FC<GameLibraryProps> = ({
  games,
  onCreateNew,
  onEdit,
  onDelete,
  onSelect,
  onClose,
  selectedGameId,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const filteredGames = games.filter(game =>
    game.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    game.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getObjectCounts = (game: GameData) => {
    const counts: Record<string, number> = {};
    game.objects.forEach(obj => {
      counts[obj.type] = (counts[obj.type] || 0) + 1;
    });
    return counts;
  };

  const typeIcons: Record<string, string> = {
    board: '🎯',
    card: '🃏',
    piece: '♟️',
    dice: '🎲',
    token: '🪙',
    tile: '🔲',
    box: '📦',
    custom: '✨',
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0,0,0,0.9)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 1000,
      fontFamily: 'system-ui, sans-serif',
    }}>
      {/* Header */}
      <div style={{
        padding: '15px 20px',
        backgroundColor: '#1a1a2e',
        borderBottom: '2px solid #4a4a6a',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
      }}>
        <h2 style={{ margin: 0, color: '#fff', fontSize: '20px' }}>
          📚 Коллекция игр
        </h2>
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="🔍 Поиск игр..."
          style={{
            flex: 1,
            maxWidth: '400px',
            padding: '10px 15px',
            borderRadius: '8px',
            border: '1px solid #4a4a6a',
            backgroundColor: '#2a2a4e',
            color: '#fff',
            fontSize: '14px',
          }}
        />
        <div style={{ flex: 1 }} />
        <button
          onClick={onCreateNew}
          style={{
            padding: '10px 20px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#44aa44',
            color: '#fff',
            cursor: 'pointer',
            fontWeight: 'bold',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          ➕ Создать игру
        </button>
        <button
          onClick={onClose}
          style={{
            padding: '10px 20px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#4a4a6a',
            color: '#fff',
            cursor: 'pointer',
            fontWeight: 'bold',
            fontSize: '14px',
          }}
        >
          ✕ Закрыть
        </button>
      </div>

      {/* Content */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: '20px',
      }}>
        {games.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            color: '#888',
          }}>
            <div style={{ fontSize: '60px', marginBottom: '20px' }}>🎲</div>
            <div style={{ fontSize: '18px', marginBottom: '10px' }}>
              У вас пока нет игр
            </div>
            <div style={{ fontSize: '14px', marginBottom: '20px' }}>
              Создайте свою первую настольную игру!
            </div>
            <button
              onClick={onCreateNew}
              style={{
                padding: '12px 30px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#44aa44',
                color: '#fff',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '16px',
              }}
            >
              ➕ Создать игру
            </button>
          </div>
        ) : filteredGames.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            color: '#888',
          }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>🔍</div>
            <div style={{ fontSize: '16px' }}>
              Ничего не найдено по запросу "{searchQuery}"
            </div>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '20px',
          }}>
            {filteredGames.map(game => {
              const counts = getObjectCounts(game);
              const isSelected = selectedGameId === game.id;
              
              return (
                <div
                  key={game.id}
                  style={{
                    backgroundColor: isSelected ? '#2a2a6e' : '#1e1e3e',
                    borderRadius: '12px',
                    border: isSelected ? '2px solid #6a6aff' : '2px solid #3a3a5a',
                    overflow: 'hidden',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.4)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {/* Preview area */}
                  <div style={{
                    height: '120px',
                    backgroundColor: '#151530',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    flexWrap: 'wrap',
                    padding: '15px',
                  }}>
                    {game.objects.slice(0, 8).map((obj, i) => (
                      <div
                        key={i}
                        style={{
                          width: '35px',
                          height: '35px',
                          backgroundColor: obj.color,
                          borderRadius: obj.type === 'piece' || obj.type === 'dice' ? '50%' : '6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '16px',
                        }}
                      >
                        {typeIcons[obj.type]}
                      </div>
                    ))}
                    {game.objects.length === 0 && (
                      <div style={{ color: '#555', fontSize: '14px' }}>Пустая игра</div>
                    )}
                    {game.objects.length > 8 && (
                      <div style={{
                        width: '35px',
                        height: '35px',
                        backgroundColor: '#333',
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#888',
                        fontSize: '12px',
                      }}>
                        +{game.objects.length - 8}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div style={{ padding: '15px' }}>
                    <h3 style={{
                      margin: '0 0 8px 0',
                      color: '#fff',
                      fontSize: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}>
                      {isSelected && <span style={{ color: '#6a6aff' }}>✓</span>}
                      {game.name}
                    </h3>
                    
                    {game.description && (
                      <p style={{
                        margin: '0 0 10px 0',
                        color: '#888',
                        fontSize: '13px',
                        lineHeight: '1.4',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}>
                        {game.description}
                      </p>
                    )}

                    {/* Object counts */}
                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '6px',
                      marginBottom: '12px',
                    }}>
                      {Object.entries(counts).map(([type, count]) => (
                        <span
                          key={type}
                          style={{
                            padding: '3px 8px',
                            borderRadius: '4px',
                            backgroundColor: '#2a2a4e',
                            color: '#aaa',
                            fontSize: '11px',
                          }}
                        >
                          {typeIcons[type]} {count}
                        </span>
                      ))}
                    </div>

                    <div style={{
                      color: '#666',
                      fontSize: '11px',
                      marginBottom: '12px',
                    }}>
                      Создано: {formatDate(game.createdAt)}
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => onSelect(game)}
                        style={{
                          flex: 1,
                          padding: '8px',
                          borderRadius: '6px',
                          border: 'none',
                          backgroundColor: isSelected ? '#666' : '#4a8a4a',
                          color: '#fff',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        {isSelected ? '✓ Выбрано' : '▶ Выбрать'}
                      </button>
                      <button
                        onClick={() => onEdit(game)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '6px',
                          border: 'none',
                          backgroundColor: '#4a4a8a',
                          color: '#fff',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        ✏️
                      </button>
                      {confirmDelete === game.id ? (
                        <>
                          <button
                            onClick={() => {
                              onDelete(game.id);
                              setConfirmDelete(null);
                            }}
                            style={{
                              padding: '8px 12px',
                              borderRadius: '6px',
                              border: 'none',
                              backgroundColor: '#aa4444',
                              color: '#fff',
                              cursor: 'pointer',
                              fontSize: '12px',
                            }}
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => setConfirmDelete(null)}
                            style={{
                              padding: '8px 12px',
                              borderRadius: '6px',
                              border: 'none',
                              backgroundColor: '#666',
                              color: '#fff',
                              cursor: 'pointer',
                              fontSize: '12px',
                            }}
                          >
                            ✕
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => setConfirmDelete(game.id)}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            backgroundColor: '#8a4a4a',
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: '12px',
                          }}
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        padding: '10px 20px',
        backgroundColor: '#1a1a2e',
        borderTop: '1px solid #4a4a6a',
        color: '#666',
        fontSize: '12px',
        display: 'flex',
        justifyContent: 'space-between',
      }}>
        <span>Всего игр: {games.length}</span>
        <span>Игры сохраняются локально в браузере</span>
      </div>
    </div>
  );
};
