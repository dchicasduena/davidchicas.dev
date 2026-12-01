import React, { useEffect, useRef, useState } from 'react';
import ScrambleText from './dithercn/scramble-text';

const EMAIL_ADDRESS = 'contact@davidchicas.dev';
const COPY_FEEDBACK_DURATION = 1600;

const ContactContent = () => {
  const [isCopyControlActive, setIsCopyControlActive] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const copyStatusTimeoutRef = useRef(null);

  useEffect(() => () => window.clearTimeout(copyStatusTimeoutRef.current), []);

  const clearCopyStatusTimeout = () => {
    window.clearTimeout(copyStatusTimeoutRef.current);
    copyStatusTimeoutRef.current = null;
  };

  const activateCopyControl = (event) => {
    if (event.pointerType !== 'touch') {
      setIsCopyControlActive(true);
    }
  };

  const deactivateCopyControl = (event) => {
    if (event.pointerType !== 'touch') {
      setIsCopyControlActive(false);
    }
  };

  const copyEmail = async () => {
    clearCopyStatusTimeout();
    setCopyStatus('');
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopyStatus('copied');
    } catch (error) {
      console.error('Failed to copy contact email to clipboard.', error);
      setCopyStatus('error');
    }

    copyStatusTimeoutRef.current = window.setTimeout(() => {
      setCopyStatus('');
      copyStatusTimeoutRef.current = null;
    }, COPY_FEEDBACK_DURATION);
  };

  const activateKeyboardCopyControl = (event) => {
    if (event.currentTarget.matches(':focus-visible')) {
      setIsCopyControlActive(true);
    }
  };

  return (
    <section id="contact" className="text-section contact-page">
      <br />
      <br />
      <div className="contact-email-row">
        <div className="contact-email-line">
          <button
            className="contact-link"
            type="button"
            aria-label={`Copy ${EMAIL_ADDRESS} to clipboard`}
            onClick={copyEmail}
            onPointerEnter={activateCopyControl}
            onPointerLeave={deactivateCopyControl}
            onFocus={activateKeyboardCopyControl}
            onBlur={() => setIsCopyControlActive(false)}
          >
            <ScrambleText caret="none">{EMAIL_ADDRESS}</ScrambleText>
          </button>
          <button
            className="contact-copy-feedback"
            type="button"
            aria-label="Copy email address"
            data-active={isCopyControlActive}
            data-copied={copyStatus === 'copied'}
            onClick={copyEmail}
            onPointerEnter={activateCopyControl}
            onPointerLeave={deactivateCopyControl}
            onFocus={() => setIsCopyControlActive(true)}
            onBlur={() => setIsCopyControlActive(false)}
          >
            <span className="contact-copy-icon contact-copy-icon--copy" aria-hidden="true">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                height="24px"
                width="24px"
                fill="currentColor"
                focusable="false"
              >
                <path d="M9,18q-0.82,0-1.41-0.59T7,16V4Q7,3.17 7.59,2.59T9,2h9q0.82,0 1.41,0.59T20,4V16q0,0.82-0.59,1.41T18,18H9Zm0-2h9V4H9V16ZM5,22q-0.83,0-1.41-0.59T3,20V6H5V20H16v2H5Zm4-6V4V16Z" />
              </svg>
            </span>
            <span className="contact-copy-icon contact-copy-icon--copied" aria-hidden="true">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                height="24px"
                width="24px"
                fill="currentColor"
                focusable="false"
              >
                <path d="M9.55,18l-5.7-5.7l1.43-1.42l4.28,4.28l9.18-9.18L20.15,7.4L9.55,18Z" />
              </svg>
            </span>
          </button>
          <span
            className="contact-copy-status-text"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {copyStatus === 'copied'
              ? 'Email copied to clipboard'
              : copyStatus === 'error' ? 'Unable to copy email' : ''}
          </span>
        </div>
        <nav className="contact-social-links" aria-label="Social profiles">
          <a
            href="https://ca.linkedin.com/in/davidchicas"
            target="_blank"
            rel="noopener noreferrer"
          >
            linkedin <sup className="link-indicator" aria-hidden="true">↗</sup>
          </a>
          <a
            href="https://github.com/dchicasduena"
            target="_blank"
            rel="noopener noreferrer"
          >
            github <sup className="link-indicator" aria-hidden="true">↗</sup>
          </a>
        </nav>
      </div>
      <div className="contact-callout">
        <p className="contact-callout-signature" aria-hidden="true">
          get in touch.
        </p>
      </div>
    </section>
  );
};

const Contact = () => <ContactContent />;

export default Contact;
