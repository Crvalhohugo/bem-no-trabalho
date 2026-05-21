import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import AuthLayout from '../../components/layout/AuthLayout';
import { translateFirebaseError, maskCPFCNPJ } from '../../utils/helpers';
import { ROLES } from '../../utils/roles';

const COUNCILS = [
  { value: '', label: 'Selecione o conselho profissional' },
  { value: 'OAB', label: 'OAB — Advogada/o' },
  { value: 'CRP', label: 'CRP — Psicóloga/o' },
  { value: 'CRM', label: 'CRM — Médica/o' },
  { value: 'CRO', label: 'CRO — Cirurgiã/Dentista' },
  { value: 'CREFITO', label: 'CREFITO — Fisioterapeuta' },
  { value: 'COREN', label: 'COREN — Enfermeira/o' },
  { value: 'CFP', label: 'CFP — Planejador/a Financeiro/a' },
  { value: 'CFA', label: 'CFA — Administrador/a' },
  { value: 'CRESS', label: 'CRESS — Assistente Social' },
  { value: 'Outro', label: 'Outro' },
];

export default function RegisterProfessionalPage() {
  const { registerWithEmail } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    document: '',       // CPF ou CNPJ
    council: '',
    registration: '',   // número do registro profissional
    specialty: '',
    bio: '',
  });

  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleDocument = (e) =>
    setForm((f) => ({ ...f, document: maskCPFCNPJ(e.target.value) }));

  const validate = () => {
    if (!form.name.trim()) return 'Informe seu nome completo.';
    if (!form.email) return 'Informe seu e-mail.';
    if (form.password.length < 6) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (form.password !== form.confirm) return 'As senhas não coincidem.';
    if (!form.document) return 'Informe seu CPF ou CNPJ.';
    if (!form.council) return 'Selecione seu conselho profissional.';
    if (!form.registration.trim()) return 'Informe seu número de registro profissional.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    setError('');
    setLoading(true);
    try {
      await registerWithEmail(
        form.email,
        form.password,
        form.name,
        ROLES.PRODUCER,
        {
          document: form.document,
          council: form.council,
          registration: form.registration,
          specialty: form.specialty,
          bio: form.bio,
          status: 'pending',
          profileComplete: false,
          contactSettings: {
            showEmail: false,
            showWhatsapp: false,
            whatsapp: '',
            showLinkedin: false,
            linkedin: '',
          },
        }
      );
      navigate('/produtor');
    } catch (err) {
      setError(translateFirebaseError(err.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Cadastro profissional"
      subtitle="Crie seu perfil de produtor/a de conteúdo."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <p className="alert-error">{error}</p>}

        {/* ── Dados de acesso ── */}
        <div>
          <h2 className="text-xs font-semibold text-verde uppercase tracking-widest mb-3">
            Dados de acesso
          </h2>
          <div className="space-y-4">
            <div>
              <label className="label">Nome completo</label>
              <input
                value={form.name}
                onChange={update('name')}
                placeholder="Seu nome como aparecerá no perfil"
                required
                autoComplete="name"
                className="input-field"
              />
            </div>

            <div>
              <label className="label">E-mail profissional</label>
              <input
                type="email"
                value={form.email}
                onChange={update('email')}
                placeholder="profissional@email.com"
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
                className={`input-field ${
                  form.confirm && form.confirm !== form.password ? 'input-error' : ''
                }`}
              />
            </div>
          </div>
        </div>

        {/* ── Dados profissionais ── */}
        <div className="border-t border-gray-100 pt-5">
          <h2 className="text-xs font-semibold text-verde uppercase tracking-widest mb-3">
            Dados profissionais
          </h2>
          <div className="space-y-4">
            <div>
              <label className="label">CPF ou CNPJ</label>
              <input
                value={form.document}
                onChange={handleDocument}
                placeholder="000.000.000-00"
                inputMode="numeric"
                required
                className="input-field"
              />
            </div>

            <div>
              <label className="label">Conselho profissional</label>
              <select
                value={form.council}
                onChange={update('council')}
                required
                className="input-field bg-white"
              >
                {COUNCILS.map((c) => (
                  <option key={c.value} value={c.value} disabled={!c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Número de registro</label>
              <input
                value={form.registration}
                onChange={update('registration')}
                placeholder={`Ex.: ${form.council || 'OAB'} 123.456`}
                required
                className="input-field"
              />
            </div>

            <div>
              <label className="label">Especialidade / Área de atuação</label>
              <input
                value={form.specialty}
                onChange={update('specialty')}
                placeholder="Ex.: Direito Trabalhista, Psicologia Organizacional…"
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* ── Perfil público ── */}
        <div className="border-t border-gray-100 pt-5">
          <h2 className="text-xs font-semibold text-verde uppercase tracking-widest mb-3">
            Perfil público
          </h2>
          <div>
            <div className="flex justify-between mb-1">
              <label className="label mb-0">Bio / Apresentação</label>
              <span className="text-xs text-gray-400">{form.bio.length}/400</span>
            </div>
            <textarea
              value={form.bio}
              onChange={update('bio')}
              placeholder="Conte um pouco sobre você, sua experiência e como pode ajudar…"
              maxLength={400}
              rows={4}
              className="input-field resize-none"
            />
            <p className="text-xs text-gray-400 mt-1">
              Exibida no seu perfil público. Dados de contato serão configurados depois.
            </p>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Criando conta...' : 'Criar conta profissional'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-gray-500">
        É usuária?{' '}
        <Link to="/cadastro/vitima" className="text-verde font-semibold hover:underline">
          Entrar na comunidade
        </Link>
      </p>
    </AuthLayout>
  );
}
