import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { SHADOW_ART } from '../data/assets';
import { useShadow } from '../store/ShadowContext';
import { playTone } from '../utils/audio';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

interface Entity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: 'shard' | 'wraith' | 'gold';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export const ShadowGameView: React.FC = () => {
  const { state, recordGameRun, updateSettings } = useShadow();
  const lang = state.settings.language;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<GameState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [floor, setFloor] = useState(1);
  const [hp, setHp] = useState(3);
  const [dashReady, setDashReady] = useState(true);

  const simRef = useRef({
    px: 400,
    py: 260,
    dashTimer: 0,
    dashCd: 0,
    invuln: 0,
    score: 0,
    floor: 1,
    hp: 3,
    spawnTimer: 0,
    shardTimer: 0,
    entities: [] as Entity[],
    particles: [] as Particle[],
    keys: new Set<string>(),
    touchVec: { x: 0, y: 0 },
  });

  const resetRun = useCallback(() => {
    simRef.current = {
      px: 400,
      py: 260,
      dashTimer: 0,
      dashCd: 0,
      invuln: 0.8,
      score: 0,
      floor: 1,
      hp: 3,
      spawnTimer: 0.5,
      shardTimer: 0.2,
      entities: [],
      particles: [],
      keys: new Set<string>(),
      touchVec: { x: 0, y: 0 },
    };
    setScore(0);
    setFloor(1);
    setHp(3);
    setDashReady(true);
    setPhase('PLAYING');
  }, []);

