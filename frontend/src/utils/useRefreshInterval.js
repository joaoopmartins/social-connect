import { useEffect, useRef } from 'react';

export default function useRefreshInterval(callback, interval = 15000) {
    const callbackRef = useRef(callback);

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    useEffect(() => {
        let active = true;
        let running = false;

        async function refresh() {
            if (
                !active ||
                running ||
                document.visibilityState !== 'visible' ||
                !navigator.onLine
            ) {
                return;
            }

            running = true;

            try {
                await callbackRef.current();
            } catch {
                return;
            } finally {
                running = false;
            }
        }

        const timer = window.setInterval(refresh, interval);

        window.addEventListener('focus', refresh);
        window.addEventListener('online', refresh);
        document.addEventListener('visibilitychange', refresh);

        return () => {
            active = false;
            window.clearInterval(timer);

            window.removeEventListener('focus', refresh);
            window.removeEventListener('online', refresh);
            document.removeEventListener('visibilitychange', refresh);
        };
    }, [interval]);
}