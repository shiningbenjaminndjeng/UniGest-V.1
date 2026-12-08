// src/pages/Landing.jsx — Page d'accueil publique
import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

const FONCTIONS = [
  ['Cours et documents', 'Retrouvez les supports de chaque unité d’enseignement, classés par filière et par niveau.'],
  ['Notes et résultats', 'Consultez vos notes dès qu’elles sont publiées par vos professeurs.'],
  ['Messagerie et discussions', 'Échangez avec votre promotion, vos délégués et vos enseignants.'],
  ['Compétences', 'Présentez ce que vous savez faire et faites-vous remarquer par les autres étudiants.'],
];

export default function Landing() {
  return (
    <div style={{ background: '#fff', minHeight: '100vh' }}>
      <header className="flex items-center justify-between px-5 sm:px-10 py-4 border-b" style={{ borderColor: 'var(--c-border)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'var(--c-primary)' }}>
            <GraduationCap size={20} color="#fff" />
          </div>
          <span className="font-bold text-lg">UniGest</span>
        </div>
        <nav className="flex items-center gap-2">
          <Link to="/login" className="btn-ghost">Se connecter</Link>
          <Link to="/register" className="btn-primary">S'inscrire</Link>
        </nav>
      </header>

      <section className="grid lg:grid-cols-2 gap-10 px-5 sm:px-10 py-10 lg:py-16 max-w-6xl mx-auto items-center">
        <div>
          <h1 className="text-3xl sm:text-5xl font-bold leading-tight mb-5">
            La vie de votre université, réunie dans une seule application.
          </h1>
          <p className="text-base sm:text-lg mb-8 max-w-lg" style={{ color: 'var(--c-text-muted)' }}>
            Cours, notes, événements et messages : tout ce dont un étudiant ou un professeur a besoin au quotidien.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/register" className="btn-primary">Créer mon compte</Link>
            <Link to="/login" className="btn-outline">J'ai déjà un compte</Link>
          </div>
        </div>
        <div className="relative">
          <div className="absolute rounded-2xl" style={{ inset: '24px -16px -16px 24px', background: 'var(--c-primary)' }} />
          <img src="/etudiants.jpg" alt="Étudiants lançant leurs toques en l'air"
            className="relative w-full object-cover rounded-2xl" style={{ aspectRatio: '4 / 5', maxHeight: 560 }} />
        </div>
      </section>

      <section className="px-5 sm:px-10 py-12 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">Ce que vous trouverez dans UniGest</h2>
        <div>
          {FONCTIONS.map(([titre, texte]) => (
            <div key={titre} className="grid sm:grid-cols-3 gap-2 sm:gap-8 py-5 border-t" style={{ borderColor: 'var(--c-border)' }}>
              <h3 className="font-semibold">{titre}</h3>
              <p className="sm:col-span-2" style={{ color: 'var(--c-text-muted)' }}>{texte}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="px-5 sm:px-10 py-8 text-sm border-t" style={{ borderColor: 'var(--c-border)', color: 'var(--c-text-muted)' }}>
        UniGest — Gestion universitaire
      </footer>
    </div>
  );
}
