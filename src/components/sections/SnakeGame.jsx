import React, { useRef, useEffect, useState, useCallback } from 'react';
import { playMenuSelect, playConfirm } from '../../utils/SoundManager';
import './SnakeGame.css';

const GRID_SIZE = 20;
const CELL_SIZE = 16;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE; // 320px
const INITIAL_SPEED = 150; // ms per tick
const SPEED_INCREMENT = 3; // ms faster per food eaten
const MIN_SPEED = 60;

const DIRECTION = {
  UP:    { x: 0, y: -1 },
  DOWN:  { x: 0, y: 1 },
  LEFT:  { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

// Colors
const COLOR_BG = '#0a0a0a';
const COLOR_GRID = '#111';
const COLOR_SNAKE_HEAD = '#a8e063';
const COLOR_SNAKE_BODY = '#56ab2f';
const COLOR_SNAKE_OUTLINE = '#2d5016';
const COLOR_FOOD = '#f1e066';
const COLOR_FOOD_GLOW = 'rgba(241, 224, 102, 0.4)';

function getInitialSnake() {
  const mid = Math.floor(GRID_SIZE / 2);
  return [
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
    { x: mid - 2, y: mid },
  ];
}

function spawnFood(snake) {
  const occupied = new Set(snake.map(s => `${s.x},${s.y}`));
  const free = [];
  for (let x = 0; x < GRID_SIZE; x++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  return free[Math.floor(Math.random() * free.length)];
}

// Synthesized game sounds using Web Audio API
function playEat() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.12, now);
    master.connect(ctx.destination);

    // Ascending arpeggio — 3 quick notes
    [523, 659, 784].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);
      g.gain.setValueAtTime(0.5, now + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.05 + 0.08);
      osc.connect(g).connect(master);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.1);
    });
  } catch (e) { /* silent fail */ }
}

function playGameOver() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.15, now);
    master.connect(ctx.destination);

    // Descending sad tones
    [400, 350, 280, 200].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + i * 0.15);
      g.gain.setValueAtTime(0.6, now + i * 0.15);
      g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.15 + 0.2);
      osc.connect(g).connect(master);
      osc.start(now + i * 0.15);
      osc.stop(now + i * 0.15 + 0.25);
    });
  } catch (e) { /* silent fail */ }
}

