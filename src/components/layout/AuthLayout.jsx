import { Link } from 'react-router-dom';

// SVG inspirado no logo — círculo menta com raios alternados (teal + coral)
function LogoMark({ size = 52 }) {
  const cx = size / 2;
  const innerR = size * 0.21;
  const outerR = size * 0.40;
  const centerR = size * 0.12;
  const rayCount = 8;

  const rays = Array.from({ length: rayCount }, (_, i) => {
    const angle = (i * (360 / rayCount) - 90) * (Math.PI / 180);
    return {
      x1: cx + innerR * Math.cos(angle),
      y1: cx + innerR * Math.sin(angle),
      x2: cx + outerR * Math.cos(angle),
      y2: cx + outerR * Math.sin(angle),
      color: i % 2 === 0 ? '#1E6D5B' : '#E88B78',
    };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <circle cx={cx} cy={cx} r={size / 2 - 1.5} fill="#A2D0CB" stroke="#1E6D5B" strokeWidth="2" />
      {rays.map((r, i) => (
        <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2}
          stroke={r.color} strokeWidth="2.2" strokeLinecap="round" />
      ))}
      <circle cx={cx} cy={cx} r={centerR} fill="#E88B78" />
    </svg>
  );
}

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-creme flex flex-col items-center justify-center px-4 py-12">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-3 mb-8 group">
        <LogoMark size={52} />
        <div className="leading-tight">
          <p className="font-script text-verde text-2xl leading-none">Bem no</p>
          <p className="font-script text-verde text-2xl leading-none">Trabalho</p>
        </div>
      </Link>

      {/* Card */}
      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-menta-light p-8">
        {title && <h1 className="text-2xl font-bold text-verde mb-1">{title}</h1>}
        {subtitle && <p className="text-sm text-gray-500 mb-7">{subtitle}</p>}
        {children}
      </div>

      {/* Footer sutil */}
      <p className="mt-6 text-xs text-gray-400">
        Informação, prevenção e acolhimento.
      </p>
    </div>
  );
}
