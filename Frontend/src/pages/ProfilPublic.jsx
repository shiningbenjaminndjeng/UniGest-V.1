// src/pages/ProfilPublic.jsx — Profil d'un autre utilisateur (clic sur un nom)
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../utils/api';
import { useSocket } from '../contexts/SocketContext';

export default function ProfilPublic() {
  const { id } = useParams();
  const { enLigne } = useSocket();
  const [u, setU] = useState(null);
  const [comp, setComp] = useState(null);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    setU(null); setComp(null); setErreur(false);
    api.get(`/etudiants/user/${id}`).then(r => setU(r.data.user)).catch(() => setErreur(true));
    api.get(`/competences/user/${id}`).then(r => setComp(r.data.competence)).catch(() => {});
  }, [id]);

  if (erreur) return <div className="page-content"><p>Profil introuvable.</p></div>;
  if (!u) return <div className="page-content"><p style={{ color: 'var(--c-text-muted)' }}>Chargement…</p></div>;

  return (
    <div className="page-content max-w-3xl mx-auto space-y-4">
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl overflow-hidden flex items-center justify-center text-xl font-bold"
            style={{ background: 'var(--c-primary-glow)', color: 'var(--c-primary)' }}>
            {u.photo ? <img src={u.photo} alt="" className="w-full h-full object-cover" /> : <>{u.prenom?.[0]}{u.nom?.[0]}</>}
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold">{u.prenom} {u.nom}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className={`badge badge-${u.rang}`}>{u.rang}</span>
              {enLigne?.has(u.id) && <span className="text-sm font-medium" style={{ color: 'var(--c-success)' }}>En ligne</span>}
              {u.matricule && <span className="text-sm" style={{ color: 'var(--c-text-muted)' }}>{u.matricule}</span>}
            </div>
            <p className="text-sm mt-1" style={{ color: 'var(--c-text-muted)' }}>
              {[u.filiere_nom, u.niveau_code].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Link to="/messagerie" className="btn-primary">Envoyer un message</Link>
          <Link to="/etudiants" className="btn-outline">Retour à la liste</Link>
        </div>
      </div>

      <div className="card">
        <h2 className="font-bold mb-3">Compétences</h2>
        {comp?.items?.length ? (
          <div className="flex flex-wrap gap-2">
            {comp.items.map(i => <span key={i.id} className="skill-tag">{i.libelle}</span>)}
          </div>
        ) : (
          <p className="text-sm" style={{ color: 'var(--c-text-muted)' }}>Aucune compétence renseignée.</p>
        )}
      </div>
    </div>
  );
}
