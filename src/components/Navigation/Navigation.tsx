import { ArrowLeft } from 'lucide-react';
import { ProgressIndicator } from '../ProgressIndicator/ProgressIndicator';
import './Navigation.css';

interface NavigationProps {
  currentIndex: number;
  variant: 'light' | 'dark';
  showBack?: boolean;
  brandLabel?: string;
  onBack?: () => void;
  onSelectScene?: (index: number) => void;
  disabled?: boolean;
}

export function Navigation({
  currentIndex,
  variant,
  showBack = false,
  brandLabel = 'New Year 2027',
  onBack,
  onSelectScene,
  disabled = false,
}: NavigationProps) {
  return (
    <header className="scene-header">
      {showBack && onBack ? (
        <button
          type="button"
          className={`back-btn back-btn--${variant}`}
          onClick={onBack}
          disabled={disabled}
          aria-label="Go back to previous scene"
        >
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          <span>Back</span>
        </button>
      ) : (
        <span className={`scene-brand scene-brand--${variant}`}>{brandLabel}</span>
      )}

      <ProgressIndicator
        currentIndex={currentIndex}
        variant={variant}
        onSelectScene={onSelectScene}
        disabled={disabled}
      />
    </header>
  );
}
