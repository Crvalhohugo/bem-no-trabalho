import { useAuth } from '../../contexts/AuthContext';

export default function AdminDashboard() {
  const { userDoc, logout } = useAuth();

  return (
    <div className="min-h-screen bg-creme flex flex-col items-center justify-center px-4 text-center gap-4">
      <h1 className="text-3xl font-bold text-verde">Painel Admin</h1>
      <p className="text-gray-500 max-w-sm">
        Olá, {userDoc?.displayName ?? 'Admin'}. O painel administrativo está em desenvolvimento.
      </p>
      <button onClick={logout} className="btn-secondary max-w-xs mt-4">
        Sair
      </button>
    </div>
  );
}
