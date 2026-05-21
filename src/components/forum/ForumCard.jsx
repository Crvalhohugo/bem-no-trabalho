import { Link } from 'react-router-dom';
import { timeAgo } from '../../utils/helpers';

function PrivacyBadge({ isPrivate }) {
  if (isPrivate) {
    return (
      <span className="shrink-0 flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-500 text-xs font-semibold rounded-xl">
        🔒 Privado
      </span>
    );
  }
  return (
    <span className="shrink-0 flex items-center gap-1 px-2.5 py-1 bg-menta-xlight text-verde text-xs font-semibold rounded-xl">
      🌐 Público
    </span>
  );
}

export default function ForumCard({ forum, isAnonymous }) {
  const locked = forum.isPrivate && isAnonymous;

  const cardBody = (
    <div
      className={[
        'bg-white rounded-2xl border p-5 transition-all',
        locked
          ? 'border-gray-100 opacity-60 cursor-not-allowed select-none'
          : 'border-menta-light hover:shadow-sm hover:border-menta',
      ].join(' ')}
    >
      {/* Linha do título + badge */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <h2 className="font-bold text-verde leading-snug line-clamp-2">{forum.title}</h2>
        <PrivacyBadge isPrivate={forum.isPrivate} />
      </div>

      {/* Descrição */}
      {forum.description && (
        <p className="text-sm text-gray-500 line-clamp-2 mb-3">{forum.description}</p>
      )}

      {/* Metadados */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400">
        <span>💬 {forum.messageCount ?? 0} mensagens</span>
        {forum.lastMessageAt && (
          <span>Última atividade {timeAgo(forum.lastMessageAt)}</span>
        )}
      </div>

      {/* Preview da última mensagem */}
      {!locked && forum.lastMessage && (
        <p className="text-xs text-gray-400 mt-2 truncate italic">
          "{forum.lastMessage}"
        </p>
      )}

      {/* Aviso de sala bloqueada */}
      {locked && (
        <p className="mt-3 text-xs font-medium text-gray-400">
          🔐 Crie uma conta para acessar salas privadas
        </p>
      )}
    </div>
  );

  if (locked) return cardBody;
  return <Link to={`/forum/${forum.id}`}>{cardBody}</Link>;
}
