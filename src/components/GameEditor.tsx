import React, { useState, useCallback } from 'react';
import { GameData, GameObject, GameObjectType } from '../types';

interface GameEditorProps {
  onSave: (game: GameData) => void;
  onClose: () => void;
  editingGame?: GameData | null;
}

const OBJECT_TEMPLATES: { type: GameObjectType; name: string; icon: string; defaultScale: [number, number, number] }[] = [
  { type: 'board', name: 'Доска', icon: '🎯', defaultScale: [3, 0.1, 3] },
  { type: 'card', name: 'Карта', icon: '🃏', defaultScale: [0.5, 0.02, 0.7] },
  { type: 'piece', name: 'Фишка', icon: '♟️', defaultScale: [0.2, 0.4, 0.2] },
  { type: 'dice', name: 'Кубик', icon: '🎲', defaultScale: [0.3, 0.3, 0.3] },
  { type: 'token', name: 'Токен', icon: '🪙', defaultScale: [0.3, 0.05, 0.3] },
  { type: 'tile', name: 'Плитка', icon: '🔲', defaultScale: [0.5, 0.05, 0.5] },
  { type: 'box', name: 'Коробка', icon: '📦', defaultScale: [1, 0.5, 1] },
  { type: 'custom', name: 'Произвольный', icon: '✨', defaultScale: [0.5, 0.5, 0.5] },
];

const COLORS = [
  '#ff4444', '#ff8844', '#ffcc44', '#88ff44',
  '#44ff88', '#44ffcc', '#44ccff', '#4488ff',
  '#8844ff', '#cc44ff', '#ff44cc', '#ff4488',
  '#ffffff', '#888888', '#444444', '#000000',
];

