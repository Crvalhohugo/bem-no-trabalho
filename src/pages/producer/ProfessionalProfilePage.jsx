import { useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { getInitials, maskPhone } from '../../utils/helpers';
import Toggle from '../../components/ui/Toggle';

// ─── Avatar do profissional ────────────────────────────────────────────────────
function Avatar({ name, size = 'lg' }) {
  const dim = size === 'lg' ? 'w-20 h-20 text-2xl' : 'w-12 h-12 text-base';
  return (
    <div
      className={`${dim} rounded-full bg-verde text-white font-bold flex items-center justify-center shrink-0`}
    >
      {getInitials(name)}
    </div>
  );
}

// ─── Seção card ────────────────────────────────────────────────────────────────
function Section({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-menta-light p-6">
      <h2 className="text-xs font-semibold text-verde uppercase tracking-widest mb-4">
        {title}
      </h2>
      {children}
    </div>
  );
}

// ─── Página principal ──────────────────────────────────────────────────────────
export default function ProfessionalProfilePage() {
  const { currentUser, userDoc, reloadUserDoc } = useAuth();

  // Estado local espelha o Firestore; atualiza otimisticamente
  const [profile, setProfile] = useState({
    displayName: userDoc?.displayName ?? '',
    specialty: userDoc?.specialty ?? '',
    bio: userDoc?.bio ?? '',
  });

  const [contact, setContact] = useState({
    allowDirectContact: userDoc?.allowDirectContact ?? false,
    showEmail: userDoc?.contactSettings?.showEmail ?? false,
    showWhatsapp: userDoc?.contactSettings?.showWhatsapp ?? false,
    whatsapp: userDoc?.contactSettings?.whatsapp ?? '',
    showLinkedin: userDoc?.contactSettings?.showLinkedin ?? false,
    linkedin: userDoc?.contactSettings?.linkedin ?? '',
  });

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const userRef = doc(db, 'users', currentUser.uid);

  // ── Atualiza toggle de contato imediatamente no Firestore ──────────────────
  const updateContactField = async (field, value) => {
    const next = { ...contact, [field]: value };
    setContact(next);

    const firestoreUpdate =
      field === 'allowDirectContact'
        ? { allowDirectContact: value }
        : { [`contactSettings.${field}`]: value };

    try {
      await updateDoc(userRef, firestoreUpdate);
    } catch {
      // Reverte em caso de erro
      setContact(contact);
    }
  };

  // ── Salva edições de perfil ────────────────────────────────────────────────
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg('');
    try {
      await updateDoc(userRef, {
        displayName: profile.displayName.trim(),
        specialty: profile.specialty.trim(),
        bio: profile.bio.trim(),
        profileComplete: true,
      });
      await reloadUserDoc();
      setEditing(false);
      setSaveMsg('Perfil atualizado!');
      setTimeout(() => setSaveMsg(''), 3000);
    } catch {
      setSaveMsg('Erro ao salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-creme">
      {/* Topbar */}
      <header className="bg-white border-b border-menta-light sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            to="/dashboard"
            className="text-verde hover:text-verde-dark text-sm font-medium flex items-center gap-1"
          >
            ← Feed
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-sm text-gray-600 font-medium">Meu Perfil</span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        {/* ── Cabeçalho do perfil ───────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-menta-light p-6 flex items-center gap-5">
          <Avatar name={userDoc?.displayName} />
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-verde truncate">
              {userDoc?.displayName ?? 'Profissional'}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {[userDoc?.council, userDoc?.registration].filter(Boolean).join(' · ')}
            </p>
            {userDoc?.specialty && (
              <p className="text-sm text-gray-400 mt-0.5">{userDoc.specialty}</p>
            )}
          </div>
        </div>

        {/* ── Informações do perfil ─────────────────────────────────────────── */}
        <Section title="Informações do perfil">
          {saveMsg && (
            <p
              className={`mb-4 text-sm font-medium ${saveMsg.includes('Erro') ? 'text-coral' : 'text-verde'}`}
            >
              {saveMsg}
            </p>
          )}

          {editing ? (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="label">Nome exibido</label>
                <input
                  value={profile.displayName}
                  onChange={(e) => setProfile((p) => ({ ...p, displayName: e.target.value }))}
                  placeholder="Seu nome"
                  required
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Especialidade</label>
                <input
                  value={profile.specialty}
                  onChange={(e) => setProfile((p) => ({ ...p, specialty: e.target.value }))}
                  placeholder="Ex.: Direito Trabalhista, Psicologia Organizacional…"
                  className="input-field"
                />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="label mb-0">Bio</label>
                  <span className="text-xs text-gray-400">{profile.bio.length}/400</span>
                </div>
                <textarea
                  value={profile.bio}
                  onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Apresentação pública…"
                  rows={4}
                  maxLength={400}
                  className="input-field resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Salvando…' : 'Salvar'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-400 mb-1">Especialidade</p>
                <p className="text-sm text-gray-700">
                  {userDoc?.specialty || <span className="text-gray-300 italic">Não informada</span>}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">Bio</p>
                <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                  {userDoc?.bio || <span className="text-gray-300 italic">Nenhuma bio ainda</span>}
                </p>
              </div>
              <button
                onClick={() => setEditing(true)}
                className="btn-secondary max-w-xs"
              >
                Editar perfil
              </button>
            </div>
          )}
        </Section>

        {/* ── Configurações de contato ──────────────────────────────────────── */}
        <Section title="Configurações de contato">
          <div className="space-y-5">
            {/* Toggle principal */}
            <div className="p-4 rounded-xl bg-menta-xlight border border-menta">
              <Toggle
                checked={contact.allowDirectContact}
                onChange={(v) => updateContactField('allowDirectContact', v)}
                label="Aceitar Contatos Diretos"
                description="Permite que usuárias te contactem diretamente pela plataforma."
              />
            </div>

            {/* Sub-toggles (visíveis apenas quando allowDirectContact = true) */}
            {contact.allowDirectContact && (
              <div className="space-y-4 pl-1">
                {/* E-mail */}
                <Toggle
                  checked={contact.showEmail}
                  onChange={(v) => updateContactField('showEmail', v)}
                  label="Mostrar meu e-mail"
                  description={userDoc?.email ?? '—'}
                  size="sm"
                />

                {/* WhatsApp */}
                <div className="space-y-2">
                  <Toggle
                    checked={contact.showWhatsapp}
                    onChange={(v) => updateContactField('showWhatsapp', v)}
                    label="Mostrar WhatsApp"
                    size="sm"
                  />
                  {contact.showWhatsapp && (
                    <input
                      value={contact.whatsapp}
                      onChange={(e) => {
                        const v = maskPhone(e.target.value);
                        setContact((c) => ({ ...c, whatsapp: v }));
                      }}
                      onBlur={() =>
                        updateDoc(userRef, { 'contactSettings.whatsapp': contact.whatsapp })
                      }
                      placeholder="(00) 00000-0000"
                      inputMode="numeric"
                      className="input-field ml-0 max-w-xs"
                    />
                  )}
                </div>

                {/* LinkedIn */}
                <div className="space-y-2">
                  <Toggle
                    checked={contact.showLinkedin}
                    onChange={(v) => updateContactField('showLinkedin', v)}
                    label="Mostrar LinkedIn"
                    size="sm"
                  />
                  {contact.showLinkedin && (
                    <input
                      value={contact.linkedin}
                      onChange={(e) =>
                        setContact((c) => ({ ...c, linkedin: e.target.value }))
                      }
                      onBlur={() =>
                        updateDoc(userRef, { 'contactSettings.linkedin': contact.linkedin })
                      }
                      placeholder="linkedin.com/in/seu-perfil"
                      className="input-field max-w-xs"
                    />
                  )}
                </div>
              </div>
            )}

            {!contact.allowDirectContact && (
              <p className="text-xs text-gray-400 pl-1">
                Ative para controlar quais dados de contato ficam visíveis no seu perfil.
              </p>
            )}
          </div>
        </Section>

        {/* ── Dados profissionais (somente leitura) ────────────────────────── */}
        <Section title="Dados profissionais">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-gray-400 mb-1">Conselho</p>
              <p className="text-gray-700 font-medium">{userDoc?.council ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Registro</p>
              <p className="text-gray-700 font-medium">{userDoc?.registration ?? '—'}</p>
            </div>
            <div className="col-span-2">
              <p className="text-xs text-gray-400 mb-1">Documento</p>
              <p className="text-gray-700 font-medium">{userDoc?.document ?? '—'}</p>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-4">
            Para alterar seus dados profissionais, entre em contato com o suporte.
          </p>
        </Section>
      </main>
    </div>
  );
}
