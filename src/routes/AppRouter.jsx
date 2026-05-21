import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROLES } from '../utils/roles';
import RoleGuard from '../components/shared/RoleGuard';

import LoginPage from '../pages/auth/LoginPage';
import RegisterVictimPage from '../pages/auth/RegisterVictimPage';
import RegisterProfessionalPage from '../pages/auth/RegisterProfessionalPage';
import Home from '../pages/Home';
import FeedPage from '../pages/FeedPage';
import ForumsListPage from '../pages/ForumsListPage';
import ForumRoomPage from '../pages/ForumRoomPage';
import ProfessionalsDirectoryPage from '../pages/ProfessionalsDirectoryPage';
import PrivateChatPage from '../pages/PrivateChatPage';
import ProducerDashboard from '../pages/producer/Dashboard';
import ProfessionalProfilePage from '../pages/producer/ProfessionalProfilePage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';

// Apenas usuários sem nenhuma sessão Firebase ativa
function GuestRoute({ children }) {
  const { currentUser, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (currentUser) return <Navigate to="/dashboard" replace />;
  return children;
}

// Exige qualquer sessão Firebase (inclusive anônima)
function AuthRoute({ children }) {
  const { currentUser, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!currentUser) return <Navigate to="/entrar" replace />;
  return children;
}

function PageLoader() {
  return (
    <div className="min-h-screen bg-creme flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-menta border-t-verde animate-spin" />
        <span className="text-verde font-medium text-sm">Carregando...</span>
      </div>
    </div>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Públicas */}
      <Route path="/" element={<Home />} />
      <Route path="/entrar" element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/cadastro/vitima" element={<GuestRoute><RegisterVictimPage /></GuestRoute>} />
      <Route path="/cadastro/profissional" element={<GuestRoute><RegisterProfessionalPage /></GuestRoute>} />

      {/* Feed principal — aceita sessão anônima e autenticada */}
      <Route path="/dashboard" element={<AuthRoute><FeedPage /></AuthRoute>} />

      {/* Fóruns */}
      <Route path="/forum" element={<AuthRoute><ForumsListPage /></AuthRoute>} />
      <Route path="/forum/:forumId" element={<AuthRoute><ForumRoomPage /></AuthRoute>} />

      {/* Diretório de especialistas + chat privado */}
      <Route path="/profissionais" element={<AuthRoute><ProfessionalsDirectoryPage /></AuthRoute>} />
      <Route path="/chat/:professionalId" element={<AuthRoute><PrivateChatPage /></AuthRoute>} />

      {/* Perfil do profissional — mais específico que /produtor/* */}
      <Route
        path="/produtor/perfil"
        element={
          <RoleGuard allowedRoles={[ROLES.PRODUCER, ROLES.ADMIN]} redirectTo="/dashboard">
            <ProfessionalProfilePage />
          </RoleGuard>
        }
      />

      {/* Área do Produtor de Conteúdo */}
      <Route
        path="/produtor/*"
        element={
          <RoleGuard allowedRoles={[ROLES.PRODUCER, ROLES.ADMIN]} redirectTo="/dashboard">
            <ProducerDashboard />
          </RoleGuard>
        }
      />

      {/* Área Admin */}
      <Route
        path="/admin/*"
        element={
          <RoleGuard allowedRoles={[ROLES.ADMIN]} redirectTo="/dashboard">
            <AdminDashboardPage />
          </RoleGuard>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
