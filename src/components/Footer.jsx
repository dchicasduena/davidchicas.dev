import React, { useRef, useState } from 'react';
import { ButtonLink } from './ui/button';

const HEX_COLOR_PATTERN = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;
const ACCENT_PROPERTIES = ['--purple', '--primary', '--ring', '--dither-color-purple'];

const FooterAccent = () => {
  const [color, setColor] = useState(() => {
    const currentColor = document.documentElement.style.getPropertyValue('--purple').trim();
    return HEX_COLOR_PATTERN.test(currentColor) ? currentColor.toLowerCase() : '#7386d5';
  });
  const editorRef = useRef(null);

  const updateAccent = () => {
    const editor = editorRef.current;
    if (!editor) {
      return;
    }

    const input = editor.textContent.trim();
    if (!HEX_COLOR_PATTERN.test(input)) {
      editor.textContent = color;
      return;
    }

    const nextColor = input.toLowerCase();
    ACCENT_PROPERTIES.forEach((property) => {
      document.documentElement.style.setProperty(property, nextColor);
    });
    setColor(nextColor);
    editor.textContent = nextColor;
    window.dispatchEvent(new Event('accent-color-change'));
  };

  const selectColor = (event) => {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(event.currentTarget);
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  const pastePlainText = (event) => {
    event.preventDefault();
    const selection = window.getSelection();
    if (!selection?.rangeCount) {
      return;
    }

    const range = selection.getRangeAt(0);
    if (!event.currentTarget.contains(range.commonAncestorContainer)) {
      return;
    }

    range.deleteContents();
    const text = document.createTextNode(event.clipboardData.getData('text/plain'));
    range.insertNode(text);
    range.setStartAfter(text);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.blur();
    } else if (event.key === 'Escape') {
      event.currentTarget.textContent = color;
      event.currentTarget.blur();
    }
  };

  return (
    <span className="footer-accent-picker">
      /{' '}
      <span
        ref={editorRef}
        className="footer-accent-input"
        contentEditable="true"
        role="textbox"
        aria-label="Accent color hex code"
        aria-multiline="false"
        spellCheck="false"
        suppressContentEditableWarning
        onFocus={selectColor}
        onBlur={updateAccent}
        onKeyDown={handleKeyDown}
        onPaste={pastePlainText}
      >
        {color}
      </span>
    </span>
  );
};

const Footer = ({ isContactPage = false }) => (
  <footer className="footer" role="contentinfo">
    <div className="footer-content">
      <nav className="social-links" aria-label="External links">
        {!isContactPage && (
          <>
            <ButtonLink className="legacy-link"
              href="https://ca.linkedin.com/in/davidchicas"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="footer-link-label">linkedin</span>
              <span className="footer-link-indicator" aria-hidden="true">↗</span>
            </ButtonLink>
            <ButtonLink className="legacy-link"
              href="https://github.com/dchicasduena"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="footer-link-label">github</span>
              <span className="footer-link-indicator" aria-hidden="true">↗</span>
            </ButtonLink>
          </>
        )}
        <ButtonLink className="legacy-link"
          href="https://davidchicas.dev/assets/resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="footer-link-label">resume</span>
          <span className="footer-link-indicator" aria-hidden="true">↗</span>
        </ButtonLink>
      </nav>
      <FooterAccent />
    </div>
  </footer>
);

export default Footer;
