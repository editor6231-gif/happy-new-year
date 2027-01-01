import { SCENES, TOTAL_SCENES } from '../../config/scenes';
import './ProgressIndicator.css';

interface ProgressIndicatorProps {
  currentIndex: number;
  variant: 'light' | 'dark';
  onSelectScene?: (index: number) => void;
  disabled?: boolean;
}

export function ProgressIndicator({
  currentIndex,
  variant,
  onSelectScene,
  disabled = false,
}: ProgressIndicatorProps) {
  const code = SCENES[currentIndex]?.code ?? '01';
  const total = String(TOTAL_SCENES).padStart(2, '0');

  return (
    <nav className="progress-wrap" aria-label="Scene progress">
      <div className="progress-dots">
        {SCENES.map((scene) => {
          const isActive = scene.index === currentIndex;
          const isVisited = scene.index < currentIndex;
          return (
            <button
              key={scene.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectScene?.(scene.index)}
              aria-label={`Go to scene ${scene.code}: ${scene.label}`}
              aria-current={isActive ? 'step' : undefined}
              className={[
                'progress-dot',
                `progress-dot--${variant}`,
                isActive ? 'is-active' : '',
                isVisited ? 'is-visited' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            />
          );
        })}
      </div>

      <span className={`progress-pill progress-pill--${variant}`} aria-live="polite">
        {code} / {total}
      </span>
    </nav>
  );
}
