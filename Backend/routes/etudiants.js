// routes/etudiants.js — Gestion des utilisateurs par filière/niveau
const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/etudiants/filiere/:filiere_id/niveau/:niveau_id
// Liste des étudiants et délégués d'un niveau
router.get('/filiere/:filiere_id/niveau/:niveau_id', auth, async (req, res) => {
  try {
    const { filiere_id, niveau_id } = req.params;
    const user = req.user;

    // Accès limité pour étudiants d'autres filières
    const autreFiliere = user.rang !== 'professeur' && parseInt(filiere_id) !== user.filiere_id;

    let query, params;
    if (autreFiliere) {
      // Lecture seule: seulement nom et prénom
      query = `
        SELECT id, nom, prenom, rang, matricule
        FROM users
        WHERE filiere_id = $1 AND niveau_id = $2 AND rang != 'professeur' AND actif = TRUE
        ORDER BY rang DESC, nom
      `;
      params = [filiere_id, niveau_id];
    } else {
      // Accès complet à sa propre filière
      query = `
        SELECT u.id, u.nom, u.prenom, u.rang, u.matricule, 
               u.photo, u.date_naissance, u.lieu_naissance, u.email,
               n.code as niveau_code
        FROM users u
        LEFT JOIN niveaux n ON u.niveau_id = n.id
        WHERE u.filiere_id = $1 AND u.niveau_id = $2 
        AND u.rang != 'professeur' AND u.actif = TRUE
        ORDER BY u.rang DESC, u.nom
      `;
      params = [filiere_id, niveau_id];
    }

    const result = await pool.query(query, params);

    res.json({
      success: true,
      etudiants: result.rows,
      total: result.rows.length,
      lecture_seule: autreFiliere
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/etudiants/filiere/:filiere_id/niveau/:niveau_id/professeurs
// Liste des professeurs qui enseignent dans ce niveau
router.get('/filiere/:filiere_id/niveau/:niveau_id/professeurs', auth, async (req, res) => {
  try {
    const { filiere_id, niveau_id } = req.params;

    const result = await pool.query(
      `SELECT DISTINCT u.id, u.nom, u.prenom, u.email,
              COUNT(DISTINCT p.ue_id) as nb_ues
       FROM users u
       JOIN professeur_ue p ON u.id = p.professeur_id
       JOIN unites_enseignement ue ON p.ue_id = ue.id
       WHERE ue.filiere_id = $1 AND ue.niveau_id = $2 AND u.actif = TRUE
       GROUP BY u.id
       ORDER BY u.nom`,
      [filiere_id, niveau_id]
    );

    res.json({ success: true, professeurs: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/etudiants/user/:id — profil public d'un utilisateur
router.get('/user/:id', auth, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT u.id, u.nom, u.prenom, u.rang, u.matricule, u.photo, f.nom AS filiere_nom, n.code AS niveau_code
       FROM users u
       LEFT JOIN filieres f ON u.filiere_id = f.id
       LEFT JOIN niveaux n ON u.niveau_id = n.id
       WHERE u.id = $1`, [req.params.id]);
    if (!r.rows.length) return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
    res.json({ success: true, user: r.rows[0] });
  } catch (e) { res.status(500).json({ success: false, message: 'Erreur serveur' }); }
});

// PUT /api/etudiants/me/photo — enregistre sa photo de profil (image réduite côté navigateur)
router.put('/me/photo', auth, async (req, res) => {
  try {
    const { photo } = req.body;
    if (photo !== null && (typeof photo !== 'string' || !/^data:image\/jpeg;base64,/.test(photo) || photo.length > 150000))
      return res.status(400).json({ success: false, message: 'Image invalide ou trop lourde' });
    await pool.query('UPDATE users SET photo = $1 WHERE id = $2', [photo, req.user.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ success: false, message: 'Erreur serveur' }); }
});

module.exports = router;