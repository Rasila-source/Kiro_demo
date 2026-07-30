const express = require('express');
const router = express.Router();
const { db, nextId } = require('../data/db');

// GET all customers
router.get('/', (req, res) => {
  res.json(db.customers);
});

// GET customer by id
router.get('/:id', (req, res) => {
  const customer = db.customers.find((c) => c.id === parseInt(req.params.id));
  if (!customer) return res.status(404).json({ error: 'Customer not found' });
  res.json(customer);
});

// POST create customer
router.post('/', (req, res) => {
  const { name, email, phone } = req.body;
  if (!name || !email || !phone) {
    return res.status(400).json({ error: 'name, email and phone are required' });
  }
  if (db.customers.find((c) => c.email === email)) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const customer = { id: nextId('customers'), name, email, phone };
  db.customers.push(customer);
  res.status(201).json(customer);
});

// PUT update customer
router.put('/:id', (req, res) => {
  const idx = db.customers.findIndex((c) => c.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Customer not found' });
  db.customers[idx] = { ...db.customers[idx], ...req.body, id: db.customers[idx].id };
  res.json(db.customers[idx]);
});

// DELETE customer
router.delete('/:id', (req, res) => {
  const idx = db.customers.findIndex((c) => c.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Customer not found' });
  const [removed] = db.customers.splice(idx, 1);
  res.json(removed);
});

module.exports = router;
