import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Home() {
  const { currentUser } = useAuth();

  return (
    <div className="min-h-screen bg-creme flex flex-col items-center justify-center px-4 text-center gap-6">
      <h1 className="text-4xl font-bold text-verde">Bem no Trabalho</h1>
      <p className="text-gray-500 max-w-sm">
        Comunidade de apoio, informação e acolhimento para mulheres que enfrentam situações de
        violência e assédio no ambiente de trabalho.
      </p>
      {currentUser ? (
        <Link to="/dashboard" className="btn-primary max-w-xs">
          Acessar minha área
        </Link>
      ) : (
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <Link to="/cadastro/vitima" className="btn-primary">
            Entrar na comunidade
          </Link>
          <Link to="/entrar" className="btn-secondary">
            Já tenho conta
          </Link>
        </div>
      )}
    </div>
  );
}
