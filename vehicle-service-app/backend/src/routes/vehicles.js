const express = require('express');
const router = express.Router();
const { db, nextId } = require('../data/db');

// GET all vehicles (optionally filter by customerId)
router.get('/', (req, res) => {
  const { customerId } = req.query;
  if (customerId) {
    return res.json(db.vehicles.filter((v) => v.customerId === parseInt(customerId)));
  }
  res.json(db.vehicles);
});

// GET vehicle by id
router.get('/:id', (req, res) => {
  const vehicle = db.vehicles.find((v) => v.id === parseInt(req.params.id));
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
  res.json(vehicle);
});

// POST create vehicle
router.post('/', (req, res) => {
  const { customerId, make, model, year, licensePlate, vin } = req.body;
  if (!customerId || !make || !model || !year || !licensePlate) {
    return res.status(400).json({ error: 'customerId, make, model, year and licensePlate are required' });
  }
  const customer = db.customers.find((c) => c.id === parseInt(customerId));
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  const vehicle = {
    id: nextId('vehicles'),
    customerId: parseInt(customerId),
    make,
    model,
    year: parseInt(year),
    licensePlate,
    vin: vin || '',
  };
  db.vehicles.push(vehicle);
  res.status(201).json(vehicle);
});

// PUT update vehicle
router.put('/:id', (req, res) => {
  const idx = db.vehicles.findIndex((v) => v.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Vehicle not found' });
  db.vehicles[idx] = { ...db.vehicles[idx], ...req.body, id: db.vehicles[idx].id };
  res.json(db.vehicles[idx]);
});

// DELETE vehicle
router.delete('/:id', (req, res) => {
  const idx = db.vehicles.findIndex((v) => v.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Vehicle not found' });
  const [removed] = db.vehicles.splice(idx, 1);
  res.json(removed);
});

module.exports = router;
