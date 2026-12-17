import { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updateTetrisScore } from '../services/api';

const COLS = 10;
const ROWS = 20;
const BLOCK = 28;
const COLORS = [null, '#c5a059', '#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#f39c12', '#1abc9c'];

const SHAPES = [
  [],
  [[1, 1, 1, 1]],                           // I
  [[1, 1], [1, 1]],                         // O
  [[0, 1, 0], [1, 1, 1]],                   // T
  [[1, 0, 0], [1, 1, 1]],                   // L
  [[0, 0, 1], [1, 1, 1]],                   // J
  [[0, 1, 1], [1, 1, 0]],                   // S
  [[1, 1, 0], [0, 1, 1]],                   // Z
];

function emptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

function randomPiece() {
  const type = 1 + Math.floor(Math.random() * 7);
  return {
    type,
    shape: SHAPES[type].map((row) => [...row]),
    x: Math.floor(COLS / 2) - 1,
    y: 0,
  };
}

function Tetris() {
  const canvasRef = useRef(null);
  const [board, setBoard] = useState(emptyBoard);
  const [piece, setPiece] = useState(randomPiece);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState('');
  const { user, updateUser } = useAuth();
  const scoreRef = useRef(0);
  const boardRef = useRef(board);
  const pieceRef = useRef(piece);

  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { boardRef.current = board; }, [board]);
  useEffect(() => { pieceRef.current = piece; }, [piece]);

  const collides = useCallback((p, b) => {
    for (let y = 0; y < p.shape.length; y++) {
      for (let x = 0; x < p.shape[y].length; x++) {
        if (!p.shape[y][x]) continue;
        const ny = p.y + y;
        const nx = p.x + x;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && b[ny][nx]) return true;
      }
    }
    return false;
  }, []);

  const merge = useCallback((p, b) => {
    const next = b.map((row) => [...row]);
    p.shape.forEach((row, y) => {
      row.forEach((val, x) => {
        if (val && p.y + y >= 0) {
          next[p.y + y][p.x + x] = p.type;
        }
      });
    });
    return next;
  }, []);

  const clearLines = useCallback((b) => {
    let cleared = 0;
    const next = b.filter((row) => {
      if (row.every((cell) => cell !== 0)) {
        cleared++;
        return false;
      }
      return true;
    });
    while (next.length < ROWS) next.unshift(Array(COLS).fill(0));
    return { board: next, cleared };
  }, []);

  const drop = useCallback(() => {
    if (gameOver || !playing) return;
    const p = { ...pieceRef.current, y: pieceRef.current.y + 1 };
    if (!collides(p, boardRef.current)) {
      setPiece(p);
      return;
    }
    // lock
    let newBoard = merge(pieceRef.current, boardRef.current);
    const { board: clearedBoard, cleared } = clearLines(newBoard);
    if (cleared > 0) {
      const points = [0, 100, 300, 500, 800][cleared] || 800;
      setScore((s) => s + points);
    }
    setBoard(clearedBoard);
    const next = randomPiece();
    if (collides(next, clearedBoard)) {
      setGameOver(true);
      setPlaying(false);
      // save score
      if (user) {
        updateTetrisScore(user.id, scoreRef.current)
          .then((res) => {
            if (res.data.user) updateUser(res.data.user);
            if (res.data.freeCutAwarded) {
              setMessage('¡Llegaste a 10.000 puntos! Ganaste 1 corte gratis 🎉');
            }
          })
          .catch(console.error);
      }
    } else {
      setPiece(next);
    }
  }, [gameOver, playing, collides, merge, clearLines, user, updateUser]);

  // game loop
  useEffect(() => {
    if (!playing || gameOver) return;
    const id = setInterval(drop, 500);
    return () => clearInterval(id);
  }, [playing, gameOver, drop]);

  // draw
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0c0c0e';
    ctx.fillRect(0, 0, COLS * BLOCK, ROWS * BLOCK);

    // board
    board.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell) {
          ctx.fillStyle = COLORS[cell];
          ctx.fillRect(x * BLOCK + 1, y * BLOCK + 1, BLOCK - 2, BLOCK - 2);
        }
      });
    });

    // current piece
    if (piece && !gameOver) {
      piece.shape.forEach((row, y) => {
        row.forEach((val, x) => {
          if (val) {
            ctx.fillStyle = COLORS[piece.type];
            ctx.fillRect(
              (piece.x + x) * BLOCK + 1,
              (piece.y + y) * BLOCK + 1,
              BLOCK - 2,
              BLOCK - 2
            );
          }
        });
      });
    }

    // grid
    ctx.strokeStyle = '#1c1c20';
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * BLOCK, 0);
      ctx.lineTo(x * BLOCK, ROWS * BLOCK);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * BLOCK);
      ctx.lineTo(COLS * BLOCK, y * BLOCK);
      ctx.stroke();
    }
  }, [board, piece, gameOver]);

  // keyboard
  useEffect(() => {
    const handler = (e) => {
      if (!playing || gameOver) return;
      const p = pieceRef.current;
      if (e.key === 'ArrowLeft') {
        const next = { ...p, x: p.x - 1 };
        if (!collides(next, boardRef.current)) setPiece(next);
      } else if (e.key === 'ArrowRight') {
        const next = { ...p, x: p.x + 1 };
        if (!collides(next, boardRef.current)) setPiece(next);
      } else if (e.key === 'ArrowDown') {
        drop();
      } else if (e.key === 'ArrowUp') {
        const rotated = p.shape[0].map((_, i) => p.shape.map((row) => row[i]).reverse());
        const next = { ...p, shape: rotated };
        if (!collides(next, boardRef.current)) setPiece(next);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [playing, gameOver, collides, drop]);

  const startGame = () => {
    setBoard(emptyBoard());
    setPiece(randomPiece());
    setScore(0);
    setGameOver(false);
    setPlaying(true);
    setMessage('');
  };

  return (
    <div className="container py-5">
      <h1 className="section-title">Tetris – Gana un corte gratis</h1>
      <p className="text-secondary mb-4">
        Llega a <strong style={{ color: '#c5a059' }}>10.000 puntos</strong> y ganas 1 corte gratis.
        Usa las flechas: ← → mover · ↑ rotar · ↓ bajar rápido.
        {user ? (
          <span> Estás jugando como <strong>{user.name}</strong>.</span>
        ) : (
          <span> <Link to="/login" style={{ color: '#c5a059' }}>Inicia sesión</Link> para guardar tu progreso y reclamar el corte.</span>
        )}
      </p>

      {message && <div className="alert alert-success">{message}</div>}

      <div className="row g-4 align-items-start">
        <div className="col-auto">
          <canvas
            ref={canvasRef}
            width={COLS * BLOCK}
            height={ROWS * BLOCK}
            style={{ border: '2px solid #c5a059', borderRadius: 8, background: '#0c0c0e' }}
          />
        </div>
        <div className="col">
          <div className="admin-card">
            <h3 style={{ color: '#c5a059' }}>Puntaje</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 700, margin: 0 }}>{score}</p>
            <p className="text-secondary mt-2">
              Meta: 10.000 pts
              {user && (
                <> · Mejor: {user.bestTetrisScore || 0} · Cortes gratis: {user.freeCuts || 0}</>
              )}
            </p>
            {gameOver && (
              <p className="text-danger mt-2">Game Over</p>
            )}
            <button className="btn btn-gold mt-3" onClick={startGame}>
              {playing ? 'Reiniciar' : 'Jugar'}
            </button>
            {!user && (
              <p className="text-secondary mt-3 small">
                Sin cuenta el puntaje no se guarda. <Link to="/login" style={{ color: '#c5a059' }}>Regístrate</Link>.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Tetris;
