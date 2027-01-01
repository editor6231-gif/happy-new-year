import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import './PrimaryButton.css';

export type ButtonVariant = 'gold' | 'dark' | 'outline' | 'outline-dark';

interface PrimaryButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  compact?: boolean;
  icon?: ReactNode;
  trailingIcon?: ReactNode;
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  onClick?: () => void;
}

export function PrimaryButton({
  children,
  variant = 'gold',
  compact = false,
  icon,
  trailingIcon,
  className = '',
  disabled = false,
  type = 'button',
  ariaLabel,
  onClick,
}: PrimaryButtonProps) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      whileHover={prefersReduced || disabled ? undefined : { y: -2, scale: 1.025 }}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.965, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={[
        'primary-btn',
        `primary-btn--${variant}`,
        compact ? 'primary-btn--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {icon && <span aria-hidden="true" style={{ display: 'inline-flex' }}>{icon}</span>}
      <span>{children}</span>
      {trailingIcon && (
        <span aria-hidden="true" style={{ display: 'inline-flex' }}>
          {trailingIcon}
        </span>
      )}
    </motion.button>
  );
}
