import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

export type AppRoute = '/' | '/historial';

function normalizeRoute(pathname: string): AppRoute {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/historial') {
    return '/historial';
  }
  return '/';
}

function getPageTitle(route: AppRoute): string {
  return route === '/historial'
    ? 'Archivo Postal del Polo Norte — El Buzón de Santa'
    : 'El Buzón de Santa — Escribe tu carta al Polo Norte';
}

function focusRouteHeading(): void {
  window.requestAnimationFrame(() => {
    const heading = document.getElementById('page-heading');
    heading?.focus({ preventScroll: true });
  });
}

export function useRoute() {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizeRoute(window.location.pathname),
  );

  useEffect(() => {
    document.title = getPageTitle(route);
  }, [route]);

  useEffect(() => {
    const currentNormalized = normalizeRoute(window.location.pathname);
    if (window.location.pathname !== currentNormalized) {
      window.history.replaceState(null, '', currentNormalized);
    }

    const handlePopState = () => {
      const next = normalizeRoute(window.location.pathname);
      setRoute(next);
      focusRouteHeading();
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigate = useCallback(
    (target: AppRoute) => {
      if (target === route) {
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
        });
        return;
      }

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;

      const applyRouteChange = () => {
        window.history.pushState(null, '', target);
        flushSync(() => {
          setRoute(target);
        });
        window.scrollTo({ top: 0, behavior: 'auto' });
      };

      if (
        !prefersReducedMotion &&
        typeof document.startViewTransition === 'function'
      ) {
        const transition = document.startViewTransition(applyRouteChange);
        void transition.finished.finally(focusRouteHeading);
      } else {
        applyRouteChange();
        focusRouteHeading();
      }
    },
    [route],
  );

  return { route, navigate };
}