export const GameEditor: React.FC<GameEditorProps> = ({ onSave, onClose, editingGame }) => {
  const [gameName, setGameName] = useState(editingGame?.name || '');
  const [gameDescription, setGameDescription] = useState(editingGame?.description || '');
  const [objects, setObjects] = useState<GameObject[]>(editingGame?.objects || []);
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'objects' | 'properties'>('objects');

  const selectedObject = objects.find(o => o.id === selectedObjectId);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const addObject = useCallback((type: GameObjectType) => {
    const template = OBJECT_TEMPLATES.find(t => t.type === type)!;
    const newObject: GameObject = {
      id: generateId(),
      type,
      name: `${template.name} ${objects.filter(o => o.type === type).length + 1}`,
      position: [0, template.defaultScale[1] / 2, 0],
      rotation: [0, 0, 0],
      scale: [...template.defaultScale],
      color: COLORS[Math.floor(Math.random() * 12)],
      shape: type === 'piece' || type === 'token' ? 'circle' : undefined,
      sides: type === 'dice' ? 6 : undefined,
    };
    setObjects(prev => [...prev, newObject]);
    setSelectedObjectId(newObject.id);
    setActiveTab('properties');
  }, [objects]);

  const updateObject = useCallback((id: string, updates: Partial<GameObject>) => {
    setObjects(prev => prev.map(obj => 
      obj.id === id ? { ...obj, ...updates } : obj
    ));
  }, []);

  const deleteObject = useCallback((id: string) => {
    setObjects(prev => prev.filter(obj => obj.id !== id));
    if (selectedObjectId === id) setSelectedObjectId(null);
  }, [selectedObjectId]);

  const duplicateObject = useCallback((id: string) => {
    const obj = objects.find(o => o.id === id);
    if (obj) {
      const newObj: GameObject = {
        ...obj,
        id: generateId(),
        name: `${obj.name} (копия)`,
        position: [obj.position[0] + 0.5, obj.position[1], obj.position[2] + 0.5],
      };
      setObjects(prev => [...prev, newObj]);
      setSelectedObjectId(newObj.id);
    }
  }, [objects]);

  const handleSave = () => {
    if (!gameName.trim()) {
      alert('Введите название игры!');
      return;
    }
    
    const game: GameData = {
      id: editingGame?.id || generateId(),
      name: gameName.trim(),
      description: gameDescription.trim(),
      objects,
      createdAt: editingGame?.createdAt || Date.now(),
    };
    
    onSave(game);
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
        padding: '12px 20px',
        backgroundColor: '#1a1a2e',
        borderBottom: '2px solid #4a4a6a',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
      }}>
        <h2 style={{ margin: 0, color: '#fff', fontSize: '18px' }}>
          🎨 Редактор игр
        </h2>
        <input
          type="text"
          value={gameName}
          onChange={e => setGameName(e.target.value)}
          placeholder="Название игры..."
          style={{
            flex: 1,
            maxWidth: '300px',
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #4a4a6a',
            backgroundColor: '#2a2a4e',
            color: '#fff',
            fontSize: '14px',
          }}
        />
        <div style={{ flex: 1 }} />
        <button
          onClick={handleSave}
          style={{
            padding: '8px 20px',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: '#44aa44',
            color: '#fff',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          💾 Сохранить
        </button>
        <button
          onClick={onClose}
          style={{
            padding: '8px 20px',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: '#aa4444',
            color: '#fff',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          ✕ Закрыть
        </button>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Panel - Object Templates */}
        <div style={{
          width: '200px',
          backgroundColor: '#1e1e3e',
          borderRight: '2px solid #4a4a6a',
          padding: '12px',
          overflowY: 'auto',
        }}>
          <h3 style={{ color: '#aaa', fontSize: '12px', margin: '0 0 10px 0', textTransform: 'uppercase' }}>
            Шаблоны объектов
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {OBJECT_TEMPLATES.map(template => (
              <button
                key={template.type}
                onClick={() => addObject(template.type)}
                style={{
                  padding: '10px',
                  borderRadius: '6px',
                  border: '1px solid #4a4a6a',
                  backgroundColor: '#2a2a5e',
                  color: '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a3a7e'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#2a2a5e'}
              >
                <span style={{ fontSize: '20px' }}>{template.icon}</span>
                {template.name}
              </button>
            ))}
          </div>
        </div>

        {/* Center - Preview Area */}
        <div style={{
          flex: 1,
          backgroundColor: '#252545',
          display: 'flex',
          flexDirection: 'column',
        }}>
          {/* Preview */}
          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}>
            <div style={{
              width: '400px',
              height: '400px',
              backgroundColor: '#1a1a3a',
              borderRadius: '12px',
              border: '2px solid #4a4a6a',
              display: 'grid',
              gridTemplateColumns: 'repeat(8, 1fr)',
              gridTemplateRows: 'repeat(8, 1fr)',
              gap: '1px',
              padding: '10px',
              position: 'relative',
            }}>
              {/* Grid background */}
              {Array.from({ length: 64 }).map((_, i) => (
                <div key={i} style={{
                  backgroundColor: (Math.floor(i / 8) + i % 8) % 2 === 0 ? '#2a2a4a' : '#222240',
                  borderRadius: '2px',
                }} />
              ))}
              
              {/* Objects preview */}
              <div style={{
                position: 'absolute',
                inset: '10px',
                display: 'flex',
                flexWrap: 'wrap',
                alignContent: 'flex-start',
                gap: '8px',
                padding: '10px',
                pointerEvents: 'none',
              }}>
                {objects.map(obj => (
                  <div
                    key={obj.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedObjectId(obj.id);
                      setActiveTab('properties');
                    }}
                    style={{
                      width: '40px',
                      height: '40px',
                      backgroundColor: obj.color,
                      borderRadius: obj.type === 'piece' || obj.type === 'token' || obj.type === 'dice' ? '50%' : '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '16px',
                      border: selectedObjectId === obj.id ? '3px solid #fff' : '2px solid rgba(255,255,255,0.3)',
                      cursor: 'pointer',
                      pointerEvents: 'auto',
                      boxShadow: selectedObjectId === obj.id ? '0 0 10px rgba(255,255,255,0.5)' : 'none',
                    }}
                  >
                    {OBJECT_TEMPLATES.find(t => t.type === obj.type)?.icon}
                  </div>
                ))}
              </div>
            </div>
            
            {objects.length === 0 && (
              <div style={{
                position: 'absolute',
                color: '#666',
                fontSize: '14px',
                textAlign: 'center',
              }}>
                Добавьте объекты из панели слева
              </div>
            )}
          </div>

          {/* Description */}
          <div style={{ padding: '12px', borderTop: '1px solid #4a4a6a' }}>
            <textarea
              value={gameDescription}
              onChange={e => setGameDescription(e.target.value)}
              placeholder="Описание игры (необязательно)..."
              style={{
                width: '100%',
                height: '60px',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #4a4a6a',
                backgroundColor: '#1a1a3a',
                color: '#fff',
                fontSize: '13px',
                resize: 'none',
              }}
            />
          </div>
        </div>

        {/* Right Panel - Properties */}
        <div style={{
          width: '280px',
          backgroundColor: '#1e1e3e',
          borderLeft: '2px solid #4a4a6a',
          display: 'flex',
          flexDirection: 'column',
        }}>
          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid #4a4a6a' }}>
            <button
              onClick={() => setActiveTab('objects')}
              style={{
                flex: 1,
                padding: '10px',
                border: 'none',
                backgroundColor: activeTab === 'objects' ? '#2a2a5e' : 'transparent',
                color: activeTab === 'objects' ? '#fff' : '#888',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              📦 Объекты ({objects.length})
            </button>
            <button
              onClick={() => setActiveTab('properties')}
              style={{
                flex: 1,
                padding: '10px',
                border: 'none',
                backgroundColor: activeTab === 'properties' ? '#2a2a5e' : 'transparent',
                color: activeTab === 'properties' ? '#fff' : '#888',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              ⚙️ Свойства
            </button>
          </div>

          <div style={{ flex: 1, overflow: 'auto', padding: '12px' }}>
            {activeTab === 'objects' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {objects.length === 0 ? (
                  <div style={{ color: '#666', fontSize: '13px', textAlign: 'center', padding: '20px' }}>
                    Нет объектов
                  </div>
                ) : objects.map(obj => (
                  <div
                    key={obj.id}
                    onClick={() => {
                      setSelectedObjectId(obj.id);
                      setActiveTab('properties');
                    }}
                    style={{
                      padding: '10px',
                      borderRadius: '6px',
                      backgroundColor: selectedObjectId === obj.id ? '#3a3a7e' : '#2a2a4e',
                      border: selectedObjectId === obj.id ? '1px solid #6a6aaa' : '1px solid transparent',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <div style={{
                      width: '30px',
                      height: '30px',
                      backgroundColor: obj.color,
                      borderRadius: obj.type === 'piece' ? '50%' : '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                    }}>
                      {OBJECT_TEMPLATES.find(t => t.type === obj.type)?.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ color: '#fff', fontSize: '13px' }}>{obj.name}</div>
                      <div style={{ color: '#888', fontSize: '11px' }}>
                        {OBJECT_TEMPLATES.find(t => t.type === obj.type)?.name}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteObject(obj.id);
                      }}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        border: 'none',
                        backgroundColor: '#aa4444',
                        color: '#fff',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            ) : selectedObject ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Name */}
                <div>
                  <label style={{ color: '#888', fontSize: '11px', display: 'block', marginBottom: '4px' }}>
                    Название
                  </label>
                  <input
                    type="text"
                    value={selectedObject.name}
                    onChange={e => updateObject(selectedObject.id, { name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '4px',
                      border: '1px solid #4a4a6a',
                      backgroundColor: '#2a2a4e',
                      color: '#fff',
                      fontSize: '13px',
                    }}
                  />
                </div>

                {/* Color */}
                <div>
                  <label style={{ color: '#888', fontSize: '11px', display: 'block', marginBottom: '4px' }}>
                    Цвет
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => updateObject(selectedObject.id, { color })}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '4px',
                          border: selectedObject.color === color ? '2px solid #fff' : '1px solid #4a4a6a',
                          backgroundColor: color,
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Image */}
                <div>
                  <label style={{ color: '#888', fontSize: '11px', display: 'block', marginBottom: '4px' }}>
                    Изображение
                  </label>
                  
                  {/* File upload button */}
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '10px',
                    borderRadius: '6px',
                    backgroundColor: '#3a6abf',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '13px',
                    marginBottom: '8px',
                    transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#4a7acf'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#3a6abf'}
                  >
                    <span>📁</span>
                    <span>Загрузить файл</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          // Check file size (max 2MB)
                          if (file.size > 2 * 1024 * 1024) {
                            alert('Файл слишком большой! Максимум 2MB');
                            return;
                          }
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const dataUrl = event.target?.result as string;
                            updateObject(selectedObject.id, { imageUrl: dataUrl });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      style={{ display: 'none' }}
                    />
                  </label>
                  
                  {/* Or URL */}
                  <div style={{ color: '#666', fontSize: '10px', textAlign: 'center', marginBottom: '4px' }}>
                    или введите URL
                  </div>
                  <input
                    type="text"
                    value={selectedObject.imageUrl?.startsWith('data:') ? '' : (selectedObject.imageUrl || '')}
                    onChange={e => updateObject(selectedObject.id, { imageUrl: e.target.value || undefined })}
                    placeholder="https://..."
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '4px',
                      border: '1px solid #4a4a6a',
                      backgroundColor: '#2a2a4e',
                      color: '#fff',
                      fontSize: '13px',
                    }}
                  />
                  
                  {/* Image preview */}
                  {selectedObject.imageUrl && (
                    <div style={{ marginTop: '8px' }}>
                      <div style={{ color: '#888', fontSize: '10px', marginBottom: '4px' }}>Превью:</div>
                      <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
                        <img 
                          src={selectedObject.imageUrl} 
                          alt="Превью"
                          style={{
                            width: '100%',
                            height: '80px',
                            objectFit: 'contain',
                            backgroundColor: '#2a2a4e',
                            borderRadius: '4px',
                            border: '1px solid #4a4a6a',
                          }}
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                        <button
                          onClick={() => updateObject(selectedObject.id, { imageUrl: undefined })}
                          style={{
                            position: 'absolute',
                            top: '4px',
                            right: '4px',
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            border: 'none',
                            backgroundColor: '#aa4444',
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          ✕
                        </button>
                      </div>
                      <div style={{ color: '#666', fontSize: '10px', marginTop: '4px' }}>
                        {selectedObject.imageUrl.startsWith('data:') ? '📁 Загружено из файла' : '🔗 Загружено по URL'}
                      </div>
                    </div>
                  )}
                </div>

                {/* Scale */}
                <div>
                  <label style={{ color: '#888', fontSize: '11px', display: 'block', marginBottom: '4px' }}>
                    Размер (X, Y, Z)
                  </label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {['X', 'Y', 'Z'].map((axis, i) => (
                      <input
                        key={axis}
                        type="number"
                        step="0.1"
                        min="0.1"
                        value={selectedObject.scale[i]}
                        onChange={e => {
                          const newScale = [...selectedObject.scale] as [number, number, number];
                          newScale[i] = parseFloat(e.target.value) || 0.1;
                          updateObject(selectedObject.id, { scale: newScale });
                        }}
                        style={{
                          flex: 1,
                          padding: '8px',
                          borderRadius: '4px',
                          border: '1px solid #4a4a6a',
                          backgroundColor: '#2a2a4e',
                          color: '#fff',
                          fontSize: '13px',
                          textAlign: 'center',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Shape for pieces/tokens */}
                {(selectedObject.type === 'piece' || selectedObject.type === 'token') && (
                  <div>
                    <label style={{ color: '#888', fontSize: '11px', display: 'block', marginBottom: '4px' }}>
                      Форма
                    </label>
                    <select
                      value={selectedObject.shape || 'circle'}
                      onChange={e => updateObject(selectedObject.id, { shape: e.target.value as any })}
                      style={{
                        width: '100%',
                        padding: '8px',
                        borderRadius: '4px',
                        border: '1px solid #4a4a6a',
                        backgroundColor: '#2a2a4e',
                        color: '#fff',
                        fontSize: '13px',
                      }}
                    >
                      <option value="circle">Круг</option>
                      <option value="square">Квадрат</option>
                      <option value="hexagon">Шестиугольник</option>
                    </select>
                  </div>
                )}

                {/* Sides for dice */}
                {selectedObject.type === 'dice' && (
                  <div>
                    <label style={{ color: '#888', fontSize: '11px', display: 'block', marginBottom: '4px' }}>
                      Количество граней
                    </label>
                    <select
                      value={selectedObject.sides || 6}
                      onChange={e => updateObject(selectedObject.id, { sides: parseInt(e.target.value) })}
                      style={{
                        width: '100%',
                        padding: '8px',
                        borderRadius: '4px',
                        border: '1px solid #4a4a6a',
                        backgroundColor: '#2a2a4e',
                        color: '#fff',
                        fontSize: '13px',
                      }}
                    >
                      <option value={4}>D4 (4 грани)</option>
                      <option value={6}>D6 (6 граней)</option>
                      <option value={8}>D8 (8 граней)</option>
                      <option value={10}>D10 (10 граней)</option>
                      <option value={12}>D12 (12 граней)</option>
                      <option value={20}>D20 (20 граней)</option>
                    </select>
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <button
                    onClick={() => duplicateObject(selectedObject.id)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: '#4a4a8a',
                      color: '#fff',
                      cursor: 'pointer',
                      fontSize: '13px',
                    }}
                  >
                    📋 Копировать
                  </button>
                  <button
                    onClick={() => deleteObject(selectedObject.id)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: '#aa4444',
                      color: '#fff',
                      cursor: 'pointer',
                      fontSize: '13px',
                    }}
                  >
                    🗑️ Удалить
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ color: '#666', fontSize: '13px', textAlign: 'center', padding: '20px' }}>
                Выберите объект для редактирования
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
