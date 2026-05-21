import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/firebaseConfig';
import { useAuth } from '../../contexts/AuthContext';
import { getVideoEmbed } from '../../utils/helpers';

const EMPTY = { title: '', body: '', videoUrl: '', tags: '' };

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'px-4 py-2 text-sm font-semibold rounded-xl transition-colors duration-150',
        active
          ? 'bg-verde text-white'
          : 'text-gray-500 hover:bg-menta-xlight hover:text-verde',
      ].join(' ')}
    >
      {children}
    </button>
  );
}

export default function CreatePost() {
  const { currentUser, userDoc } = useAuth();
  const [tab, setTab] = useState('article'); // 'article' | 'video'
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [open, setOpen] = useState(false);

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const parseTags = (raw) =>
    raw
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

  const validate = () => {
    if (!form.title.trim()) return 'O título é obrigatório.';
    if (tab === 'article' && !form.body.trim()) return 'O texto do artigo é obrigatório.';
    if (tab === 'video' && !form.videoUrl.trim()) return 'Informe a URL do vídeo.';
    if (tab === 'video' && !getVideoEmbed(form.videoUrl))
      return 'URL inválida. Aceito YouTube ou Vimeo.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }

    setError('');
    setLoading(true);
    try {
      await addDoc(collection(db, 'content_feed'), {
        type: tab === 'article' ? 'article' : 'video',
        title: form.title.trim(),
        body: form.body.trim() || null,
        videoUrl: tab === 'video' ? form.videoUrl.trim() : null,
        embedUrl: tab === 'video' ? getVideoEmbed(form.videoUrl) : null,
        authorId: currentUser.uid,
        authorName: userDoc?.displayName ?? 'Profissional',
        authorSpecialty: userDoc?.specialty ?? '',
        authorCouncil: userDoc?.council ?? '',
        tags: parseTags(form.tags),
        published: true,
        createdAt: serverTimestamp(),
      });
      setForm(EMPTY);
      setSuccess(true);
      setTimeout(() => { setSuccess(false); setOpen(false); }, 2000);
    } catch {
      setError('Erro ao publicar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-menta-light overflow-hidden">
      {/* Header / toggle */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-menta-xlight transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-verde flex items-center justify-center text-white text-sm font-bold">
            +
          </div>
          <span className="font-semibold text-verde">Publicar conteúdo</span>
        </div>
        <span className="text-gray-400 text-lg">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="px-6 pb-6 border-t border-menta-light">
          {/* Tabs */}
          <div className="flex gap-2 pt-4 mb-5">
            <TabButton active={tab === 'article'} onClick={() => setTab('article')}>
              Artigo / Texto
            </TabButton>
            <TabButton active={tab === 'video'} onClick={() => setTab('video')}>
              Vídeo
            </TabButton>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="alert-error">{error}</p>}
            {success && (
              <p className="alert-success">Conteúdo publicado com sucesso!</p>
            )}

            <div>
              <label className="label">Título</label>
              <input
                value={form.title}
                onChange={update('title')}
                placeholder="Título do conteúdo"
                maxLength={120}
                required
                className="input-field"
              />
            </div>

            {tab === 'article' ? (
              <div>
                <div className="flex justify-between mb-1">
                  <label className="label mb-0">Texto</label>
                  <span className="text-xs text-gray-400">{form.body.length}/3000</span>
                </div>
                <textarea
                  value={form.body}
                  onChange={update('body')}
                  placeholder="Escreva o conteúdo do artigo aqui…"
                  rows={6}
                  maxLength={3000}
                  required
                  className="input-field resize-none"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="label">URL do vídeo</label>
                  <input
                    value={form.videoUrl}
                    onChange={update('videoUrl')}
                    placeholder="https://youtube.com/watch?v=… ou https://vimeo.com/…"
                    required
                    className="input-field"
                  />
                  {form.videoUrl && !getVideoEmbed(form.videoUrl) && (
                    <p className="text-xs text-coral mt-1">
                      Formato não reconhecido — use YouTube ou Vimeo.
                    </p>
                  )}
                </div>
                <div>
                  <label className="label">Descrição (opcional)</label>
                  <textarea
                    value={form.body}
                    onChange={update('body')}
                    placeholder="Contexto sobre o vídeo…"
                    rows={3}
                    maxLength={500}
                    className="input-field resize-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="label">Tags</label>
              <input
                value={form.tags}
                onChange={update('tags')}
                placeholder="assédio, direitos trabalhistas, saúde mental (separadas por vírgula)"
                className="input-field"
              />
            </div>

            <div className="flex gap-3 pt-1">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Publicando...' : 'Publicar'}
              </button>
              <button
                type="button"
                onClick={() => { setForm(EMPTY); setError(''); setOpen(false); }}
                className="btn-secondary"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
