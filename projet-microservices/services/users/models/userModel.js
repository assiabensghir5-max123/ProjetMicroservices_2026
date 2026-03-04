// models/userModel.js - Gestion du stockage des utilisateurs (JSON)
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../data/users.json');

// Initialise le fichier de données s'il n'existe pas
const initDB = () => {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([]));
};

// Lire tous les utilisateurs
const findAll = () => {
  initDB();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
};

// Trouver un utilisateur par ID
const findById = (id) => {
  return findAll().find(u => u.id === id);
};

// Trouver un utilisateur par email
const findByEmail = (email) => {
  return findAll().find(u => u.email === email);
};

// Créer un utilisateur
const create = (user) => {
  const users = findAll();
  users.push(user);
  fs.writeFileSync(DB_PATH, JSON.stringify(users, null, 2));
  return user;
};

module.exports = { findAll, findById, findByEmail, create };