const SnakeGame = () => {
  const canvasRef = useRef(null);
  const gameLoopRef = useRef(null);
  const directionRef = useRef(DIRECTION.RIGHT);
  const nextDirectionRef = useRef(DIRECTION.RIGHT);

  const [gameState, setGameState] = useState('title'); // 'title' | 'playing' | 'gameover'
  const [score, setScore] = useState(0);
  const [hiScore, setHiScore] = useState(() => {
    return parseInt(localStorage.getItem('snake_hiscore') || '0', 10);
  });

  const snakeRef = useRef(getInitialSnake());
  const foodRef = useRef(spawnFood(getInitialSnake()));
  const scoreRef = useRef(0);
  const speedRef = useRef(INITIAL_SPEED);

  // Draw the game
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = COLOR_BG;
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Grid lines
    ctx.strokeStyle = COLOR_GRID;
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }

    // Food with glow
    const food = foodRef.current;
    if (food) {
      ctx.shadowColor = COLOR_FOOD_GLOW;
      ctx.shadowBlur = 10;
      ctx.fillStyle = COLOR_FOOD;
      ctx.fillRect(food.x * CELL_SIZE + 2, food.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
      ctx.shadowBlur = 0;

      // Diamond shape sparkle
      ctx.fillStyle = '#fff';
      const cx = food.x * CELL_SIZE + CELL_SIZE / 2;
      const cy = food.y * CELL_SIZE + CELL_SIZE / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 3);
      ctx.lineTo(cx + 2, cy);
      ctx.lineTo(cx, cy + 3);
      ctx.lineTo(cx - 2, cy);
      ctx.closePath();
      ctx.fill();
    }

    // Snake
    const snake = snakeRef.current;
    snake.forEach((seg, i) => {
      const isHead = i === 0;
      ctx.fillStyle = isHead ? COLOR_SNAKE_HEAD : COLOR_SNAKE_BODY;
      ctx.fillRect(seg.x * CELL_SIZE + 1, seg.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);

      // Pixel border
      ctx.strokeStyle = COLOR_SNAKE_OUTLINE;
      ctx.lineWidth = 1;
      ctx.strokeRect(seg.x * CELL_SIZE + 1, seg.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);

      // Eyes on head
      if (isHead) {
        ctx.fillStyle = '#000';
        const dir = directionRef.current;
        const ex = seg.x * CELL_SIZE + CELL_SIZE / 2;
        const ey = seg.y * CELL_SIZE + CELL_SIZE / 2;
        if (dir === DIRECTION.RIGHT) {
          ctx.fillRect(ex + 2, ey - 4, 3, 3);
          ctx.fillRect(ex + 2, ey + 1, 3, 3);
        } else if (dir === DIRECTION.LEFT) {
          ctx.fillRect(ex - 5, ey - 4, 3, 3);
          ctx.fillRect(ex - 5, ey + 1, 3, 3);
        } else if (dir === DIRECTION.UP) {
          ctx.fillRect(ex - 4, ey - 5, 3, 3);
          ctx.fillRect(ex + 1, ey - 5, 3, 3);
        } else {
          ctx.fillRect(ex - 4, ey + 2, 3, 3);
          ctx.fillRect(ex + 1, ey + 2, 3, 3);
        }
      }
    });
  }, []);

  // Game tick
  const tick = useCallback(() => {
    const snake = [...snakeRef.current];
    const dir = nextDirectionRef.current;
    directionRef.current = dir;

    const head = { ...snake[0] };
    head.x += dir.x;
    head.y += dir.y;

    // Wrap around edges
    if (head.x < 0) head.x = GRID_SIZE - 1;
    if (head.x >= GRID_SIZE) head.x = 0;
    if (head.y < 0) head.y = GRID_SIZE - 1;
    if (head.y >= GRID_SIZE) head.y = 0;

    // Self collision
    if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
      playGameOver();
      setGameState('gameover');

      // Update hi-score
      const currentScore = scoreRef.current;
      setHiScore(prev => {
        const newHi = Math.max(prev, currentScore);
        localStorage.setItem('snake_hiscore', String(newHi));
        return newHi;
      });
      return;
    }

    snake.unshift(head);

    // Eat food
    const food = foodRef.current;
    if (food && head.x === food.x && head.y === food.y) {
      playEat();
      scoreRef.current += 100;
      setScore(scoreRef.current);
      foodRef.current = spawnFood(snake);
      // Speed up
      speedRef.current = Math.max(MIN_SPEED, speedRef.current - SPEED_INCREMENT);
    } else {
      snake.pop();
    }

    snakeRef.current = snake;
    draw();

    // Schedule next tick
    gameLoopRef.current = setTimeout(tick, speedRef.current);
  }, [draw]);

  // Start/restart
  const startGame = useCallback(() => {
    playMenuSelect();
    clearTimeout(gameLoopRef.current);

    snakeRef.current = getInitialSnake();
    foodRef.current = spawnFood(getInitialSnake());
    directionRef.current = DIRECTION.RIGHT;
    nextDirectionRef.current = DIRECTION.RIGHT;
    scoreRef.current = 0;
    speedRef.current = INITIAL_SPEED;
    setScore(0);
    setGameState('playing');

    draw();
    gameLoopRef.current = setTimeout(tick, speedRef.current);
  }, [draw, tick]);

  // Keyboard controls
  useEffect(() => {
    const handleKey = (e) => {
      // Prevent page scroll when playing
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (gameState === 'title' || gameState === 'gameover') {
        if (e.key === ' ') startGame();
        return;
      }

      const current = directionRef.current;
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W':
          if (current !== DIRECTION.DOWN) nextDirectionRef.current = DIRECTION.UP;
          break;
        case 'ArrowDown': case 's': case 'S':
          if (current !== DIRECTION.UP) nextDirectionRef.current = DIRECTION.DOWN;
          break;
        case 'ArrowLeft': case 'a': case 'A':
          if (current !== DIRECTION.RIGHT) nextDirectionRef.current = DIRECTION.LEFT;
          break;
        case 'ArrowRight': case 'd': case 'D':
          if (current !== DIRECTION.LEFT) nextDirectionRef.current = DIRECTION.RIGHT;
          break;
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [gameState, startGame]);

  // Draw title/gameover overlays
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    if (gameState === 'title') {
      // Draw empty grid first
      draw();

      // Dark overlay
      ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      // Title
      ctx.fillStyle = COLOR_FOOD;
      ctx.font = '20px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SNAKE', CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 30);

      ctx.fillStyle = COLOR_SNAKE_HEAD;
      ctx.font = '8px "Press Start 2P", monospace';
      ctx.fillText('.EXE', CANVAS_SIZE / 2 + 55, CANVAS_SIZE / 2 - 30);

      // Press start blink handled by CSS overlay
    }

    if (gameState === 'gameover') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      ctx.fillStyle = '#ff4444';
      ctx.font = '14px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 20);

      ctx.fillStyle = COLOR_FOOD;
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.fillText(`SCORE: ${String(scoreRef.current).padStart(5, '0')}`, CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 10);
    }
  }, [gameState, draw]);

  // Cleanup
  useEffect(() => {
    return () => clearTimeout(gameLoopRef.current);
  }, []);

  // D-pad handler
  const handleDpad = (dir) => {
    if (gameState !== 'playing') return;
    const current = directionRef.current;
    if (dir === 'UP' && current !== DIRECTION.DOWN) nextDirectionRef.current = DIRECTION.UP;
    if (dir === 'DOWN' && current !== DIRECTION.UP) nextDirectionRef.current = DIRECTION.DOWN;
    if (dir === 'LEFT' && current !== DIRECTION.RIGHT) nextDirectionRef.current = DIRECTION.LEFT;
    if (dir === 'RIGHT' && current !== DIRECTION.LEFT) nextDirectionRef.current = DIRECTION.RIGHT;
  };

  return (
    <div className="snake-game-wrapper">
      <div className="snake-screen">
        <div className="snake-hud">
          <span>SCORE: {String(score).padStart(5, '0')}</span>
          <span>HI: {String(hiScore).padStart(5, '0')}</span>
        </div>

        <div className="snake-canvas-container">
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="snake-canvas"
          />
          <div className="scanline-overlay" />

          {(gameState === 'title' || gameState === 'gameover') && (
            <div className="snake-overlay" onClick={startGame}>
              <span className="blink-text press-start-text">
                {gameState === 'title' ? '▶ PRESS SPACE TO START' : '▶ PRESS SPACE TO RETRY'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Mobile D-Pad */}
      <div className="dpad-container">
        <div className="dpad-row">
          <button className="dpad-btn" onPointerDown={() => handleDpad('UP')}>▲</button>
        </div>
        <div className="dpad-row">
          <button className="dpad-btn" onPointerDown={() => handleDpad('LEFT')}>◀</button>
          <button className="dpad-btn dpad-center" onPointerDown={gameState !== 'playing' ? startGame : undefined}>
            {gameState === 'playing' ? '●' : '▶'}
          </button>
          <button className="dpad-btn" onPointerDown={() => handleDpad('RIGHT')}>▶</button>
        </div>
        <div className="dpad-row">
          <button className="dpad-btn" onPointerDown={() => handleDpad('DOWN')}>▼</button>
        </div>
      </div>

      <div className="snake-controls-hint">
        <p>CONTROLS: WASD / ARROW KEYS</p>
      </div>
    </div>
  );
};

export default SnakeGame;
