// src/pages/Login.jsx — Connexion (mise en page en deux colonnes)
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff, GraduationCap } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const reason = params.get('reason');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Connexion réussie');
      navigate('/dashboard');
    } catch (err) {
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

          <form onSubmit={handleSubmit} className="space-y-4">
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
        <div className="absolute rounded-full" style={{ width: 420, height: 420, background: '#fff', right: -120, top: -100, opacity: .1 }} />
        <div className="absolute" style={{ width: 300, height: 300, border: '2px solid #fff', opacity: .25, left: 60, bottom: 90, transform: 'rotate(20deg)' }} />
        <div className="absolute" style={{ width: 160, height: 160, background: '#fff', opacity: .12, right: 100, bottom: 180, transform: 'rotate(45deg)' }} />
        <div className="absolute left-12 right-12 top-12 text-white">
          <h2 className="text-3xl font-bold leading-tight max-w-md">
            Vos cours, vos notes et vos échanges au même endroit.
          </h2>
        </div>
      </div>
    </div>
  );
}
