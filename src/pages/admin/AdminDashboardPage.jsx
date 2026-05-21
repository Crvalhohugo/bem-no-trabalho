import { useEffect, useState, useCallback } from 'react';
import {
  collection, query, where, orderBy, limit,
  onSnapshot, updateDoc, deleteDoc, doc, increment,
} from 'firebase/firestore';
import { db } from '../../firebase/firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { ROLES } from '../../utils/roles';
import { getInitials, timeAgo } from '../../utils/helpers';

// ── Badges ─────────────────────────────────────────────────────────────────────
const ROLE_CLASSES = {
  [ROLES.VICTIM]:   'bg-menta-xlight text-verde',
  [ROLES.PRODUCER]: 'bg-coral-light text-coral-dark',
  [ROLES.ADMIN]:    'bg-verde text-white',
};
const ROLE_LABELS = {
  [ROLES.VICTIM]:   'Vítima',
  [ROLES.PRODUCER]: 'Profissional',
  [ROLES.ADMIN]:    'Admin',
};

function RoleBadge({ role }) {
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-lg text-xs font-semibold ${ROLE_CLASSES[role] ?? 'bg-gray-100 text-gray-600'}`}>
      {ROLE_LABELS[role] ?? role}
    </span>
  );
}

const STATUS_CLASSES = {
  pending:  'bg-amber-100 text-amber-700',
  approved: 'bg-menta-light text-verde-dark',
  banned:   'bg-red-100 text-red-600',
};
const STATUS_LABELS = {
  pending:  'Pendente',
  approved: 'Aprovado',
  banned:   'Banido',
};

function StatusBadge({ status }) {
  if (!status) return null;
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-lg text-xs font-semibold ${STATUS_CLASSES[status] ?? 'bg-gray-100 text-gray-600'}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

// ── Aba: Usuárias ──────────────────────────────────────────────────────────────
function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const unsub = onSnapshot(
      query(collection(db, 'users'), limit(200)),
      (snap) => {
        setUsers(snap.docs.map((d) => ({ uid: d.id, ...d.data() })));
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, []);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      u.displayName?.toLowerCase().includes(q) ||
      u.pseudonym?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar por nome, pseudônimo, e-mail…"
        className="input-field"
      />

      {!loading && (
        <p className="text-xs text-gray-400">{filtered.length} usuárias cadastradas</p>
      )}

      {loading ? (
        <div className="text-center py-10 text-gray-400 text-sm">Carregando…</div>
      ) : (
        <div className="space-y-2">
          {filtered.map((u) => {
            const name = u.pseudonym ?? u.displayName ?? '—';
            return (
              <div
                key={u.uid}
                className="bg-white rounded-xl border border-menta-light p-4 flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-full bg-verde flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {getInitials(name)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-gray-800 text-sm truncate">{name}</span>
                    <RoleBadge role={u.role} />
                    {u.role === ROLES.PRODUCER && <StatusBadge status={u.status} />}
                  </div>
                  {u.email && (
                    <p className="text-xs text-gray-400 mt-0.5 truncate">{u.email}</p>
                  )}
                </div>

                <span className="text-xs text-gray-400 shrink-0 hidden sm:block">
                  {u.createdAt ? timeAgo(u.createdAt) : ''}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Aba: Profissionais ─────────────────────────────────────────────────────────
function ProfessionalsTab() {
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(
      query(collection(db, 'users'), where('role', '==', ROLES.PRODUCER)),
      (snap) => {
        const list = snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
        const order = { pending: 0, approved: 1, banned: 2 };
        list.sort((a, b) => (order[a.status] ?? 3) - (order[b.status] ?? 3));
        setProfessionals(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, []);

  const setStatus = useCallback(async (uid, status) => {
    setUpdating(uid);
    try {
      await updateDoc(doc(db, 'users', uid), { status });
    } finally {
      setUpdating(null);
    }
  }, []);

  if (loading) {
    return <div className="text-center py-10 text-gray-400 text-sm">Carregando…</div>;
  }

  if (professionals.length === 0) {
    return (
      <div className="text-center py-14 text-gray-400 text-sm">
        Nenhum profissional cadastrado ainda.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-gray-400">{professionals.length} profissionais</p>

      {professionals.map((p) => (
        <div
          key={p.uid}
          className="bg-white rounded-xl border border-menta-light p-5 space-y-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-verde flex items-center justify-center text-white font-bold shrink-0">
              {getInitials(p.displayName)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-gray-800 text-sm">{p.displayName}</span>
                <StatusBadge status={p.status} />
              </div>
              {p.email && <p className="text-xs text-gray-400 mt-0.5">{p.email}</p>}
              {(p.council || p.specialty) && (
                <p className="text-xs text-gray-500 mt-0.5">
                  {[p.council, p.specialty].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          </div>

          {p.bio && (
            <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{p.bio}</p>
          )}

          <div className="flex gap-2">
            {p.status !== 'approved' && (
              <button
                onClick={() => setStatus(p.uid, 'approved')}
                disabled={updating === p.uid}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-menta-light text-verde hover:bg-menta transition-colors disabled:opacity-50"
              >
                Aprovar
              </button>
            )}
            {p.status !== 'banned' && (
              <button
                onClick={() => setStatus(p.uid, 'banned')}
                disabled={updating === p.uid}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50"
              >
                Banir
              </button>
            )}
            {p.status === 'banned' && (
              <button
                onClick={() => setStatus(p.uid, 'pending')}
                disabled={updating === p.uid}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors disabled:opacity-50"
              >
                Reverter para Pendente
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Aba: Moderação ─────────────────────────────────────────────────────────────
function ForumMessages({ forumId }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(
      query(
        collection(db, `forums/${forumId}/messages`),
        orderBy('createdAt', 'desc'),
        limit(50)
      ),
      (snap) => {
        setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, [forumId]);

  const deleteMessage = useCallback(async (msgId) => {
    setDeleting(msgId);
    try {
      await deleteDoc(doc(db, `forums/${forumId}/messages`, msgId));
      await updateDoc(doc(db, 'forums', forumId), { messageCount: increment(-1) });
    } finally {
      setDeleting(null);
    }
  }, [forumId]);

  if (loading) {
    return <div className="py-4 text-center text-xs text-gray-400">Carregando mensagens…</div>;
  }
  if (messages.length === 0) {
    return <div className="py-4 text-center text-xs text-gray-400">Nenhuma mensagem neste fórum.</div>;
  }

  return (
    <div className="mt-3 space-y-2">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className="flex items-start gap-3 px-3 py-2.5 bg-gray-50 rounded-xl"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-xs font-semibold text-gray-700">
                {msg.authorName ?? '—'}
              </span>
              <span className="text-xs text-gray-400">
                {msg.createdAt ? timeAgo(msg.createdAt) : ''}
              </span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed break-words">{msg.text}</p>
          </div>
          <button
            onClick={() => deleteMessage(msg.id)}
            disabled={deleting === msg.id}
            className="shrink-0 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors disabled:opacity-40"
          >
            Apagar
          </button>
        </div>
      ))}
    </div>
  );
}

function ModerationTab() {
  const [forums, setForums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'forums'),
      (snap) => {
        setForums(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, []);

  const toggle = (id) => setExpanded((prev) => (prev === id ? null : id));

  if (loading) {
    return <div className="text-center py-10 text-gray-400 text-sm">Carregando…</div>;
  }
  if (forums.length === 0) {
    return <div className="text-center py-14 text-gray-400 text-sm">Nenhum fórum criado ainda.</div>;
  }

  return (
    <div className="space-y-3">
      {forums.map((forum) => (
        <div key={forum.id} className="bg-white rounded-xl border border-menta-light overflow-hidden">
          <button
            onClick={() => toggle(forum.id)}
            className="w-full flex items-center justify-between px-4 py-4 text-left hover:bg-menta-xlight transition-colors"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-gray-800 truncate">{forum.title}</span>
                <span className="shrink-0 text-xs">{forum.isPrivate ? '🔒' : '🌐'}</span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                {forum.messageCount ?? 0} mensagens
              </p>
            </div>
            <svg
              className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${expanded === forum.id ? 'rotate-180' : ''}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {expanded === forum.id && (
            <div className="px-4 pb-4">
              <ForumMessages forumId={forum.id} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── Página principal ───────────────────────────────────────────────────────────
const TABS = [
  { id: 'users',         label: 'Usuárias' },
  { id: 'professionals', label: 'Profissionais' },
  { id: 'moderation',   label: 'Moderação' },
];

export default function AdminDashboardPage() {
  const { userDoc, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('users');

  const displayName = userDoc?.displayName ?? 'Admin';

  return (
    <div className="min-h-screen bg-creme">
      <header className="bg-white border-b border-menta-light sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="15" fill="#A2D0CB" stroke="#1E6D5B" strokeWidth="1.5" />
              {[0,45,90,135,180,225,270,315].map((deg, i) => {
                const a = (deg - 90) * (Math.PI / 180);
                const ir = 6, or = 11;
                return (
                  <line key={i}
                    x1={16 + ir * Math.cos(a)} y1={16 + ir * Math.sin(a)}
                    x2={16 + or * Math.cos(a)} y2={16 + or * Math.sin(a)}
                    stroke={i % 2 === 0 ? '#1E6D5B' : '#E88B78'}
                    strokeWidth="1.8" strokeLinecap="round"
                  />
                );
              })}
              <circle cx="16" cy="16" r="3.5" fill="#E88B78" />
            </svg>
            <div>
              <span className="font-semibold text-sm text-verde block leading-tight">Painel Admin</span>
              <span className="text-xs text-gray-400 leading-tight">Bem no Trabalho</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 hidden sm:block">{displayName}</span>
            <button
              onClick={logout}
              className="text-xs font-medium text-gray-400 hover:text-coral transition-colors"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        <div className="flex gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={[
                'px-4 py-2 rounded-xl text-sm font-semibold transition-colors',
                activeTab === t.id
                  ? 'bg-verde text-white'
                  : 'bg-white border border-menta-light text-verde hover:bg-menta-xlight',
              ].join(' ')}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'users'         && <UsersTab />}
        {activeTab === 'professionals' && <ProfessionalsTab />}
        {activeTab === 'moderation'    && <ModerationTab />}
      </main>
    </div>
  );
}
