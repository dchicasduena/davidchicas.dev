import React, { useEffect, useRef, useState } from 'react';
import ScrambleText from './dithercn/scramble-text';

const EMAIL_ADDRESS = 'contact@davidchicas.me';
const COPY_FEEDBACK_DURATION = 1600;

const ContactContent = () => {
  const [scrambleRun, setScrambleRun] = useState(0);
  const [isCopyHintVisible, setIsCopyHintVisible] = useState(false);
  const [isCopyFeedbackVisible, setIsCopyFeedbackVisible] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const copyStatusTimeoutRef = useRef(null);
  const isCopyHintVisibleRef = useRef(false);

  useEffect(() => () => window.clearTimeout(copyStatusTimeoutRef.current), []);

  const clearCopyStatusTimeout = () => {
    window.clearTimeout(copyStatusTimeoutRef.current);
    copyStatusTimeoutRef.current = null;
  };

  const showScramble = (event) => {
    if (event.pointerType !== 'touch') {
      isCopyHintVisibleRef.current = true;
      clearCopyStatusTimeout();
      setCopyStatus('');
      setIsCopyFeedbackVisible(false);
      setScrambleRun((run) => run + 1);
      setIsCopyHintVisible(true);
    }
  };

  const hideCopyHint = (event) => {
    if (event.pointerType !== 'touch') {
      isCopyHintVisibleRef.current = false;
      setIsCopyHintVisible(false);
    }
  };

  const copyEmail = async () => {
    clearCopyStatusTimeout();
    setCopyStatus('');
    setIsCopyFeedbackVisible(false);
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopyStatus('copied');
    } catch (error) {
      console.error('Failed to copy contact email to clipboard.', error);
      setCopyStatus('error');
    }

    setIsCopyFeedbackVisible(true);
    copyStatusTimeoutRef.current = window.setTimeout(() => {
      setIsCopyFeedbackVisible(false);
      if (isCopyHintVisibleRef.current) {
        setCopyStatus('');
      }
      copyStatusTimeoutRef.current = null;
    }, COPY_FEEDBACK_DURATION);
  };

  const showKeyboardHint = (event) => {
    if (event.currentTarget.matches(':focus-visible')) {
      isCopyHintVisibleRef.current = true;
      clearCopyStatusTimeout();
      setCopyStatus('');
      setIsCopyFeedbackVisible(false);
      setScrambleRun((run) => run + 1);
      setIsCopyHintVisible(true);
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
            onPointerEnter={showScramble}
            onPointerLeave={hideCopyHint}
            onFocus={showKeyboardHint}
            onBlur={() => {
              isCopyHintVisibleRef.current = false;
              setIsCopyHintVisible(false);
            }}
          >
            {scrambleRun > 0
              ? <ScrambleText key={scrambleRun} caret="none">{EMAIL_ADDRESS}</ScrambleText>
              : EMAIL_ADDRESS}
          </button>
          <span
            className="contact-copy-feedback"
            data-visible={isCopyHintVisible || isCopyFeedbackVisible}
            data-copied={copyStatus === 'copied'}
            role="status"
            aria-live="polite"
            aria-atomic="true"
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
            <span className="contact-copy-status-text">
              {copyStatus === 'copied'
                ? 'Email copied to clipboard'
                : copyStatus === 'error' ? 'Unable to copy email' : ''}
            </span>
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