  const triggerDash = useCallback(() => {
    const s = simRef.current;
    if (s.dashCd > 0) return;
    s.dashTimer = 0.22;
    s.dashCd = 1.6;
    s.invuln = Math.max(s.invuln, 0.28);
    setDashReady(false);
    playTone('pickup', state.settings.soundEnabled);
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      s.particles.push({
        x: s.px,
        y: s.py,
        vx: Math.cos(a) * 140,
        vy: Math.sin(a) * 140,
        life: 0.35,
        color: '#9d82ff',
      });
    }
  }, [state.settings.soundEnabled]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key) && phase === 'PLAYING') {
        e.preventDefault();
      }
      simRef.current.keys.add(e.key.toLowerCase());
      if (e.key === ' ' && phase === 'PLAYING') triggerDash();
      if (e.key.toLowerCase() === 'p' && (phase === 'PLAYING' || phase === 'PAUSED')) {
        setPhase((p) => (p === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
      }
    };
    const onUp = (e: KeyboardEvent) => simRef.current.keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [phase, triggerDash]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 800;
    const H = 500;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = simRef.current;

      // Update cooldowns
      if (s.dashTimer > 0) s.dashTimer -= dt;
      if (s.dashCd > 0) {
        s.dashCd -= dt;
        if (s.dashCd <= 0) setDashReady(true);
      }
      if (s.invuln > 0) s.invuln -= dt;

      // Input vector
      let ix = s.touchVec.x;
      let iy = s.touchVec.y;
      if (s.keys.has('w') || s.keys.has('arrowup')) iy -= 1;
      if (s.keys.has('s') || s.keys.has('arrowdown')) iy += 1;
      if (s.keys.has('a') || s.keys.has('arrowleft')) ix -= 1;
      if (s.keys.has('d') || s.keys.has('arrowright')) ix += 1;
      const len = Math.hypot(ix, iy);
      if (len > 1) { ix /= len; iy /= len; }

      const speed = s.dashTimer > 0 ? 520 : 250;
      s.px = Math.max(22, Math.min(W - 22, s.px + ix * speed * dt));
      s.py = Math.max(22, Math.min(H - 22, s.py + iy * speed * dt));

      // Spawn shards
      s.shardTimer -= dt;
      if (s.shardTimer <= 0 && s.entities.filter((e) => e.kind !== 'wraith').length < 6) {
        s.shardTimer = 1.4;
        s.entities.push({
          x: 40 + Math.random() * (W - 80),
          y: 40 + Math.random() * (H - 80),
          vx: 0,
          vy: 0,
          r: 10,
          kind: Math.random() > 0.72 ? 'gold' : 'shard',
        });
      }

      // Spawn wraiths
      s.spawnTimer -= dt;
      const maxWraiths = Math.min(12, 3 + s.floor);
      if (s.spawnTimer <= 0 && s.entities.filter((e) => e.kind === 'wraith').length < maxWraiths) {
        s.spawnTimer = Math.max(0.75, 2.0 - s.floor * 0.12);
        const edge = Math.floor(Math.random() * 4);
        const sx = edge === 0 ? 15 : edge === 1 ? W - 15 : Math.random() * W;
        const sy = edge === 2 ? 15 : edge === 3 ? H - 15 : Math.random() * H;
        s.entities.push({ x: sx, y: sy, vx: 0, vy: 0, r: 14, kind: 'wraith' });
      }

      // Update entities
      const nextEntities: Entity[] = [];
      let died = false;
      for (const ent of s.entities) {
        if (ent.kind === 'wraith') {
          const dx = s.px - ent.x;
          const dy = s.py - ent.y;
          const d = Math.hypot(dx, dy) || 1;
          const wSpeed = 88 + s.floor * 13;
          ent.x += (dx / d) * wSpeed * dt;
          ent.y += (dy / d) * wSpeed * dt;

          if (d < ent.r + 14 && s.invuln <= 0) {
            s.hp -= 1;
            s.invuln = 1.1;
            setHp(s.hp);
            playTone('hit', state.settings.soundEnabled);
            for (let i = 0; i < 14; i++) {
              const a = Math.random() * Math.PI * 2;
              s.particles.push({ x: s.px, y: s.py, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, life: 0.4, color: '#d94662' });
            }
            if (s.hp <= 0) {
              died = true;
            }
            continue;
          }
        } else {
          const d = Math.hypot(s.px - ent.x, s.py - ent.y);
          if (d < ent.r + 18) {
            const pts = ent.kind === 'gold' ? 50 : 25;
            s.score += pts;
            const nextFloor = 1 + Math.floor(s.score / 200);
            if (nextFloor !== s.floor) {
              s.floor = nextFloor;
              setFloor(nextFloor);
            }
            setScore(s.score);
            playTone('pickup', state.settings.soundEnabled);
            for (let i = 0; i < 10; i++) {
              const a = Math.random() * Math.PI * 2;
              s.particles.push({
                x: ent.x,
                y: ent.y,
                vx: Math.cos(a) * 110,
                vy: Math.sin(a) * 110,
                life: 0.35,
                color: ent.kind === 'gold' ? '#d4a84b' : '#7c5cff',
              });
            }
            continue;
          }
        }
        nextEntities.push(ent);
      }
      s.entities = nextEntities;

      // Update particles
      s.particles = s.particles
        .map((p) => ({ ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt, life: p.life - dt }))
        .filter((p) => p.life > 0);

      // Draw Arena
      ctx.fillStyle = '#070710';
      ctx.fillRect(0, 0, W, H);

      // Subtle stone floor grid
      ctx.strokeStyle = 'rgba(148,138,194,0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= W; gx += 50) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = 0; gy <= H; gy += 50) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      // Draw entities
      for (const ent of s.entities) {
        if (ent.kind === 'wraith') {
          ctx.fillStyle = 'rgba(217,70,98,0.28)';
          ctx.beginPath(); ctx.arc(ent.x, ent.y, ent.r + 6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#d94662';
          ctx.beginPath();
          ctx.moveTo(ent.x, ent.y - ent.r);
          ctx.lineTo(ent.x + ent.r, ent.y);
          ctx.lineTo(ent.x, ent.y + ent.r);
          ctx.lineTo(ent.x - ent.r, ent.y);
          ctx.closePath(); ctx.fill();
        } else {
          ctx.fillStyle = ent.kind === 'gold' ? '#d4a84b' : '#7c5cff';
          ctx.beginPath(); ctx.arc(ent.x, ent.y, ent.r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      // Draw particles
      for (const p of s.particles) {
        ctx.globalAlpha = Math.max(0, p.life * 2.5);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Draw player shadow knight
      ctx.save();
      ctx.translate(s.px, s.py);
      if (s.invuln > 0 && Math.floor(s.invuln * 12) % 2 === 0) ctx.globalAlpha = 0.55;
      ctx.fillStyle = 'rgba(124,92,255,0.32)';
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ebe9f2';
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(13, 8);
      ctx.lineTo(0, 14);
      ctx.lineTo(-13, 8);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7c5cff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      if (died) {
        playTone('gameover', state.settings.soundEnabled);
        recordGameRun(s.score, s.floor);
        setPhase('GAME_OVER');
        return;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, recordGameRun, state.settings.soundEnabled]);

  const setTouchDir = (x: number, y: number) => {
    simRef.current.touchVec = { x, y };
  };

  return (
    <div className="space-y-4">
      {/* Compact Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4 tabular-nums font-mono-num">
          <span>{lang === 'ar' ? 'النقاط:' : 'Score:'} <strong>{score}</strong></span>
          <span>{lang === 'ar' ? 'الطابق:' : 'Floor:'} <strong>{floor}</strong></span>
          <span className="text-rose-400">HP: {'♥'.repeat(Math.max(0, hp))}</span>
          <span className="text-[#d4a84b]">{lang === 'ar' ? 'الأفضل:' : 'Best:'} {state.gameHighScore}</span>
        </div>
        <div className="flex items-center gap-2">
          {phase === 'PLAYING' && (
            <button onClick={() => setPhase('PAUSED')} className="p-2 border border-[var(--shadow-border)] rounded-lg">
              <Pause className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => updateSettings({ soundEnabled: !state.settings.soundEnabled })}
            className="p-2 border border-[var(--shadow-border)] rounded-lg"
            aria-label="Toggle audio"
          >
            {state.settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Playfield Stage */}
      <div className="relative w-full aspect-[16/10] max-h-[540px] rounded-2xl overflow-hidden border border-[var(--shadow-border-strong)] bg-[#070710]">
        <canvas ref={canvasRef} width={800} height={500} className="w-full h-full block" />

        {phase === 'TITLE_MENU' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <img src={SHADOW_ART.bloodMoonDuel} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-black/55" />
            <div className="relative z-10 space-y-5">
              {/* Bespoke inline SVG crest title */}
              <svg viewBox="0 0 360 80" className="w-72 sm:w-96 mx-auto" aria-label="Shadow Dungeon">
                <path d="M180 6 L195 24 L180 42 L165 24 Z" fill="none" stroke="#d4a84b" strokeWidth="2.5" />
                <text x="180" y="66" textAnchor="middle" fill="#ebe9f2" fontFamily="Cinzel, serif" fontSize="28" fontWeight="700" letterSpacing="4">
                  SHADOW DUNGEON
                </text>
              </svg>
              <p className="text-xs text-white/75 max-w-sm mx-auto">
                {lang === 'ar'
                  ? 'اجمع شظايا الظل والذهب وتفادَ أطياف القمر الدموي. تحرّك بـ WASD أو الأسهم واندفع بـ Space.'
                  : 'Collect shards & gold, dodge crimson wraiths. Move with WASD/Arrows, Dash with Space.'}
              </p>
              <button
                onClick={resetRun}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[var(--shadow-accent)] text-white font-semibold hover:opacity-90"
              >
                <Play className="w-5 h-5" />
                <span>{lang === 'ar' ? 'ابدأ الغارة' : 'Start Raid'}</span>
              </button>
            </div>
          </div>
        )}

        {phase === 'PAUSED' && (
          <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-4">
            <div className="font-display text-2xl font-bold text-white">{lang === 'ar' ? 'إيقاف مؤقت' : 'PAUSED'}</div>
            <div className="flex gap-3">
              <button onClick={() => setPhase('PLAYING')} className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[var(--shadow-accent)] text-white">
                {lang === 'ar' ? 'متابعة' : 'Resume'}
              </button>
              <button onClick={resetRun} className="px-5 py-2.5 text-sm rounded-xl border border-white/25 text-white">
                {lang === 'ar' ? 'إعادة' : 'Restart'}
              </button>
            </div>
          </div>
        )}

        {phase === 'GAME_OVER' && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-4 text-center p-6">
            <div className="font-display text-3xl font-bold text-white">
              {lang === 'ar' ? 'انتهت الغارة' : 'RAID ENDED'}
            </div>
            <div className="text-sm text-[#d4a84b] font-mono-num">
              {score} pts · Floor {floor} · +{Math.max(20, Math.min(250, Math.round(score / 4)))} XP
            </div>
            <button
              onClick={resetRun}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-xl bg-[var(--shadow-accent)] text-white"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{lang === 'ar' ? 'جولة جديدة' : 'Play Again'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Touch Controls for Android */}
      {phase === 'PLAYING' && (
        <div className="flex items-center justify-between gap-4 sm:hidden select-none">
          <div className="grid grid-cols-3 gap-1.5 w-36">
            <div />
            <button onPointerDown={() => setTouchDir(0, -1)} onPointerUp={() => setTouchDir(0, 0)} onPointerLeave={() => setTouchDir(0, 0)} className="h-11 bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-lg">▲</button>
            <div />
            <button onPointerDown={() => setTouchDir(-1, 0)} onPointerUp={() => setTouchDir(0, 0)} onPointerLeave={() => setTouchDir(0, 0)} className="h-11 bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-lg">◀</button>
            <button onPointerDown={() => setTouchDir(0, 1)} onPointerUp={() => setTouchDir(0, 0)} onPointerLeave={() => setTouchDir(0, 0)} className="h-11 bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-lg">▼</button>
            <button onPointerDown={() => setTouchDir(1, 0)} onPointerUp={() => setTouchDir(0, 0)} onPointerLeave={() => setTouchDir(0, 0)} className="h-11 bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-lg">▶</button>
          </div>
          <button
            onPointerDown={triggerDash}
            disabled={!dashReady}
            className="h-16 px-6 rounded-2xl bg-[var(--shadow-accent)] text-white text-sm font-bold disabled:opacity-40"
          >
            {lang === 'ar' ? 'اندفاع' : 'DASH'}
          </button>
        </div>
      )}
    </div>
  );
};
