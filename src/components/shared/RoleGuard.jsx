import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

/**
 * Protege rotas por role.
 * allowedRoles: array de roles permitidos, ex.: ['admin', 'producer']
 * redirectTo: destino caso o role não seja suficiente
 */
export default function RoleGuard({ allowedRoles, redirectTo = '/', children }) {
  const { isAuthenticated, userRole, loading } = useAuth();

  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/entrar" replace />;
  if (!allowedRoles.includes(userRole)) return <Navigate to={redirectTo} replace />;

  return children;
}
