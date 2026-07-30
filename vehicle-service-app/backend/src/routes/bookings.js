const express = require('express');
const router = express.Router();
const { db, nextId } = require('../data/db');

const VALID_STATUSES = ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'];

// GET all bookings (optional filters: customerId, status, date)
router.get('/', (req, res) => {
  let results = db.bookings;
  const { customerId, status, date } = req.query;
  if (customerId) results = results.filter((b) => b.customerId === parseInt(customerId));
  if (status) results = results.filter((b) => b.status === status);
  if (date) results = results.filter((b) => b.date === date);

  // Enrich with related data
  const enriched = results.map((b) => ({
    ...b,
    customer: db.customers.find((c) => c.id === b.customerId) || null,
    vehicle: db.vehicles.find((v) => v.id === b.vehicleId) || null,
    serviceType: db.serviceTypes.find((s) => s.id === b.serviceTypeId) || null,
  }));
  res.json(enriched);
});

// GET booking by id
router.get('/:id', (req, res) => {
  const booking = db.bookings.find((b) => b.id === parseInt(req.params.id));
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  res.json({
    ...booking,
    customer: db.customers.find((c) => c.id === booking.customerId) || null,
    vehicle: db.vehicles.find((v) => v.id === booking.vehicleId) || null,
    serviceType: db.serviceTypes.find((s) => s.id === booking.serviceTypeId) || null,
  });
});

// POST create booking
router.post('/', (req, res) => {
  const { customerId, vehicleId, serviceTypeId, date, timeSlot, notes } = req.body;
  if (!customerId || !vehicleId || !serviceTypeId || !date || !timeSlot) {
    return res.status(400).json({ error: 'customerId, vehicleId, serviceTypeId, date and timeSlot are required' });
  }

  const customer = db.customers.find((c) => c.id === parseInt(customerId));
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  const vehicle = db.vehicles.find((v) => v.id === parseInt(vehicleId));
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

  const serviceType = db.serviceTypes.find((s) => s.id === parseInt(serviceTypeId));
  if (!serviceType) return res.status(404).json({ error: 'Service type not found' });

  // Check slot availability
  const conflict = db.bookings.find(
    (b) => b.date === date && b.timeSlot === timeSlot && b.status !== 'cancelled'
  );
  if (conflict) {
    return res.status(409).json({ error: 'Time slot already booked' });
  }

  const booking = {
    id: nextId('bookings'),
    customerId: parseInt(customerId),
    vehicleId: parseInt(vehicleId),
    serviceTypeId: parseInt(serviceTypeId),
    date,
    timeSlot,
    status: 'pending',
    notes: notes || '',
    createdAt: new Date().toISOString(),
  };
  db.bookings.push(booking);
  res.status(201).json({ ...booking, customer, vehicle, serviceType });
});

// PATCH update booking status
router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
  }
  const idx = db.bookings.findIndex((b) => b.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Booking not found' });
  db.bookings[idx].status = status;
  res.json(db.bookings[idx]);
});

// PUT update booking
router.put('/:id', (req, res) => {
  const idx = db.bookings.findIndex((b) => b.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Booking not found' });
  db.bookings[idx] = { ...db.bookings[idx], ...req.body, id: db.bookings[idx].id };
  res.json(db.bookings[idx]);
});

// DELETE booking
router.delete('/:id', (req, res) => {
  const idx = db.bookings.findIndex((b) => b.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Booking not found' });
  const [removed] = db.bookings.splice(idx, 1);
  res.json(removed);
});

// GET available time slots for a date
router.get('/available-slots/:date', (req, res) => {
  const { date } = req.params;
  const allSlots = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  ];
  const booked = db.bookings
    .filter((b) => b.date === date && b.status !== 'cancelled')
    .map((b) => b.timeSlot);
  const available = allSlots.filter((s) => !booked.includes(s));
  res.json({ date, available, booked });
});

module.exports = router;
