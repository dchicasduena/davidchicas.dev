import React, { useLayoutEffect } from 'react';
import { createBrowserRouter, RouterProvider, useLocation } from 'react-router-dom';
import './App.css';

import Footer from './components/Footer';
import Header from './components/Header';
import Home from './components/Home';
import AboutMe from './components/AboutMe';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Blog from './components/Blog';
import CustomCursor from './components/CustomCursor';
import NotFound from './components/dithercn/not-found';
import { MeshGradient } from './components/dithercn/mesh-gradient';
import { DitherPageTransition } from './components/dithercn/page-transition';

const legacyProjectRoutes = {
  '/tfmm': 'project-tfmm',
  '/genrify': 'project-genrify',
  '/cardbinder': 'project-cardbinder',
  '/moreprojects': 'projects',
};

const sectionRoutes = {
  '/about': AboutMe,
  '/projects': Projects,
  '/contact': Contact,
  '/blog': Blog,
};

const HOME_BACKGROUND_PALETTE = [
  '#0A0A0A',
  '#141414',
  'var(--purple)',
];
const PAGE_BACKGROUND_PALETTE = [
  '#0A0A0A',
  '#141414',
  '#141414',
  '#141414',
  '#141414',
];

const Portfolio = () => {
  const { pathname } = useLocation();
  const normalizedPath = pathname.replace(/\/+$/, '').toLowerCase();
  const legacyProjectId = legacyProjectRoutes[normalizedPath];
  const isBlogRoute = normalizedPath === '/blog' || normalizedPath.startsWith('/blog/');
  const Page = legacyProjectId ? Projects : sectionRoutes[normalizedPath] || (isBlogRoute ? Blog : null);
  const blogSlug = normalizedPath.startsWith('/blog/')
    ? normalizedPath.slice('/blog/'.length)
    : undefined;
  const isHome = normalizedPath === '';
  const isProjectsPage = Page === Projects;
  const isPortfolioPath = isHome || Boolean(Page);

  useLayoutEffect(() => {
    const history = window.history;
    if (!('scrollRestoration' in history)) return undefined;

    const previousScrollRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';

    return () => {
      history.scrollRestoration = previousScrollRestoration;
    };
  }, []);

  useLayoutEffect(() => {
    const targetId = legacyProjectId;

    if (targetId) {
      document.getElementById(targetId)?.scrollIntoView?.({ block: 'start' });
    } else {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [isHome, legacyProjectId, normalizedPath]);

  const pageContent = isPortfolioPath
    ? (isHome ? <Home /> : <Page slug={blogSlug} />)
    : <NotFound />;

  return (
    <>
      <div className="page-background-layer" aria-hidden="true">
        <MeshGradient
          blobs={8}
          size={0.3}
          interactive
          clickRipple={isHome}
          palette={isHome ? HOME_BACKGROUND_PALETTE : PAGE_BACKGROUND_PALETTE}
          matrix="bayer8"
          cell={2}
          className="page-background"
        />
      </div>
      <div className={`App${isProjectsPage ? ' App--projects' : ''}${isBlogRoute ? ' App--blog' : ''}`}>
        <Header />
        <div className="page-content">
          <main id="main">
            {pageContent}
            <Footer isContactPage={normalizedPath === '/contact'} />
          </main>
        </div>
      </div>
      <DitherPageTransition routeKey={normalizedPath} />
      <CustomCursor />
    </>
  );
};

const router = createBrowserRouter([
  {
    path: '*',
    element: <Portfolio />,
  },
]);

const App = () => <RouterProvider router={router} />;

export default App;
