// models/notificationModel.js - Gestion du stockage des notifications (JSON)
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, '../data/notifications.json');

const initDB = () => {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([]));
};

const findAll = () => {
  initDB();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
};

const findByUserId = (userId) => {
  return findAll().filter(n => n.userId === userId).sort((a, b) =>
    new Date(b.dateCreation) - new Date(a.dateCreation)
  );
};

const create = (notification) => {
  const notifications = findAll();
  const newNotif = {
    id: uuidv4(),
    ...notification,
    lue: false,
    dateCreation: new Date().toISOString()
  };
  notifications.push(newNotif);
  fs.writeFileSync(DB_PATH, JSON.stringify(notifications, null, 2));
  return newNotif;
};

module.exports = { findAll, findByUserId, create };
