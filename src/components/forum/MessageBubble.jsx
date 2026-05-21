import { ROLES } from '../../utils/roles';
import { getInitials, timeAgo } from '../../utils/helpers';

// Transforma URLs em links clicáveis preservando o texto ao redor
function parseLinks(text) {
  return text.split(/(https?:\/\/[^\s<>"]+)/g).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-1 hover:opacity-80 break-all"
      >
        {part}
      </a>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function SpecialistBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-coral text-white text-[10px] font-bold rounded-lg tracking-wide">
      ⭐ Especialista
    </span>
  );
}

export default function MessageBubble({ message, isOwn }) {
  const isSpecialist = [ROLES.PRODUCER, ROLES.ADMIN].includes(message.authorRole);

  return (
    <div className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar — apenas mensagens de outros */}
      {!isOwn && (
        <div
          className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center
                      text-xs font-bold text-white ${
                        isSpecialist ? 'bg-coral' : 'bg-verde'
                      }`}
        >
          {getInitials(message.authorName)}
        </div>
      )}

      <div
        className={`flex flex-col gap-1 min-w-0 max-w-[75%] ${
          isOwn ? 'items-end' : 'items-start'
        }`}
      >
        {/* Nome + badge de especialista (só para mensagens de outros) */}
        {!isOwn && (
          <div className="flex items-center flex-wrap gap-2 px-1">
            <span className="text-xs font-semibold text-gray-700 truncate max-w-[140px]">
              {message.authorName}
            </span>
            {isSpecialist && <SpecialistBadge />}
          </div>
        )}

        {/* Bolha da mensagem */}
        <div
          className={[
            'px-4 py-2.5 text-sm leading-relaxed break-words rounded-2xl',
            isOwn
              ? 'bg-verde text-white rounded-tr-sm'
              : isSpecialist
              ? 'bg-menta-xlight border border-verde/30 text-gray-800 rounded-tl-sm'
              : 'bg-white border border-menta-light text-gray-800 rounded-tl-sm',
          ].join(' ')}
        >
          {parseLinks(message.text)}
        </div>

        {/* Timestamp */}
        <span className="text-[10px] text-gray-400 px-1">
          {timeAgo(message.createdAt)}
        </span>
      </div>
    </div>
  );
}
