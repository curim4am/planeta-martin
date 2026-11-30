import { useEffect, useState } from 'react';
import type { Route } from '../data/worlds';

const ROUTES: Route[] = ['domov', 'galaxia', 'atelier', 'dielna', 'karty', 'veza', 'expedicie', 'mostik', 'rodic'];

function parse(): Route {
  const h = location.hash.replace(/^#/, '') as Route;
  return ROUTES.includes(h) ? h : 'domov';
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(parse);
  useEffect(() => {
    const on = () => { setRoute(parse()); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export function go(route: Route) {
  if (route === 'domov') {
    if (location.hash) location.hash = '';
    else window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else location.hash = route;
}
