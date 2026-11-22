import React, { useLayoutEffect } from 'react';
import { BrowserRouter as Router, useLocation } from 'react-router-dom';
import './App.css';

import Footer from './components/Footer';
import Header from './components/Header';
import Home from './components/Home';
import AboutMe from './components/AboutMe';
import Projects from './components/Projects';
import Contact from './components/Contact';
import { ButtonLink } from './components/ui/button';
import { MeshGradient } from './components/dithercn/mesh-gradient';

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
};

const Portfolio = () => {
  const { pathname } = useLocation();
  const normalizedPath = pathname.replace(/\/+$/, '').toLowerCase();
  const legacyProjectId = legacyProjectRoutes[normalizedPath];
  const Page = legacyProjectId ? Projects : sectionRoutes[normalizedPath];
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
    } else if (isHome) {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [isHome, legacyProjectId]);

  const pageContent = isPortfolioPath
    ? (isHome ? <Home /> : <Page />)
    : (
      <div className="not-found-content">
        <h1>Sorry something went wrong</h1>
        <p className="project-links">
          <ButtonLink className="legacy-link" href="/">
            GO BACK
          </ButtonLink>
        </p>
      </div>
    );

  return (
    <div className={`App${isProjectsPage ? ' App--projects' : ''}`}>
      <MeshGradient
        blobs={4}
        size={0.3}
        palette={['#0A0A0A', '#141414', '#141414', '#141414', '#141414']}
        matrix="bayer8"
        cell={2}
        className="page-background"
      />
      <Header />
      <div className="page-content">
        <main id="main">
          {pageContent}
          <Footer />
        </main>
      </div>
    </div>
  );
};

const App = () => (
  <Router>
    <Portfolio />
  </Router>
);

export default App;
