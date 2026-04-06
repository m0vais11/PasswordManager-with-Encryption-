import { useEffect, useRef } from 'react';

const AUTO_LOCK_MS  = 15 * 60 * 1000; // 15 minutes
const WARNING_MS    = 14 * 60 * 1000; // warn at 14 min
const CHECK_INTERVAL = 10_000;         // check every 10 s

export function useAutoLock(
  isAuthenticated: boolean,
  onLock: () => void,
  onWarn: (secondsLeft: number) => void,
) {
  const lastActivity = useRef(Date.now());
  const warned       = useRef(false);

  useEffect(() => {
    if (!isAuthenticated) return;

    const updateActivity = () => {
      lastActivity.current = Date.now();
      warned.current = false;
    };

    window.addEventListener('mousemove', updateActivity, { passive: true });
    window.addEventListener('keydown',   updateActivity, { passive: true });
    window.addEventListener('click',     updateActivity, { passive: true });
    window.addEventListener('touchstart',updateActivity, { passive: true });

    const timer = setInterval(() => {
      const idle = Date.now() - lastActivity.current;

      if (idle >= AUTO_LOCK_MS) {
        onLock();
      } else if (idle >= WARNING_MS && !warned.current) {
        warned.current = true;
        onWarn(Math.ceil((AUTO_LOCK_MS - idle) / 1000));
      }
    }, CHECK_INTERVAL);

    return () => {
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('keydown',   updateActivity);
      window.removeEventListener('click',     updateActivity);
      window.removeEventListener('touchstart',updateActivity);
      clearInterval(timer);
    };
  }, [isAuthenticated, onLock, onWarn]);
}
