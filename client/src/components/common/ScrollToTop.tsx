import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * React Router doesn't reset scroll position on navigation (it's an SPA, the
 * browser has no page load to reset it). Without this, clicking a nav link or
 * button while scrolled down on the previous page leaves the new page scrolled
 * down too. Mounted once at the router root; fires on every pathname change.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
