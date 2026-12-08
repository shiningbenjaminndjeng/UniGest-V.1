// routes/annonces.js — Annonces publiées à partir de ses compétences, visibles par tous les utilisateurs
const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT a.*, u.nom, u.prenom, u.rang, u.photo, f.nom AS filiere_nom
       FROM annonces a JOIN users u ON a.user_id = u.id
       LEFT JOIN filieres f ON u.filiere_id = f.id
       ORDER BY a.created_at DESC LIMIT 100`);
    res.json({ success: true, annonces: r.rows });
  } catch (e) { res.status(500).json({ success: false, message: 'Erreur serveur' }); }
});

router.post('/', auth, async (req, res) => {
  try {
    const { titre, competence, description, contact } = req.body;
    if (!titre || !titre.trim()) return res.status(400).json({ success: false, message: 'Le titre est obligatoire' });
    const r = await pool.query(
      `INSERT INTO annonces (user_id, titre, competence, description, contact) VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [req.user.id, titre.trim().slice(0, 150), (competence || '').slice(0, 100), (description || '').slice(0, 2000), (contact || '').slice(0, 150)]);
    res.status(201).json({ success: true, annonce: r.rows[0] });
  } catch (e) { res.status(500).json({ success: false, message: 'Erreur serveur' }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const r = await pool.query('DELETE FROM annonces WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    if (!r.rowCount) return res.status(403).json({ success: false, message: 'Non autorisé' });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ success: false, message: 'Erreur serveur' }); }
});

module.exports = router;
