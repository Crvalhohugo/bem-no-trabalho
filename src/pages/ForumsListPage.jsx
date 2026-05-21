import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../contexts/AuthContext';
import ForumCard from '../components/forum/ForumCard';

function SkeletonForumCard() {
  return (
    <div className="bg-white rounded-2xl border border-menta-light p-5 animate-pulse">
      <div className="flex justify-between gap-3 mb-3">
        <div className="h-4 bg-menta-light rounded w-2/3" />
        <div className="h-6 bg-menta-light rounded-xl w-20 shrink-0" />
      </div>
      <div className="space-y-2 mb-3">
        <div className="h-3 bg-menta-light rounded" />
        <div className="h-3 bg-menta-light rounded w-4/5" />
      </div>
      <div className="h-2 bg-menta-light rounded w-1/3" />
    </div>
  );
}

export default function ForumsListPage() {
  const { userDoc, isAnonymous, logout } = useAuth();
  const [forums, setForums] = useState([]);
  const [loading, setLoading] = useState(true);

  const displayName = userDoc?.pseudonym ?? userDoc?.displayName ?? 'Usuária';

  useEffect(() => {
    const q = query(collection(db, 'forums'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setForums(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, []);

  return (
    <div className="min-h-screen bg-creme">
      {/* Header */}
      <header className="bg-white border-b border-menta-light sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="text-verde text-sm font-medium hover:text-verde-dark"
            >
              ← Feed
            </Link>
            <span className="text-gray-300">/</span>
            <span className="text-sm font-semibold text-gray-700">Fóruns</span>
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

      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-verde">Fóruns da Comunidade</h1>
          <p className="text-sm text-gray-500 mt-1">
            Espaços seguros para conversar, tirar dúvidas e buscar apoio.
          </p>
        </div>

        {/* Aviso para usuárias anônimas */}
        {isAnonymous && (
          <div className="flex items-start gap-3 px-4 py-3 mb-5 bg-creme-dark rounded-xl border border-menta-light">
            <span className="text-base mt-0.5">🛡️</span>
            <div>
              <p className="text-sm font-medium text-gray-700">
                Navegando anonimamente
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Fóruns públicos estão disponíveis.{' '}
                <Link
                  to="/cadastro/vitima"
                  className="text-verde font-semibold hover:underline"
                >
                  Crie uma conta
                </Link>{' '}
                para acessar salas privadas.
              </p>
            </div>
          </div>
        )}

        {/* Lista de fóruns */}
        <div className="space-y-3">
          {loading ? (
            <>
              <SkeletonForumCard />
              <SkeletonForumCard />
              <SkeletonForumCard />
            </>
          ) : forums.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <div className="w-14 h-14 rounded-full bg-menta-light flex items-center justify-center text-2xl">
                💬
              </div>
              <p className="font-semibold text-verde">Nenhum fórum disponível ainda</p>
              <p className="text-sm text-gray-500 max-w-xs">
                As salas serão abertas em breve pelo time da plataforma.
              </p>
            </div>
          ) : (
            forums.map((forum) => (
              <ForumCard key={forum.id} forum={forum} isAnonymous={isAnonymous} />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
