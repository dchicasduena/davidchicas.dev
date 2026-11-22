import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '@/lib/dither/motion';
import ScrambleText from './dithercn/scramble-text';

const TITLES = ['software developer', 'frontend\ndesigner', 'bad movie\nlover'];
const ROLE_RESERVE = TITLES.reduce(
  (longest, title) => (title.length > longest.length ? title : longest),
  '',
);
const TITLE_ROTATION_INTERVAL = 30000;

const Home = () => {
  const [titleIndex, setTitleIndex] = useState(0);
  const prefersReducedMotion = usePrefersReducedMotion();
  const title = TITLES[titleIndex];

  useEffect(() => {
    if (prefersReducedMotion) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setTitleIndex((index) => (index + 1) % TITLES.length);
    }, TITLE_ROTATION_INTERVAL);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  return (
    <section className="introduction" aria-labelledby="page-title">
      <h1
        id="page-title"
        className="introduction-title"
        aria-label={`david chicas ${title}`}
      >
        <span className="introduction-name-group" aria-hidden="true">
          <span className="introduction-name introduction-name-first">david</span>
          <span className="introduction-name introduction-name-last">chicas</span>
        </span>
        <span className="introduction-role-group" aria-hidden="true">
          <span className="introduction-role-reserve">{ROLE_RESERVE}</span>
          <ScrambleText className="introduction-role-current" caret="always">
            {title}
          </ScrambleText>
        </span>
      </h1>
      <p className="intro-detail">
        based out of st. john's, newfoundland, i like creating cool websites and focusing on the little details. you can find more about me, my projects, and ways to get in touch here.
      </p>
    </section>
  );
};

export default Home;
