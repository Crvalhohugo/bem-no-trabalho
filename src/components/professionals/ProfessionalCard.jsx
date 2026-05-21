import { useNavigate } from 'react-router-dom';
import { getInitials } from '../../utils/helpers';

function CouncilBadge({ council }) {
  if (!council) return null;
  return (
    <span className="inline-flex items-center px-2 py-0.5 bg-menta-xlight text-verde text-xs font-semibold rounded-lg">
      {council}
    </span>
  );
}

export default function ProfessionalCard({ professional }) {
  const navigate = useNavigate();
  const canContact = professional.allowDirectContact === true;

  return (
    <div className="bg-white rounded-2xl border border-menta-light p-5 flex flex-col gap-4 hover:shadow-sm transition-shadow">
      {/* ── Cabeçalho: avatar + nome + credenciais ── */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-full bg-verde flex items-center justify-center text-white font-bold text-lg shrink-0">
          {getInitials(professional.displayName)}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-bold text-gray-800 leading-snug">{professional.displayName}</h2>

          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <CouncilBadge council={professional.council} />
            {professional.specialty && (
              <span className="text-xs text-gray-500">{professional.specialty}</span>
            )}
          </div>

          {professional.registration && (
            <p className="text-xs text-gray-400 mt-0.5">
              Registro: {professional.registration}
            </p>
          )}
        </div>
      </div>

      {/* ── Bio ── */}
      {professional.bio && (
        <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
          {professional.bio}
        </p>
      )}

      {/* ── Ação de contato ── */}
      {canContact ? (
        <button
          onClick={() => navigate(`/chat/${professional.uid}`)}
          className="btn-primary"
        >
          {/* Ícone envelope */}
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
          Enviar Mensagem
        </button>
      ) : (
        <div className="flex items-center gap-2 py-2.5 px-4 bg-gray-50 rounded-xl border border-gray-100">
          <span className="text-gray-300 text-sm">●</span>
          <span className="text-gray-400 text-xs">
            Não disponível para contato direto no momento
          </span>
        </div>
      )}
    </div>
  );
}
