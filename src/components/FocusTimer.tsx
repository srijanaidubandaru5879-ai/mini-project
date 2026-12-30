import { useEffect, useState } from 'react';
import { Coffee, Flame, Pause, Play, RotateCcw, Sparkles, Timer } from 'lucide-react';
import { useToast } from '../context/ToastContext';

type TimerMode = 'focus' | 'short' | 'long';

const MODE_CONFIG: Record<TimerMode, { label: string; seconds: number; pill: string }> = {
  focus: { label: '25m Focus', seconds: 25 * 60, pill: 'Pomodoro' },
  short: { label: '5m Break', seconds: 5 * 60, pill: 'Short Break' },
  long: { label: '15m Long', seconds: 15 * 60, pill: 'Long Break' },
};

const RING_RADIUS = 72;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
  } catch {
    // Ignore audio errors if browser blocks autoplay.
  }
}

interface FocusTimerProps {
  storageKeyPrefix: string;
  onFocusComplete?: () => void;
}

export function FocusTimer({ storageKeyPrefix, onFocusComplete }: FocusTimerProps) {
  const { showToast } = useToast();
  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(MODE_CONFIG.focus.seconds);
  const [running, setRunning] = useState<boolean>(false);

  const sessionsKey = `${storageKeyPrefix}_sessions_${new Date().toISOString().split('T')[0]}`;
  const [sessionsDone, setSessionsDone] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(sessionsKey);
      return saved ? Math.max(0, Number(saved) || 0) : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    if (!running) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playGentleChime();
          if (mode === 'focus') {
            setSessionsDone((count) => {
              const next = count + 1;
              try {
                window.localStorage.setItem(sessionsKey, String(next));
              } catch {
                // Ignore storage errors.
              }
              return next;
            });
            showToast('Focus session complete! Take a quick break.', 'success');
            onFocusComplete?.();
          } else {
            showToast('Break finished! Ready to focus again.', 'info');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running, mode, sessionsKey, showToast, onFocusComplete]);

  const switchMode = (nextMode: TimerMode) => {
    setRunning(false);
    setMode(nextMode);
    setSecondsLeft(MODE_CONFIG[nextMode].seconds);
  };

  const resetTimer = () => {
    setRunning(false);
    setSecondsLeft(MODE_CONFIG[mode].seconds);
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');
  const total = MODE_CONFIG[mode].seconds;
  const fraction = (total - secondsLeft) / total;
  const dashOffset = RING_CIRCUMFERENCE * (1 - fraction);

  return (
    <section className="card timer-card" aria-label="Study Focus Timer">
      <div className="card-header">
        <div className="card-title-row">
          {mode === 'focus' ? <Timer size={18} /> : <Coffee size={18} />}
          <h2>Focus Timer</h2>
        </div>
        <span className={`pill ${mode === 'focus' ? 'pill-blue' : 'pill-green'}`}>
          {MODE_CONFIG[mode].pill}
        </span>
      </div>

      <div className="timer-modes three" role="tablist" aria-label="Timer mode">
        {(Object.keys(MODE_CONFIG) as TimerMode[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            className={`mode-btn ${mode === key ? 'active' : ''}`}
            onClick={() => switchMode(key)}
          >
            {MODE_CONFIG[key].label}
          </button>
        ))}
      </div>

      <div className="timer-ring-wrap">
        <svg className="timer-ring" viewBox="0 0 176 176" aria-hidden="true">
          <circle
            className="timer-ring-bg"
            cx="88"
            cy="88"
            r={RING_RADIUS}
            strokeWidth="10"
          />
          <circle
            className={`timer-ring-progress ${mode !== 'focus' ? 'is-break' : ''}`}
            cx="88"
            cy="88"
            r={RING_RADIUS}
            strokeWidth="10"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="timer-ring-center" aria-live="polite">
          <span className="timer-display">
            {minutes}:{seconds}
          </span>
          <span className="timer-sublabel">
            {running ? 'Stay focused' : secondsLeft === 0 ? 'Finished!' : 'Ready'}
          </span>
        </div>
      </div>

      <div className="timer-controls">
        <button
          type="button"
          className="btn btn-primary btn-glow"
          onClick={() => {
            if (secondsLeft === 0) resetTimer();
            setRunning((r) => !r);
          }}
        >
          {running ? <Pause size={16} /> : <Play size={16} />}
          <span>{running ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start'}</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={resetTimer}
          aria-label="Reset timer"
        >
          <RotateCcw size={16} />
          <span>Reset</span>
        </button>
      </div>

      <div className="session-counter">
        <span>
          <Flame size={14} className="flame-icon" /> Today&apos;s focus sessions:
        </span>
        <strong>
          {sessionsDone} <Sparkles size={13} />
        </strong>
      </div>
    </section>
  );
}
