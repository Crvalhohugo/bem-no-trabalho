import { useAuth } from '../../contexts/AuthContext';

export default function VictimDashboard() {
  const { userDoc, currentUser, logout } = useAuth();

  const displayName = userDoc?.pseudonym ?? userDoc?.displayName ?? 'Usuária';

  return (
    <div className="min-h-screen bg-creme flex flex-col items-center justify-center px-4 text-center gap-4">
      <h1 className="text-3xl font-bold text-verde">Olá, {displayName} 👋</h1>
      <p className="text-gray-500 max-w-sm">
        Sua área segura está sendo construída. Em breve você terá acesso a
        conteúdos, comunidade e suporte especializado.
      </p>
      {currentUser?.isAnonymous && (
        <p className="text-xs text-menta-dark bg-menta-light px-4 py-2 rounded-xl">
          Você está navegando de forma anônima. Seus dados estão protegidos.
        </p>
      )}
      <button onClick={logout} className="btn-secondary max-w-xs mt-4">
        Sair
      </button>
    </div>
  );
}
