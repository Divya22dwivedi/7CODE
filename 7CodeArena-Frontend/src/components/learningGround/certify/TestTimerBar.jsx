import { useEffect, useState } from 'react';
import { Clock, Send, AlertTriangle } from 'lucide-react';

const formatTime = (totalSeconds) => {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const TestTimerBar = ({
  title,
  expiresAt,
  serverNow,
  tabSwitchCount,
  savingStatus,
  submitting,
  onExpire,
  onSubmitClick,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const serverTime = serverNow ? new Date(serverNow).getTime() : Date.now();
    const offset = serverTime - Date.now();
    return Math.max(0, Math.floor((new Date(expiresAt).getTime() - (Date.now() + offset)) / 1000));
  });

  useEffect(() => {
    if (!expiresAt) return;
    const serverTime = serverNow ? new Date(serverNow).getTime() : Date.now();
    const offset = serverTime - Date.now();
    let expiredTriggered = false;

    const tick = () => {
      const remaining = Math.max(
        0,
        Math.floor((new Date(expiresAt).getTime() - (Date.now() + offset)) / 1000)
      );
      setSecondsLeft(remaining);
      if (remaining === 0 && !expiredTriggered) {
        expiredTriggered = true;
        onExpire();
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, serverNow, onExpire]);

  const isUrgent = secondsLeft <= 300;

  return (
    <header className="sticky top-0 z-30 bg-[#0d1117] border-b border-gray-800 px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-4 text-white">
      <div>
        <span className="text-xs uppercase tracking-wider text-blue-400 font-semibold">
          7CodeArena Certification Assessment
        </span>
        <h1 className="text-lg font-bold text-white leading-tight">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        {savingStatus && (
          <span className="text-xs text-gray-400 hidden sm:inline">{savingStatus}</span>
        )}

        {tabSwitchCount > 0 && (
          <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <AlertTriangle size={13} /> Tab Switches: {tabSwitchCount}
          </span>
        )}

        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-mono font-bold text-sm border ${
            isUrgent
              ? 'bg-red-500/15 text-red-300 border-red-500/40 animate-pulse'
              : 'bg-gray-800 text-emerald-300 border-gray-700'
          }`}
        >
          <Clock size={16} />
          {formatTime(secondsLeft)}
        </div>

        <button
          onClick={onSubmitClick}
          disabled={submitting}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          <Send size={15} />
          {submitting ? 'Submitting...' : 'Finish & Submit'}
        </button>
      </div>
    </header>
  );
};

export default TestTimerBar;
