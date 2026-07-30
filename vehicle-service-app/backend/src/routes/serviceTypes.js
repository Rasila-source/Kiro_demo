const express = require('express');
const router = express.Router();
const { db, nextId } = require('../data/db');

// GET all service types
router.get('/', (req, res) => {
  res.json(db.serviceTypes);
});

// GET service type by id
router.get('/:id', (req, res) => {
  const service = db.serviceTypes.find((s) => s.id === parseInt(req.params.id));
  if (!service) return res.status(404).json({ error: 'Service type not found' });
  res.json(service);
});

// POST create service type
router.post('/', (req, res) => {
  const { name, description, durationMinutes, price } = req.body;
  if (!name || !durationMinutes || price === undefined) {
    return res.status(400).json({ error: 'name, durationMinutes and price are required' });
  }
  const service = {
    id: nextId('serviceTypes'),
    name,
    description: description || '',
    durationMinutes: parseInt(durationMinutes),
    price: parseFloat(price),
  };
  db.serviceTypes.push(service);
  res.status(201).json(service);
});

// PUT update service type
router.put('/:id', (req, res) => {
  const idx = db.serviceTypes.findIndex((s) => s.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Service type not found' });
  db.serviceTypes[idx] = { ...db.serviceTypes[idx], ...req.body, id: db.serviceTypes[idx].id };
  res.json(db.serviceTypes[idx]);
});

// DELETE service type
router.delete('/:id', (req, res) => {
  const idx = db.serviceTypes.findIndex((s) => s.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Service type not found' });
  const [removed] = db.serviceTypes.splice(idx, 1);
  res.json(removed);
});

module.exports = router;
