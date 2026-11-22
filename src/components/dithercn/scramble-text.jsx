import { useLayoutEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/lib/dither/motion';

const CHARACTER_DURATION = 520;
const CHARACTER_STAGGER = 34;
const GLYPH_RATE = 20;

const ScrambleText = ({ children, className = '', caret = 'none' }) => {
  const text = String(children);
  const prefersReducedMotion = usePrefersReducedMotion();
  const previousText = useRef(null);
  const [animation, setAnimation] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const characters = Array.from(text);
  const previousCharacters = animation?.from === null
    ? []
    : Array.from(animation?.from ?? '');
  const glyphs = Array.from(new Set(characters.filter((character) => !/\s/.test(character))));
  const glyphPool = glyphs.length ? glyphs : ['x'];
  const animationOrder = new Map();
  let nextChangedOrder = 0;

  if (animation) {
    characters.forEach((character, index) => {
      if (/\s/.test(character)) {
        return;
      }

      const hasPreviousText = animation.from !== null;
      const isUnchanged = hasPreviousText && previousCharacters[index] === character;

      if (!isUnchanged) {
        animationOrder.set(index, nextChangedOrder);
        nextChangedOrder += 1;
      }
    });
  }

  let lastCharacterIndex = -1;
  characters.forEach((character, index) => {
    if (!/\s/.test(character)) {
      lastCharacterIndex = index;
    }
  });

  let caretIndex = -1;
  if (caret === 'running' || caret === 'always') {
    animationOrder.forEach((order, index) => {
      const characterElapsed = elapsed - order * CHARACTER_STAGGER;
      if (characterElapsed >= 0 && characterElapsed < CHARACTER_DURATION) {
        caretIndex = index;
      }
    });

    if (caret === 'always' && caretIndex === -1) {
      caretIndex = lastCharacterIndex;
    }
  }

  const caretClassName = `scramble-caret${
    caret === 'always' && !animation ? ' is-blinking' : ''
  }`;

  const renderCharacter = (character, index) => {
    const hasPreviousText = animation && animation.from !== null;
    const isUnchanged = hasPreviousText && previousCharacters[index] === character;
    const order = animationOrder.get(index) ?? -1;
    const shouldAnimate = order !== -1 && !isUnchanged;
    let displayedCharacter = character;
    let settled = true;

    if (shouldAnimate) {
      const characterElapsed = elapsed - order * CHARACTER_STAGGER;

      if (characterElapsed < 0) {
        displayedCharacter = previousCharacters[index] ?? '';
        settled = false;
      } else if (characterElapsed < CHARACTER_DURATION) {
        const glyphFrame = Math.floor(characterElapsed / (1000 / GLYPH_RATE));
        const glyphIndex = (glyphFrame + index * 7) % glyphPool.length;
        displayedCharacter = glyphPool[glyphIndex];
        settled = false;
      }
    }

    return (
      <span className="scramble-slot" key={`${index}-${character}`}>
        <span className={`scramble-final${settled ? '' : ' is-hidden'}`}>
          {character}
        </span>
        {!settled && (
          <span className="scramble-glyph" aria-hidden="true">
            {displayedCharacter}
          </span>
        )}
        {caretIndex === index && (
          <span className={caretClassName} aria-hidden="true" />
        )}
      </span>
    );
  };

  let textIndex = 0;
  const segments = text.split(/(\s+)/).map((segment, segmentIndex) => {
    if (!segment) {
      return null;
    }

    const segmentCharacters = Array.from(segment);
    if (segmentCharacters.every((character) => /\s/.test(character))) {
      textIndex += segmentCharacters.length;
      return segment;
    }

    const word = segmentCharacters.map((character) => {
      const index = textIndex;
      textIndex += 1;
      return renderCharacter(character, index);
    });

    return (
      <span className="scramble-word" key={`word-${segmentIndex}`}>
        {word}
      </span>
    );
  });

  useLayoutEffect(() => {
    const from = previousText.current;
    previousText.current = text;

    if (prefersReducedMotion) {
      setAnimation(null);
      setElapsed(0);
      return undefined;
    }

    const fromCharacters = from === null ? [] : Array.from(from);
    const changedCharacters = characters.filter(
      (character, index) => !/\s/.test(character) && fromCharacters[index] !== character,
    );

    if (!changedCharacters.length) {
      setAnimation(null);
      setElapsed(0);
      return undefined;
    }

    const startedAt = Date.now();
    const duration = CHARACTER_DURATION + CHARACTER_STAGGER * (changedCharacters.length - 1);
    const nextAnimation = { from, startedAt };
    setAnimation(nextAnimation);
    setElapsed(0);

    let timer;
    const update = () => {
      const nextElapsed = Date.now() - startedAt;
      setElapsed(nextElapsed);

      if (nextElapsed >= duration) {
        setAnimation(null);
        return;
      }

      timer = window.setTimeout(update, 1000 / GLYPH_RATE);
    };

    timer = window.setTimeout(update, 1000 / GLYPH_RATE);
    return () => window.clearTimeout(timer);
  }, [text, prefersReducedMotion]);

  return (
    <span className={`scramble-text ${className}`.trim()} data-mode="glyphs">
      {segments}
    </span>
  );
};

export default ScrambleText;
