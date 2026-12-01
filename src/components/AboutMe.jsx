import React from 'react';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { Divider } from './dithercn/divider';

const AboutMe = () => {
  return (
    <section id="about" className="text-section about-page">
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
    </section>
  );
};

export default AboutMe;
