// src/pages/Annonces.jsx — Annonces publiées à partir de ses compétences, visibles par tous
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';

const VIDE = { titre: '', competence: '', description: '', contact: '' };

export default function Annonces() {
  const { user } = useAuth();
  const [annonces, setAnnonces] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [ouvert, setOuvert] = useState(false);
  const [form, setForm] = useState(VIDE);

  const charger = () => api.get('/annonces').then(r => setAnnonces(r.data.annonces || [])).catch(() => {}).finally(() => setChargement(false));
  useEffect(() => { charger(); }, []);

  const publier = async (e) => {
    e.preventDefault();
    try { await api.post('/annonces', form); setForm(VIDE); setOuvert(false); toast.success('Annonce publiée'); charger(); }
    catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };
  const supprimer = async (id) => {
    try { await api.delete(`/annonces/${id}`); setAnnonces(a => a.filter(x => x.id !== id)); } catch { toast.error('Suppression impossible'); }
  };

  return (
    <div className="page-content max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Annonces</h1>
          <p className="text-sm" style={{ color: 'var(--c-text-muted)' }}>Proposez vos services à partir de vos compétences. Tout le monde peut les voir.</p>
        </div>
        <button className="btn-primary" onClick={() => setOuvert(!ouvert)}>{ouvert ? 'Fermer' : 'Publier une annonce'}</button>
      </div>

      {ouvert && (
        <form onSubmit={publier} className="card space-y-3">
          <input className="input" placeholder="Titre de l'annonce" value={form.titre} onChange={e => setForm({ ...form, titre: e.target.value })} required />
          <input className="input" placeholder="Compétence concernée (ex. Développement web)" value={form.competence} onChange={e => setForm({ ...form, competence: e.target.value })} />
          <textarea className="input resize-none" rows={4} placeholder="Décrivez ce que vous proposez" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <input className="input" placeholder="Contact (email, téléphone…)" value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} />
          <button type="submit" className="btn-primary">Publier</button>
        </form>
      )}

      {chargement ? (
        <p style={{ color: 'var(--c-text-muted)' }}>Chargement…</p>
      ) : annonces.length === 0 ? (
        <div className="card text-center" style={{ color: 'var(--c-text-muted)' }}>Aucune annonce pour le moment.</div>
      ) : annonces.map(a => (
        <div key={a.id} className="card">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl overflow-hidden flex items-center justify-center font-bold flex-shrink-0"
              style={{ background: 'var(--c-primary-glow)', color: 'var(--c-primary)' }}>
              {a.photo ? <img src={a.photo} alt="" className="w-full h-full object-cover" /> : <>{a.prenom?.[0]}{a.nom?.[0]}</>}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-bold">{a.titre}</h2>
              <p className="text-sm" style={{ color: 'var(--c-text-muted)' }}>
                Par <Link to={`/profil/${a.user_id}`} className="font-medium hover:underline" style={{ color: 'var(--c-text)' }}>{a.prenom} {a.nom}</Link>
                {a.filiere_nom ? ` · ${a.filiere_nom}` : ''}
              </p>
              {a.competence && <span className="skill-tag skill-tag-tech mt-2">{a.competence}</span>}
              {a.description && <p className="mt-2 text-sm whitespace-pre-wrap">{a.description}</p>}
              {a.contact && <p className="mt-2 text-sm font-medium">Contact : {a.contact}</p>}
            </div>
            {a.user_id === user.id && (
              <button onClick={() => supprimer(a.id)} className="p-2" style={{ color: 'var(--c-danger)' }} title="Supprimer"><Trash2 size={15} /></button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
