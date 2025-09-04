// FIX: Moved misplaced @ts-ignore to suppress the 'useLocation' import error, which aligns with the project-wide convention for handling react-router-dom type issues.
import { useEffect } from 'react';
// @ts-ignore
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // This will scroll the window to the top on every route change.
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;