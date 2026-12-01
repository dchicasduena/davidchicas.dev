import React from 'react';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { Divider } from './dithercn/divider';
import { DitherOrb } from './dithercn/dither-orb';

const MORPH_PEAK = 2.5;
const MORPH_OVERSHOOT = 2.65;
const MORPH_RISE_DURATION = 350;
const MORPH_SETTLE_DURATION = 150;
const MORPH_FALL_DURATION = 650;
const easeInOut = (progress) => progress * progress * (3 - 2 * progress);

const AboutMe = () => {
  const morphPulse = React.useRef({ startedAt: null, startMorph: 0, value: 0 });

  const startMorphPulse = () => {
    morphPulse.current = {
      startedAt: performance.now(),
      startMorph: morphPulse.current.value,
      value: morphPulse.current.value,
    };
  };

  const getOrbUniforms = () => {
    const pulse = morphPulse.current;
    if (pulse.startedAt === null) {
      return undefined;
    }

    const elapsed = performance.now() - pulse.startedAt;
    const fallStartsAt = MORPH_RISE_DURATION + MORPH_SETTLE_DURATION;

    if (elapsed >= fallStartsAt + MORPH_FALL_DURATION) {
      pulse.startedAt = null;
      pulse.value = 0;
      return { orbMorph: 0 };
    }

    if (elapsed < MORPH_RISE_DURATION) {
      const progress = easeInOut(elapsed / MORPH_RISE_DURATION);
      pulse.value =
        pulse.startMorph + (MORPH_OVERSHOOT - pulse.startMorph) * progress;
    } else if (elapsed < fallStartsAt) {
      const progress = easeInOut(
        (elapsed - MORPH_RISE_DURATION) / MORPH_SETTLE_DURATION,
      );
      pulse.value = MORPH_OVERSHOOT + (MORPH_PEAK - MORPH_OVERSHOOT) * progress;
    } else {
      const progress = easeInOut((elapsed - fallStartsAt) / MORPH_FALL_DURATION);
      pulse.value = MORPH_PEAK * (1 - progress);
    }

    return { orbMorph: pulse.value };
  };

  return (
    <section id="about" className="text-section about-page">
      <div className="about-layout">
        <div className="about-copy">
          <h2 className="section-title about-title">
            <span>about</span>{' '}
            <span className="about-title-me">me.</span>
          </h2>
          <Card className="legacy-card">
            <CardContent className="legacy-card-content">
              <p className="legacy-paragraph">
                currently working for{' '}
                <a
                  className="inline-text-link"
                  href="https://www.strongdata.ca/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <strong>strong data automation</strong>
                </a> making scaling software better and waste management easier
              </p>
              <p className="legacy-paragraph">
                interested in frontend design and backend development, multimedia programming, and user
                interface design
              </p>
              <Divider
                className="about-divider"
                thickness={2}
                fade={0.2}
                fill="solid"
              />
              <p className="legacy-paragraph">
                <Badge variant="ghost" className="legacy-badge">
                  <strong>languages &amp; tools:</strong>
                </Badge>{' '}
                react, node.js, express, javascript, python, c, c++, c#,
                java, ruby, git, mongodb, sql,
                pandas, vite and .net architecture
              </p>
            </CardContent>
          </Card>
        </div>
        <DitherOrb
          className="about-dither-orb"
          color="--purple"
          highlight="color-mix(in oklch, var(--purple) 30%, #fff)"
          background="transparent"
          size={0.3}
          morph={0}
          glow={0.1}
          matrix="bayer8"
          cell={2}
          onClick={startMorphPulse}
          getUniforms={getOrbUniforms}
        />
      </div>
    </section>
  );
};

export default AboutMe;
