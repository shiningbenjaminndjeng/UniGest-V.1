// src/pages/Login.jsx — Connexion (mise en page en deux colonnes)
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { Eye, EyeOff, GraduationCap } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const reason = params.get('reason');
  const [reinsc, setReinsc] = useState(false);
  const [niveaux, setNiveaux] = useState([]);
  const [dispo, setDispo] = useState({ annees: [], prochaine: null });
  const [anneeId, setAnneeId] = useState('');
  const [niveauId, setNiveauId] = useState('');

  const ouvrirReinscription = async () => {
    try {
      const [n, d] = await Promise.all([api.get('/niveaux'), api.get('/auth/annees-disponibles')]);
      setNiveaux(n.data.niveaux || []);
      setDispo({ annees: d.data.annees || [], prochaine: d.data.prochaine });
      setAnneeId(d.data.annees?.[0]?.id || '');
    } catch { /* la liste restera vide */ }
    setReinsc(true);
  };

  const reinscrire = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/reinscription', { email: form.email, password: form.password, niveau_id: niveauId, annee_scolaire_id: anneeId || undefined });
      await login(form.email, form.password);
      toast.success('Bienvenue dans la nouvelle année');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Réinscription impossible');
    } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Connexion réussie');
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.data?.code === 'ANNEE_TERMINEE') { await ouvrirReinscription(); return; }
      toast.error(err.response?.data?.message || 'Email ou mot de passe incorrect');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2" style={{ background: '#fff' }}>
      <div className="flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'var(--c-primary)' }}>
            <GraduationCap size={20} color="#fff" />
          </div>
          <span className="font-bold text-lg">UniGest</span>
        </div>

        <div className="w-full max-w-sm mx-auto py-10">
          <h1 className="text-2xl font-bold mb-1">Connexion</h1>
          <p className="text-sm mb-6" style={{ color: 'var(--c-text-muted)' }}>
            Accédez à votre espace universitaire.
          </p>

          {reason === 'annee_terminee' && (
            <div className="mb-4 p-3 rounded-lg text-sm"
              style={{ background: 'var(--c-danger-glow)', color: 'var(--c-danger)' }}>
              Votre année scolaire est terminée. Réenregistrez-vous pour la nouvelle année.
            </div>
          )}

          {reinsc && (
            <form onSubmit={reinscrire} className="space-y-4">
              <div className="p-3 rounded-lg text-sm" style={{ background: 'var(--c-warning-glow)', color: 'var(--c-warning)' }}>
                Votre année scolaire est terminée. Choisissez votre niveau pour passer à la nouvelle année avec le même compte.
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Nouvelle année scolaire</label>
                {dispo.annees.length > 0 ? (
                  <select className="select" value={anneeId} onChange={e => setAnneeId(e.target.value)}>
                    {dispo.annees.map(a => <option key={a.id} value={a.id}>{a.libelle}</option>)}
                  </select>
                ) : (
                  <p className="text-sm font-semibold">{dispo.prochaine?.libelle}
                    <span className="font-normal" style={{ color: 'var(--c-text-muted)' }}> (ouverte à votre réinscription)</span>
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Niveau scolaire</label>
                <select className="select" required value={niveauId} onChange={e => setNiveauId(e.target.value)}>
                  <option value="">Choisir votre niveau</option>
                  {niveaux.map(n => <option key={n.id} value={n.id}>{n.libelle}</option>)}
                </select>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Réinscription en cours' : 'Passer à la nouvelle année'}</button>
              <button type="button" className="btn-ghost w-full" onClick={() => setReinsc(false)}>Annuler</button>
            </form>
          )}

          <form onSubmit={handleSubmit} className={reinsc ? 'hidden' : 'space-y-4'}>
            <div>
              <label className="block text-sm font-medium mb-1.5">Adresse email</label>
              <input type="email" className="input" placeholder="nom@exemple.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Mot de passe</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} className="input pr-11"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--c-text-muted)' }}
                  aria-label={showPass ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full" style={{ opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Connexion en cours' : 'Se connecter'}
            </button>
          </form>
        </div>

        <p className="text-sm" style={{ color: 'var(--c-text-muted)' }}>
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-semibold" style={{ color: 'var(--c-primary)' }}>S'inscrire</Link>
        </p>
      </div>

      <div className="hidden lg:block relative overflow-hidden" style={{ background: 'var(--c-primary)' }}>
        <img src="/etudiants.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(47,85,164,.92), rgba(47,85,164,.25))' }} />
        <div className="absolute left-12 right-12 top-12 text-white">
          <h2 className="text-3xl font-bold leading-tight max-w-md">
            Vos cours, vos notes et vos échanges au même endroit.
          </h2>
        </div>
      </div>
    </div>
  );
}
