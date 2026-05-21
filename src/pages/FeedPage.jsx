import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../contexts/AuthContext';
import { ROLES } from '../utils/roles';
import PostCard from '../components/feed/PostCard';
import CreatePost from '../components/feed/CreatePost';

// ─── Cabeçalho ────────────────────────────────────────────────────────────────
function Header({ userDoc, isAnonymous, logout }) {
  const displayName = userDoc?.pseudonym ?? userDoc?.displayName ?? 'Usuária';

  return (
    <header className="bg-white border-b border-menta-light sticky top-0 z-10">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Mini logo */}
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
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
          <span className="font-script text-verde text-lg">Bem no Trabalho</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 hidden sm:block">
            {isAnonymous ? `Olá, ${displayName}` : displayName}
          </span>
          <button
            onClick={logout}
            className="text-xs font-medium text-gray-400 hover:text-coral transition-colors"
          >
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}

// ─── Estado vazio ──────────────────────────────────────────────────────────────
function EmptyFeed() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-menta-light flex items-center justify-center text-2xl">
        📚
      </div>
      <p className="font-semibold text-verde">Nenhum conteúdo ainda</p>
      <p className="text-sm text-gray-500 max-w-xs">
        Em breve profissionais vão compartilhar artigos e vídeos sobre seus direitos e bem-estar.
      </p>
    </div>
  );
}

// ─── Skeleton loader ───────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-menta-light p-6 animate-pulse">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-menta-light" />
        <div className="space-y-2 flex-1">
          <div className="h-3 bg-menta-light rounded w-1/3" />
          <div className="h-2 bg-menta-light rounded w-1/4" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-4 bg-menta-light rounded w-2/3" />
        <div className="h-3 bg-menta-light rounded" />
        <div className="h-3 bg-menta-light rounded" />
        <div className="h-3 bg-menta-light rounded w-4/5" />
      </div>
    </div>
  );
}

// ─── Página principal ──────────────────────────────────────────────────────────
export default function FeedPage() {
  const { userDoc, userRole, isAnonymous, logout } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const canPost = userRole === ROLES.PRODUCER || userRole === ROLES.ADMIN;
  const isAdmin = userRole === ROLES.ADMIN;

  useEffect(() => {
    const q = query(
      collection(db, 'content_feed'),
      where('published', '==', true),
      orderBy('createdAt', 'desc'),
      limit(30)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        console.error('Feed error:', err);
        // Índice ainda não criado no Firestore → fallback sem filtro published
        if (err.code === 'failed-precondition') {
          setFetchError(
            'Configure o índice composto no Firestore Console para publicar. ' +
            'O link aparece no console do navegador.'
          );
        } else {
          setFetchError('Erro ao carregar o feed. Tente recarregar a página.');
        }
        setLoading(false);
      }
    );

    return unsub;
  }, []);

  return (
    <div className="min-h-screen bg-creme">
      <Header userDoc={userDoc} isAnonymous={isAnonymous} logout={logout} />

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        {/* Navegação entre seções */}
        <div className="flex gap-2">
          <span className="px-4 py-2 rounded-xl bg-verde text-white text-sm font-semibold">
            Feed
          </span>
          <Link
            to="/forum"
            className="px-4 py-2 rounded-xl bg-white border border-menta-light text-verde text-sm font-semibold hover:bg-menta-xlight transition-colors"
          >
            Fóruns
          </Link>
          <Link
            to="/profissionais"
            className="px-4 py-2 rounded-xl bg-white border border-menta-light text-verde text-sm font-semibold hover:bg-menta-xlight transition-colors"
          >
            Especialistas
          </Link>
        </div>

        {/* Aviso de perfil do produtor */}
        {canPost && !isAdmin && (
          <div className="flex items-center justify-between px-4 py-2.5 bg-menta-xlight rounded-xl border border-menta">
            <span className="text-sm text-verde">
              Você é um produtor de conteúdo
            </span>
            <Link
              to="/produtor/perfil"
              className="text-xs font-semibold text-verde hover:underline"
            >
              Meu perfil →
            </Link>
          </div>
        )}

        {/* Acesso rápido ao painel admin */}
        {isAdmin && (
          <div className="flex items-center justify-between px-4 py-2.5 bg-verde/10 rounded-xl border border-verde/20">
            <span className="text-sm text-verde font-medium">
              Você tem acesso de administradora
            </span>
            <Link
              to="/admin"
              className="text-xs font-semibold text-verde hover:underline"
            >
              Painel Admin →
            </Link>
          </div>
        )}

        {/* Aviso de usuária anônima */}
        {isAnonymous && (
          <div className="flex items-center gap-3 px-4 py-3 bg-creme-dark rounded-xl border border-menta-light">
            <span className="text-base">🛡️</span>
            <p className="text-sm text-gray-600">
              Você está navegando de forma anônima. Seu anonimato está protegido.
            </p>
          </div>
        )}

        {/* Bloco de criação de post — visível só para produtor/admin */}
        {canPost && <CreatePost />}

        {/* Erro de fetch */}
        {fetchError && (
          <div className="alert-error">{fetchError}</div>
        )}

        {/* Feed */}
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : posts.length === 0 ? (
          <EmptyFeed />
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </main>
    </div>
  );
}
