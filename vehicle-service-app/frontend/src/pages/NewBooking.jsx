import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingsApi, customersApi, vehiclesApi, serviceTypesApi } from '../services/api';

const today = new Date().toISOString().split('T')[0];

export default function NewBooking() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    customerId: '', vehicleId: '', serviceTypeId: '', date: today, timeSlot: '', notes: '',
  });
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([customersApi.getAll(), serviceTypesApi.getAll()]).then(([c, s]) => {
      setCustomers(c);
      setServiceTypes(s);
    });
  }, []);

  // Load vehicles when customer changes
  useEffect(() => {
    if (form.customerId) {
      vehiclesApi.getAll(form.customerId).then(setVehicles);
      setForm((f) => ({ ...f, vehicleId: '' }));
    } else {
      setVehicles([]);
    }
  }, [form.customerId]);

  // Load available slots when date changes
  useEffect(() => {
    if (form.date) {
      bookingsApi.getAvailableSlots(form.date).then((data) => setAvailableSlots(data.available));
    }
  }, [form.date]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await bookingsApi.create(form);
      navigate('/bookings');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedService = serviceTypes.find((s) => s.id === parseInt(form.serviceTypeId));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">New Booking</h1>
          <p className="page-subtitle">Schedule a vehicle service appointment</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start' }}>
        <div className="card">
          <div className="card-header"><h2 className="card-title">Booking Details</h2></div>
          <div className="card-body">
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Customer *</label>
                  <select className="form-control" value={form.customerId} onChange={set('customerId')} required>
                    <option value="">Select customer…</option>
                    {customers.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Vehicle *</label>
                  <select className="form-control" value={form.vehicleId} onChange={set('vehicleId')} required disabled={!form.customerId}>
                    <option value="">Select vehicle…</option>
                    {vehicles.map((v) => <option key={v.id} value={v.id}>{v.year} {v.make} {v.model} — {v.licensePlate}</option>)}
                  </select>
                  {form.customerId && vehicles.length === 0 && (
                    <p className="text-sm text-muted mt-1">No vehicles for this customer. <a href="/vehicles">Add one</a>.</p>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Service Type *</label>
                <select className="form-control" value={form.serviceTypeId} onChange={set('serviceTypeId')} required>
                  <option value="">Select service…</option>
                  {serviceTypes.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} — ${s.price} ({s.durationMinutes} min)</option>
                  ))}
                </select>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input type="date" className="form-control" value={form.date} onChange={set('date')} min={today} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Time Slot *</label>
                  <select className="form-control" value={form.timeSlot} onChange={set('timeSlot')} required>
                    <option value="">Select time…</option>
                    {availableSlots.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {availableSlots.length === 0 && form.date && (
                    <p className="text-sm text-muted mt-1">No slots available for this date.</p>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="form-control" rows={3} value={form.notes} onChange={set('notes')} placeholder="Any special instructions…" />
              </div>

              <div className="btn-group mt-4">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Booking…' : 'Confirm Booking'}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => navigate('/bookings')}>Cancel</button>
              </div>
            </form>
          </div>
        </div>

        {/* Summary */}
        <div className="card">
          <div className="card-header"><h2 className="card-title">Summary</h2></div>
          <div className="card-body">
            {selectedService ? (
              <>
                <div className="form-group">
                  <div className="form-label">Service</div>
                  <div style={{ fontWeight: 600 }}>{selectedService.name}</div>
                  <div className="text-sm text-muted">{selectedService.description}</div>
                </div>
                <div className="form-grid">
                  <div>
                    <div className="form-label">Duration</div>
                    <div>{selectedService.durationMinutes} min</div>
                  </div>
                  <div>
                    <div className="form-label">Price</div>
                    <div style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--primary)' }}>
                      ${selectedService.price.toFixed(2)}
                    </div>
                  </div>
                </div>
                {form.date && form.timeSlot && (
                  <div className="alert alert-info mt-2">
                    📅 {form.date} at {form.timeSlot}
                  </div>
                )}
              </>
            ) : (
              <p className="text-muted text-sm">Select a service to see pricing details.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
