import { useAuth } from '../../contexts/AuthContext';

export default function ProducerDashboard() {
  const { userDoc, logout } = useAuth();

  return (
    <div className="min-h-screen bg-creme flex flex-col items-center justify-center px-4 text-center gap-4">
      <h1 className="text-3xl font-bold text-verde">Área do Produtor</h1>
      <p className="text-gray-500 max-w-sm">
        Bem-vindo(a), {userDoc?.displayName ?? 'Profissional'}. Sua área de gestão de
        conteúdo está sendo construída.
      </p>
      <button onClick={logout} className="btn-secondary max-w-xs mt-4">
        Sair
      </button>
    </div>
  );
}
