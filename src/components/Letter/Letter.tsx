import { motion } from 'framer-motion';
import { Flower2, Sparkles } from 'lucide-react';
import { content, hasText } from '../../config/content';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import './Letter.css';

export function Letter() {
  const prefersReduced = usePrefersReducedMotion();

  const hasRecipient = hasText(content.recipientName);
  const hasGreeting = hasText(content.personalGreeting);
  const hasLetter = hasText(content.personalLetter);
  const hasSignature = hasText(content.personalSignature);

  const headerMeta = hasRecipient
    ? `For ${content.recipientName} — New Year 2027`
    : 'New Year 2027';

  const paragraphs = hasLetter
    ? content.personalLetter
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="letter-outer">
      <motion.article
        className="letter-sheet texture-stationery"
        initial={prefersReduced ? false : { opacity: 0, y: 34, rotateX: -28, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
      >
        <div className="letter-inner-frame">
          <div className="letter-crease" aria-hidden="true" />
          <span className="letter-corner letter-corner--tl" aria-hidden="true">·</span>
          <span className="letter-corner letter-corner--tr" aria-hidden="true">·</span>
          <span className="letter-corner letter-corner--bl" aria-hidden="true">·</span>
          <span className="letter-corner letter-corner--br" aria-hidden="true">·</span>

          {/* Header */}
          <motion.div
            className="letter-header"
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="letter-meta">{headerMeta}</span>
            <span className="letter-icon-badge" aria-hidden="true">
              <Flower2 size={18} strokeWidth={1.6} />
            </span>
          </motion.div>

          {/* Body Area */}
          <motion.div
            className="letter-body"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
          >
            {hasGreeting && <p className="letter-greeting">{content.personalGreeting}</p>}

            {hasLetter ? (
              <div className="letter-paragraphs">
                {paragraphs.map((para, idx) => (
                  <p key={idx} className="letter-paragraph">
                    {para}
                  </p>
                ))}
              </div>
            ) : (
              <div className="letter-quiet-lines" aria-hidden="true">
                <span className="letter-quiet-line" />
                <span className="letter-quiet-line" />
                <span className="letter-quiet-line" />
                <span className="letter-quiet-line" style={{ width: '76%' }} />
              </div>
            )}
          </motion.div>

          {/* Signature Area (appears last) */}
          <motion.div
            className="letter-footer"
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            {hasSignature ? (
              <p className="letter-signature">{content.personalSignature}</p>
            ) : (
              <span className="letter-signature-rule" aria-hidden="true" />
            )}

            <span className="letter-seal-mark" aria-hidden="true">
              <Sparkles size={14} strokeWidth={1.7} />
            </span>
          </motion.div>
        </div>
      </motion.article>
    </div>
  );
}
