import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Resets the scroll position whenever the route's path changes.
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null;
}

export default ScrollToTop;
