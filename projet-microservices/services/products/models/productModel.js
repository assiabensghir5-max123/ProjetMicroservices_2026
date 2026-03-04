// models/productModel.js - Gestion du stockage des produits (JSON)
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../data/products.json');

// Données initiales pour les tests
const INITIAL_PRODUCTS = [
  {
    id: 'prod-001',
    nom: 'Laptop Pro 15',
    description: 'Ordinateur portable haute performance',
    prix: 1299.99,
    quantiteStock: 50,
    categorie: 'Informatique',
    dateCreation: new Date().toISOString()
  },
  {
    id: 'prod-002',
    nom: 'Casque Bluetooth',
    description: 'Casque sans fil avec réduction de bruit',
    prix: 149.99,
    quantiteStock: 100,
    categorie: 'Audio',
    dateCreation: new Date().toISOString()
  },
  {
    id: 'prod-003',
    nom: 'Smartphone X12',
    description: 'Smartphone dernière génération',
    prix: 899.99,
    quantiteStock: 75,
    categorie: 'Téléphonie',
    dateCreation: new Date().toISOString()
  }
];

const initDB = () => {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_PRODUCTS, null, 2));
  }
};

const findAll = () => {
  initDB();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
};

const findById = (id) => findAll().find(p => p.id === id);

const create = (product) => {
  const products = findAll();
  products.push(product);
  fs.writeFileSync(DB_PATH, JSON.stringify(products, null, 2));
  return product;
};

const update = (id, updates) => {
  const products = findAll();
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...updates };
  fs.writeFileSync(DB_PATH, JSON.stringify(products, null, 2));
  return products[index];
};

// Décrémente le stock pour une liste de produits commandés
const decrementStock = (orderProducts) => {
  const products = findAll();
  for (const orderProduct of orderProducts) {
    const index = products.findIndex(p => p.id === orderProduct.productId);
    if (index !== -1) {
      products[index].quantiteStock = Math.max(0, products[index].quantiteStock - orderProduct.quantite);
      console.log(`[Products] Stock mis à jour: ${products[index].nom} -> ${products[index].quantiteStock} restants`);
    }
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(products, null, 2));
};

module.exports = { findAll, findById, create, update, decrementStock };
