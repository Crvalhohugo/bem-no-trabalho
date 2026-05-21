import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../contexts/AuthContext';
import MessageBubble from '../components/forum/MessageBubble';

const MAX_CHARS = 1000;
const MSG_LIMIT = 150;

// ─── Spinner centralizado ──────────────────────────────────────────────────────
function CenteredSpinner() {
  return (
    <div className="flex justify-center py-16">
      <div className="w-8 h-8 rounded-full border-4 border-menta border-t-verde animate-spin" />
    </div>
  );
}

// ─── Estado vazio da sala ─────────────────────────────────────────────────────
function EmptyRoom() {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <div className="w-14 h-14 rounded-full bg-menta-light flex items-center justify-center text-2xl">
        💬
      </div>
      <p className="font-semibold text-verde">Nenhuma mensagem ainda</p>
      <p className="text-sm text-gray-500">Seja a primeira a iniciar essa conversa!</p>
    </div>
  );
}

// ─── Página da sala ────────────────────────────────────────────────────────────
export default function ForumRoomPage() {
  const { forumId } = useParams();
  const { currentUser, userDoc, userRole, isAnonymous } = useAuth();
  const navigate = useNavigate();

  const [forum, setForum] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  const displayName = userDoc?.pseudonym ?? userDoc?.displayName ?? 'Usuária';

  // ── 1. Carrega metadados do fórum e valida acesso ─────────────────────────
  useEffect(() => {
    const load = async () => {
      const snap = await getDoc(doc(db, 'forums', forumId));
      if (!snap.exists()) { navigate('/forum', { replace: true }); return; }
      const data = { id: snap.id, ...snap.data() };
      // Sala privada → redireciona usuárias anônimas
      if (data.isPrivate && isAnonymous) { navigate('/forum', { replace: true }); return; }
      setForum(data);
    };
    load();
  }, [forumId, isAnonymous, navigate]);

  // ── 2. Assinatura em tempo real na subcoleção de mensagens ────────────────
  useEffect(() => {
    if (!forum) return;

    const q = query(
      collection(db, `forums/${forumId}/messages`),
      orderBy('createdAt', 'asc'),
      limit(MSG_LIMIT)
    );

    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    return unsub;
  }, [forum, forumId]);

  // ── 3. Auto-scroll ao receber novas mensagens ─────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // ── 4. Envia mensagem ─────────────────────────────────────────────────────
  const sendMessage = useCallback(async () => {
    if (!text.trim() || sending) return;

    const msgText = text.trim();
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setSending(true);

    try {
      // Grava mensagem na subcoleção
      await addDoc(collection(db, `forums/${forumId}/messages`), {
        text: msgText,
        authorId: currentUser.uid,
        authorName: displayName,
        authorRole: userRole ?? 'victim',
        isAnonymous: !!currentUser.isAnonymous,
        createdAt: serverTimestamp(),
      });

      // Atualiza snapshot do fórum (contador + última mensagem)
      await updateDoc(doc(db, 'forums', forumId), {
        lastMessage: msgText.slice(0, 100),
        lastMessageAt: serverTimestamp(),
        messageCount: increment(1),
      });
    } catch {
      setText(msgText); // Restaura texto em caso de erro
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  }, [text, sending, currentUser, forumId, displayName, userRole]);

  // ── Handlers do textarea ──────────────────────────────────────────────────
  const handleChange = (e) => {
    setText(e.target.value.slice(0, MAX_CHARS));
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-creme">
      {/* ── Header fixo ──────────────────────────────────────────────────── */}
      <header className="shrink-0 bg-white border-b border-menta-light">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            to="/forum"
            className="shrink-0 text-verde text-sm font-medium hover:text-verde-dark"
          >
            ← Fóruns
          </Link>
          <span className="text-gray-300">/</span>
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="font-semibold text-gray-800 truncate">
              {forum?.title ?? '…'}
            </span>
            {forum && (
              <span
                className={`shrink-0 text-xs px-2 py-0.5 rounded-lg font-medium ${
                  forum.isPrivate
                    ? 'bg-gray-100 text-gray-500'
                    : 'bg-menta-xlight text-verde'
                }`}
              >
                {forum.isPrivate ? '🔒 Privado' : '🌐 Público'}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* ── Área de mensagens scrollável ─────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-4 space-y-3">
          {loading ? (
            <CenteredSpinner />
          ) : messages.length === 0 ? (
            <EmptyRoom />
          ) : (
            messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isOwn={msg.authorId === currentUser?.uid}
              />
            ))
          )}
          {/* Âncora de scroll */}
          <div ref={bottomRef} className="h-1" />
        </div>
      </div>

      {/* ── Input fixo na base ────────────────────────────────────────────── */}
      <div className="shrink-0 bg-white border-t border-menta-light">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-end gap-2">
            {/* Textarea com auto-resize */}
            <div className="relative flex-1">
              <textarea
                ref={textareaRef}
                value={text}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder="Escreva sua mensagem… (Enter envia, Shift+Enter quebra linha)"
                rows={1}
                className="input-field resize-none overflow-y-auto pr-14 leading-relaxed"
                style={{ minHeight: '48px', maxHeight: '128px' }}
              />
              {text.length > 0 && (
                <span
                  className={`absolute right-3 bottom-3 text-[10px] font-medium pointer-events-none ${
                    text.length >= MAX_CHARS * 0.9 ? 'text-coral' : 'text-gray-300'
                  }`}
                >
                  {text.length}/{MAX_CHARS}
                </span>
              )}
            </div>

            {/* Botão de envio */}
            <button
              onClick={sendMessage}
              disabled={!text.trim() || sending}
              aria-label="Enviar mensagem"
              className="shrink-0 w-11 h-11 rounded-xl bg-verde text-white flex items-center justify-center
                         hover:bg-verde-dark disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {sending ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                /* Ícone "send" */
                <svg className="w-5 h-5 rotate-45" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              )}
            </button>
          </div>

          {/* Rodapé com identidade de envio */}
          <p className="text-[11px] text-gray-400 mt-1.5 pl-1">
            Enviando como{' '}
            <span className="font-semibold text-gray-600">{displayName}</span>
            {isAnonymous && ' • anônima'}
          </p>
        </div>
      </div>
    </div>
  );
}
