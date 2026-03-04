// models/orderModel.js - Gestion du stockage des commandes (JSON)
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../data/orders.json');

const STATUTS = ['en attente', 'confirmée', 'expédiée', 'livrée'];

const initDB = () => {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([]));
};

const findAll = () => {
  initDB();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
};

const findById = (id) => findAll().find(o => o.id === id);

const findByUserId = (userId) => findAll().filter(o => o.userId === userId);

const create = (order) => {
  const orders = findAll();
  orders.push(order);
  fs.writeFileSync(DB_PATH, JSON.stringify(orders, null, 2));
  return order;
};

const updateStatus = (id, newStatus) => {
  if (!STATUTS.includes(newStatus)) return null;
  const orders = findAll();
  const index = orders.findIndex(o => o.id === id);
  if (index === -1) return null;
  orders[index].statut = newStatus;
  orders[index].dateMiseAJour = new Date().toISOString();
  fs.writeFileSync(DB_PATH, JSON.stringify(orders, null, 2));
  return orders[index];
};

module.exports = { findAll, findById, findByUserId, create, updateStatus, STATUTS };
