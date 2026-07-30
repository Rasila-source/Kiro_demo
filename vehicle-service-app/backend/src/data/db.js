// In-memory database
const db = {
  customers: [
    { id: 1, name: 'John Doe', email: 'john@example.com', phone: '555-0101' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '555-0102' },
  ],
  vehicles: [
    { id: 1, customerId: 1, make: 'Toyota', model: 'Camry', year: 2020, licensePlate: 'ABC-1234', vin: '1HGCM82633A123456' },
    { id: 2, customerId: 2, make: 'Honda', model: 'Civic', year: 2019, licensePlate: 'XYZ-5678', vin: '2T1BURHE0JC123456' },
  ],
  serviceTypes: [
    { id: 1, name: 'Oil Change', description: 'Full synthetic oil change with filter', durationMinutes: 30, price: 49.99 },
    { id: 2, name: 'Tire Rotation', description: 'Rotate all four tires', durationMinutes: 45, price: 29.99 },
    { id: 3, name: 'Brake Inspection', description: 'Full brake system inspection', durationMinutes: 60, price: 39.99 },
    { id: 4, name: 'Full Service', description: 'Comprehensive vehicle service package', durationMinutes: 120, price: 149.99 },
    { id: 5, name: 'AC Service', description: 'Air conditioning check and recharge', durationMinutes: 90, price: 89.99 },
  ],
  bookings: [
    {
      id: 1,
      customerId: 1,
      vehicleId: 1,
      serviceTypeId: 1,
      date: '2026-08-05',
      timeSlot: '09:00',
      status: 'confirmed',
      notes: 'Use synthetic oil',
      createdAt: new Date().toISOString(),
    },
  ],
  counters: { customers: 2, vehicles: 2, serviceTypes: 5, bookings: 1 },
};

const nextId = (entity) => {
  db.counters[entity] += 1;
  return db.counters[entity];
};

module.exports = { db, nextId };
