import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import AuthLayout from '../../components/layout/AuthLayout';
import { translateFirebaseError } from '../../utils/helpers';
import { ROLES } from '../../utils/roles';

// Ícone de escudo (segurança / anonimato)
function ShieldIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
      />
    </svg>
  );
}

// Ícone de usuário (criar conta)
function UserIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
      />
    </svg>
  );
}

// ─── Tela de escolha inicial ─────────────────────────────────────────────────
function ChoiceStep({ onChoose }) {
  return (
    <div className="space-y-3">
      <button
        onClick={() => onChoose('account')}
        className="w-full flex items-start gap-4 p-4 rounded-2xl border-2 border-gray-100
                   hover:border-verde hover:bg-menta-xlight transition-all text-left group"
      >
        <span className="p-2 rounded-xl bg-menta-light text-verde group-hover:bg-verde group-hover:text-white transition-colors">
          <UserIcon />
        </span>
        <div>
          <p className="font-semibold text-gray-800">Criar minha conta</p>
          <p className="text-sm text-gray-500 mt-0.5">
            Acesse com e-mail e senha. Você poderá salvar seu histórico.
          </p>
        </div>
      </button>

      <button
        onClick={() => onChoose('anonymous')}
        className="w-full flex items-start gap-4 p-4 rounded-2xl border-2 border-gray-100
                   hover:border-coral hover:bg-coral-light/20 transition-all text-left group"
      >
        <span className="p-2 rounded-xl bg-coral-light text-coral-dark group-hover:bg-coral group-hover:text-white transition-colors">
          <ShieldIcon />
        </span>
        <div>
          <p className="font-semibold text-gray-800">Entrar anonimamente</p>
          <p className="text-sm text-gray-500 mt-0.5">
            Sem cadastro. Apenas um apelido. Seu anonimato é protegido.
          </p>
        </div>
      </button>

      <p className="text-center text-sm text-gray-500 pt-1">
        Já tem conta?{' '}
        <Link to="/entrar" className="text-verde font-semibold hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}

// ─── Formulário de cadastro com conta ────────────────────────────────────────
function AccountStep({ onBack }) {
  const { registerWithEmail } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError('As senhas não coincidem.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await registerWithEmail(form.email, form.password, form.name, ROLES.VICTIM);
      navigate('/dashboard');
    } catch (err) {
      setError(translateFirebaseError(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="alert-error">{error}</p>}

      <div>
        <label className="label">Como quer ser chamada?</label>
        <input
          value={form.name}
          onChange={update('name')}
          placeholder="Seu nome ou apelido"
          className="input-field"
          autoComplete="name"
        />
      </div>

      <div>
        <label className="label">E-mail</label>
        <input
          type="email"
          value={form.email}
          onChange={update('email')}
          placeholder="seu@email.com"
          required
          autoComplete="email"
          className="input-field"
        />
      </div>

      <div>
        <label className="label">Senha</label>
        <div className="relative">
          <input
            type={showPass ? 'text' : 'password'}
            value={form.password}
            onChange={update('password')}
            placeholder="Mínimo 6 caracteres"
            required
            autoComplete="new-password"
            className="input-field pr-20"
          />
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-verde"
          >
            {showPass ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
      </div>

      <div>
        <label className="label">Confirmar senha</label>
        <input
          type={showPass ? 'text' : 'password'}
          value={form.confirm}
          onChange={update('confirm')}
          placeholder="Repita a senha"
          required
          autoComplete="new-password"
          className={`input-field ${form.confirm && form.confirm !== form.password ? 'input-error' : ''}`}
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary mt-2">
        {loading ? 'Criando conta...' : 'Criar conta'}
      </button>

      <button type="button" onClick={onBack} className="btn-secondary">
        Voltar
      </button>
    </form>
  );
}

// ─── Entrada anônima com pseudônimo ──────────────────────────────────────────
function AnonymousStep({ onBack }) {
  const { registerAnonymous } = useAuth();
  const navigate = useNavigate();

  const [pseudonym, setPseudonym] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pseudonym.trim().length < 2) {
      setError('Use pelo menos 2 caracteres para o apelido.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await registerAnonymous(pseudonym.trim());
      navigate('/dashboard');
    } catch (err) {
      setError(translateFirebaseError(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Banner de segurança */}
      <div className="flex gap-3 p-4 bg-menta-light rounded-2xl border border-menta">
        <ShieldIcon />
        <p className="text-sm text-verde">
          <strong>Seu anonimato é protegido.</strong> Não pedimos nenhum dado pessoal.
          Nenhum e-mail, nome real ou documento.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="alert-error">{error}</p>}

        <div>
          <label className="label">Escolha um apelido</label>
          <input
            value={pseudonym}
            onChange={(e) => setPseudonym(e.target.value)}
            placeholder="Ex: Girassol, Lua, Borboleta..."
            maxLength={30}
            required
            autoFocus
            className="input-field"
          />
          <p className="text-xs text-gray-400 mt-1">
            Este é o único dado que guardaremos.
          </p>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Entrando...' : 'Entrar anonimamente'}
        </button>

        <button type="button" onClick={onBack} className="btn-secondary">
          Voltar
        </button>
      </form>
    </div>
  );
}

// ─── Página principal ─────────────────────────────────────────────────────────
export default function RegisterVictimPage() {
  const [step, setStep] = useState('choice'); // 'choice' | 'account' | 'anonymous'

  const subtitles = {
    choice: 'Como você prefere acessar a plataforma?',
    account: 'Crie uma conta para salvar seu histórico.',
    anonymous: 'Nenhum dado pessoal necessário.',
  };

  return (
    <AuthLayout title="Entrar na comunidade" subtitle={subtitles[step]}>
      {step === 'choice' && <ChoiceStep onChoose={setStep} />}
      {step === 'account' && <AccountStep onBack={() => setStep('choice')} />}
      {step === 'anonymous' && <AnonymousStep onBack={() => setStep('choice')} />}
    </AuthLayout>
  );
}
