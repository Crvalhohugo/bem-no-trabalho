export default function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  size = 'md',
}) {
  const track = size === 'sm' ? 'w-9 h-5' : 'w-12 h-6';
  const thumb = size === 'sm' ? 'w-3 h-3 top-1 left-1' : 'w-4 h-4 top-1 left-1';
  const translate = size === 'sm' ? 'translate-x-4' : 'translate-x-6';

  return (
    <div className="flex items-start justify-between gap-4">
      {(label || description) && (
        <div className="flex-1 min-w-0">
          {label && <p className="font-medium text-gray-800 text-sm">{label}</p>}
          {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
        </div>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => !disabled && onChange(!checked)}
        disabled={disabled}
        className={[
          'relative shrink-0 rounded-full transition-colors duration-200',
          'focus:outline-none focus:ring-2 focus:ring-verde/30',
          track,
          checked ? 'bg-verde' : 'bg-gray-200',
          disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
        ].join(' ')}
      >
        <span
          className={[
            'absolute rounded-full bg-white shadow transition-transform duration-200',
            thumb,
            checked ? translate : 'translate-x-0',
          ].join(' ')}
        />
      </button>
    </div>
  );
}
