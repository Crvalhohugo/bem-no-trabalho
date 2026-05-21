import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../contexts/AuthContext';
import { ROLES } from '../utils/roles';
import ProfessionalCard from '../components/professionals/ProfessionalCard';

const COUNCILS = ['Todos', 'OAB', 'CRP', 'CRM', 'CRO', 'CREFITO', 'COREN', 'CRESS', 'Outro'];

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-menta-light p-5 animate-pulse">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 rounded-full bg-menta-light shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
          <div className="h-4 bg-menta-light rounded w-1/2" />
          <div className="h-3 bg-menta-light rounded w-1/3" />
        </div>
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-3 bg-menta-light rounded" />
        <div className="h-3 bg-menta-light rounded w-4/5" />
        <div className="h-3 bg-menta-light rounded w-3/5" />
      </div>
      <div className="h-11 bg-menta-light rounded-xl" />
    </div>
  );
}

export default function ProfessionalsDirectoryPage() {
  const { userDoc, logout } = useAuth();
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCouncil, setActiveCouncil] = useState('Todos');

  const displayName = userDoc?.pseudonym ?? userDoc?.displayName ?? 'Usuária';

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', ROLES.PRODUCER));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setProfessionals(snap.docs.map((d) => ({ uid: d.id, ...d.data() })));
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, []);

  // Filtro client-side por texto e conselho
  const filtered = professionals.filter((p) => {
    const matchesCouncil =
      activeCouncil === 'Todos' ||
      p.council === activeCouncil ||
      (activeCouncil === 'Outro' && !COUNCILS.slice(1, -1).includes(p.council));

    if (!matchesCouncil) return false;

    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      p.displayName?.toLowerCase().includes(q) ||
      p.specialty?.toLowerCase().includes(q) ||
      p.council?.toLowerCase().includes(q) ||
      p.bio?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-creme">
      {/* Header */}
      <header className="bg-white border-b border-menta-light sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-verde text-sm font-medium hover:text-verde-dark">
              ← Feed
            </Link>
            <span className="text-gray-300">/</span>
            <span className="text-sm font-semibold text-gray-700">Especialistas</span>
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

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        {/* Título */}
        <div>
          <h1 className="text-2xl font-bold text-verde">Especialistas</h1>
          <p className="text-sm text-gray-500 mt-1">
            Profissionais disponíveis para te orientar e apoiar.
          </p>
        </div>

        {/* Campo de busca */}
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome, especialidade, área…"
          className="input-field"
        />

        {/* Filtro por conselho (pills horizontais) */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {COUNCILS.map((c) => (
            <button
              key={c}
              onClick={() => setActiveCouncil(c)}
              className={[
                'shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors',
                activeCouncil === c
                  ? 'bg-verde text-white'
                  : 'bg-white border border-menta-light text-gray-500 hover:border-verde hover:text-verde',
              ].join(' ')}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Contador de resultados */}
        {!loading && (
          <p className="text-xs text-gray-400 -mt-1">
            {filtered.length} {filtered.length === 1 ? 'especialista encontrada' : 'especialistas encontradas'}
          </p>
        )}

        {/* Lista */}
        <div className="space-y-4">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-14 text-center">
              <div className="w-14 h-14 rounded-full bg-menta-light flex items-center justify-center text-2xl">
                👩‍⚕️
              </div>
              <p className="font-semibold text-verde">
                {search || activeCouncil !== 'Todos'
                  ? 'Nenhum resultado para este filtro'
                  : 'Nenhuma especialista cadastrada ainda'}
              </p>
              <p className="text-sm text-gray-500 max-w-xs">
                {search || activeCouncil !== 'Todos'
                  ? 'Tente outros termos ou limpe o filtro.'
                  : 'Em breve profissionais se cadastrarão na plataforma.'}
              </p>
              {(search || activeCouncil !== 'Todos') && (
                <button
                  onClick={() => { setSearch(''); setActiveCouncil('Todos'); }}
                  className="text-verde text-sm font-semibold hover:underline"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            filtered.map((p) => (
              <ProfessionalCard key={p.uid} professional={p} />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
