import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../contexts/AuthContext';
import MessageBubble from '../components/forum/MessageBubble';
import { getChatId, getInitials, timeAgo } from '../utils/helpers';

const MAX_CHARS = 1000;
const MSG_LIMIT = 200;

// ─── Item da lista de conversas ────────────────────────────────────────────────
function ConversationItem({ conv, currentUserId, activeProfessionalId, onNavigate }) {
  const otherUid = conv.participants?.find((uid) => uid !== currentUserId);
  const otherName = conv.participantNames?.[otherUid] ?? 'Profissional';
  const isActive = otherUid === activeProfessionalId;

  return (
    <button
      onClick={() => onNavigate(otherUid)}
      className={[
        'w-full flex items-start gap-3 px-4 py-3 text-left transition-colors',
        isActive
          ? 'bg-menta-xlight border-l-2 border-verde'
          : 'hover:bg-creme border-l-2 border-transparent',
      ].join(' ')}
    >
      <div
        className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${
          isActive ? 'bg-verde' : 'bg-menta'
        }`}
      >
        {getInitials(otherName)}
      </div>
      <div className="min-w-0 flex-1">
        <p
          className={`text-sm truncate ${
            isActive ? 'font-bold text-verde' : 'font-semibold text-gray-800'
          }`}
        >
          {otherName}
        </p>
        {conv.lastMessage && (
          <p className="text-xs text-gray-400 truncate mt-0.5">{conv.lastMessage}</p>
        )}
        {conv.lastMessageAt && (
          <p className="text-[10px] text-gray-400 mt-0.5">{timeAgo(conv.lastMessageAt)}</p>
        )}
      </div>
    </button>
  );
}

// ─── Conteúdo da sidebar de conversas ─────────────────────────────────────────
function ConversationsList({ conversations, currentUserId, activeProfessionalId, onNavigate }) {
  if (conversations.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 text-center">
        <div>
          <p className="text-xs text-gray-400 mb-2">Nenhuma conversa ainda</p>
          <Link
            to="/profissionais"
            className="text-xs text-verde font-semibold hover:underline"
          >
            Encontrar especialistas →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto divide-y divide-menta-light">
      {conversations.map((conv) => (
        <ConversationItem
          key={conv.id}
          conv={conv}
          currentUserId={currentUserId}
          activeProfessionalId={activeProfessionalId}
          onNavigate={onNavigate}
        />
      ))}
    </div>
  );
}

// ─── Página principal ──────────────────────────────────────────────────────────
export default function PrivateChatPage() {
  const { professionalId } = useParams();
  const { currentUser, userDoc, userRole, isAnonymous } = useAuth();
  const navigate = useNavigate();

  const [professional, setProfessional] = useState(null);
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loadingPro, setLoadingPro] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  const displayName = userDoc?.pseudonym ?? userDoc?.displayName ?? 'Usuária';
  const chatId = currentUser ? getChatId(currentUser.uid, professionalId) : null;
  const canContact = professional?.allowDirectContact === true;

  // ── 1. Carrega dados da profissional ────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setLoadingPro(true);
      const snap = await getDoc(doc(db, 'users', professionalId));
      if (!snap.exists()) { navigate('/profissionais', { replace: true }); return; }
      setProfessional({ uid: snap.id, ...snap.data() });
      setLoadingPro(false);
    };
    load();
  }, [professionalId, navigate]);

  // ── 2. Cria doc do chat (setDoc idempotente) ────────────────────────────────
  useEffect(() => {
    if (!professional || !chatId) return;

    const initChat = async () => {
      const chatRef = doc(db, 'private_chats', chatId);
      const snap = await getDoc(chatRef);
      if (!snap.exists()) {
        await setDoc(chatRef, {
          participants: [currentUser.uid, professionalId],
          participantNames: {
            [currentUser.uid]: displayName,
            [professionalId]: professional.displayName ?? 'Profissional',
          },
          participantRoles: {
            [currentUser.uid]: userRole ?? 'victim',
            [professionalId]: 'producer',
          },
          createdAt: serverTimestamp(),
          lastMessage: '',
          lastMessageAt: serverTimestamp(),
        });
      }
    };
    initChat();
  }, [professional, chatId, currentUser, professionalId, displayName, userRole]);

  // ── 3. Assina mensagens em tempo real ────────────────────────────────────────
  useEffect(() => {
    if (!chatId) return;
    const q = query(
      collection(db, `private_chats/${chatId}/messages`),
      orderBy('createdAt', 'asc'),
      limit(MSG_LIMIT)
    );
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoadingMsgs(false);
    });
    return unsub;
  }, [chatId]);

  // ── 4. Assina a lista de conversas do usuário (sem orderBy → sem índice) ────
  useEffect(() => {
    if (!currentUser) return;
    const q = query(
      collection(db, 'private_chats'),
      where('participants', 'array-contains', currentUser.uid)
    );
    const unsub = onSnapshot(q, (snap) => {
      const sorted = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const tA = a.lastMessageAt?.toMillis?.() ?? 0;
          const tB = b.lastMessageAt?.toMillis?.() ?? 0;
          return tB - tA;
        });
      setConversations(sorted);
    });
    return unsub;
  }, [currentUser]);

  // ── 5. Auto-scroll ao receber mensagens ────────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // ── 6. Envia mensagem ───────────────────────────────────────────────────────
  const sendMessage = useCallback(async () => {
    if (!text.trim() || sending || !canContact) return;

    const msgText = text.trim();
    setText('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setSending(true);

    try {
      await addDoc(collection(db, `private_chats/${chatId}/messages`), {
        text: msgText,
        senderId: currentUser.uid,
        senderName: displayName,
        senderRole: userRole ?? 'victim',
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'private_chats', chatId), {
        lastMessage: msgText.slice(0, 100),
        lastMessageAt: serverTimestamp(),
      });
    } catch {
      setText(msgText);
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  }, [text, sending, canContact, chatId, currentUser, displayName, userRole]);

  const handleChange = (e) => {
    setText(e.target.value.slice(0, MAX_CHARS));
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  // Normaliza campos para o MessageBubble reutilizado do fórum
  const normalizedMessages = messages.map((msg) => ({
    ...msg,
    authorId: msg.senderId,
    authorName: msg.senderName,
    authorRole: msg.senderRole,
  }));

  const handleNavigateToChat = (uid) => {
    setShowMobileSidebar(false);
    navigate(`/chat/${uid}`);
  };

  // ── Loader inicial ─────────────────────────────────────────────────────────
  if (loadingPro) {
    return (
      <div className="min-h-screen bg-creme flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-menta border-t-verde animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-creme">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="shrink-0 bg-white border-b border-menta-light z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          {/* Botão para abrir sidebar no mobile */}
          <button
            onClick={() => setShowMobileSidebar(true)}
            className="lg:hidden shrink-0 p-1.5 text-verde hover:bg-menta-xlight rounded-lg transition-colors"
            aria-label="Ver conversas"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </button>

          <Link
            to="/profissionais"
            className="shrink-0 text-verde text-sm font-medium hover:text-verde-dark"
          >
            ← Especialistas
          </Link>
          <span className="text-gray-300">/</span>

          {/* Info da profissional */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-full bg-verde flex items-center justify-center text-white text-xs font-bold shrink-0">
              {getInitials(professional?.displayName)}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-gray-800 text-sm truncate">
                {professional?.displayName}
              </p>
              <p className="text-xs text-gray-400 truncate">
                {[professional?.council, professional?.specialty]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* ── Corpo: sidebar + chat ─────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0 max-w-5xl mx-auto w-full">

        {/* Sidebar desktop */}
        <aside className="hidden lg:flex flex-col w-72 shrink-0 bg-white border-r border-menta-light">
          <div className="px-4 py-3 border-b border-menta-light shrink-0">
            <p className="text-xs font-bold text-verde uppercase tracking-widest">
              Minhas Conversas
            </p>
          </div>
          <ConversationsList
            conversations={conversations}
            currentUserId={currentUser?.uid}
            activeProfessionalId={professionalId}
            onNavigate={handleNavigateToChat}
          />
          <div className="p-3 border-t border-menta-light shrink-0">
            <Link
              to="/profissionais"
              className="text-xs text-verde font-semibold hover:underline flex items-center gap-1"
            >
              + Nova conversa
            </Link>
          </div>
        </aside>

        {/* Área do chat */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Banner: contato desativado */}
          {!canContact && (
            <div className="shrink-0 px-4 py-2.5 bg-creme-dark border-b border-menta-light text-center">
              <p className="text-sm text-gray-500">
                🔔 Esta profissional não está disponível para novos contatos.
              </p>
            </div>
          )}

          {/* Mensagens */}
          <div className="flex-1 overflow-y-auto">
            <div className="px-4 py-4 space-y-3">
              {loadingMsgs ? (
                <div className="flex justify-center py-16">
                  <div className="w-8 h-8 rounded-full border-4 border-menta border-t-verde animate-spin" />
                </div>
              ) : normalizedMessages.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-16 text-center">
                  <div className="w-14 h-14 rounded-full bg-menta-light flex items-center justify-center text-2xl">
                    💌
                  </div>
                  <p className="font-semibold text-verde">Inicie a conversa</p>
                  <p className="text-sm text-gray-500 max-w-xs">
                    Sua mensagem chegará diretamente para{' '}
                    <strong>{professional?.displayName?.split(' ')[0]}</strong>.
                    Fique à vontade para se apresentar.
                  </p>
                </div>
              ) : (
                normalizedMessages.map((msg) => (
                  <MessageBubble
                    key={msg.id}
                    message={msg}
                    isOwn={msg.senderId === currentUser?.uid}
                  />
                ))
              )}
              <div ref={bottomRef} className="h-1" />
            </div>
          </div>

          {/* Input */}
          <div className="shrink-0 bg-white border-t border-menta-light">
            <div className="px-4 py-3">
              {canContact ? (
                <>
                  <div className="flex items-end gap-2">
                    <div className="relative flex-1">
                      <textarea
                        ref={textareaRef}
                        value={text}
                        onChange={handleChange}
                        onKeyDown={handleKeyDown}
                        placeholder={`Mensagem para ${professional?.displayName?.split(' ')[0] ?? 'a profissional'}…`}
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
                    <button
                      onClick={sendMessage}
                      disabled={!text.trim() || sending}
                      aria-label="Enviar"
                      className="shrink-0 w-11 h-11 rounded-xl bg-verde text-white flex items-center justify-center
                                 hover:bg-verde-dark disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      {sending ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <svg className="w-5 h-5 rotate-45" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1.5 pl-1">
                    Enviando como{' '}
                    <span className="font-semibold text-gray-600">{displayName}</span>
                    {isAnonymous && ' • anônima'}
                    {' · '}Enter para enviar
                  </p>
                </>
              ) : (
                <p className="text-center text-sm text-gray-400 py-2">
                  Envio de mensagens indisponível no momento
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Sidebar mobile (drawer) ───────────────────────────────────────── */}
      {showMobileSidebar && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowMobileSidebar(false)}
          />
          {/* Drawer */}
          <div className="relative w-72 h-full bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-menta-light shrink-0">
              <p className="text-xs font-bold text-verde uppercase tracking-widest">
                Minhas Conversas
              </p>
              <button
                onClick={() => setShowMobileSidebar(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                ✕
              </button>
            </div>
            <ConversationsList
              conversations={conversations}
              currentUserId={currentUser?.uid}
              activeProfessionalId={professionalId}
              onNavigate={handleNavigateToChat}
            />
            <div className="p-3 border-t border-menta-light shrink-0">
              <Link
                to="/profissionais"
                onClick={() => setShowMobileSidebar(false)}
                className="text-xs text-verde font-semibold hover:underline"
              >
                + Nova conversa
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
