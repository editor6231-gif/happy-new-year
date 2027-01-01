import './AmbientBackdrop.css';

interface AmbientBackdropProps {
  variant?: 'default' | 'soft' | 'wishes' | 'note';
}

export function AmbientBackdrop({ variant = 'default' }: AmbientBackdropProps) {
  const variantClass = variant === 'default' ? '' : `ambient-backdrop--${variant}`;

  return (
    <div className={`ambient-backdrop ${variantClass}`} aria-hidden="true">
      <div className="ambient-orb ambient-orb--violet" />
      <div className="ambient-orb ambient-orb--icy" />
      <div className="ambient-orb ambient-orb--coral" />
      <div className="ambient-orb ambient-orb--lavender" />
      <div className="ambient-sheen" />
    </div>
  );
}
