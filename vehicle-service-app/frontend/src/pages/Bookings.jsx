import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

const STATUSES = ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'];

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [statusModal, setStatusModal] = useState(null); // { bookingId, current }
  const [newStatus, setNewStatus] = useState('');

  const load = () => {
    setLoading(true);
    bookingsApi.getAll().then(setBookings).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let result = bookings;
    if (filterStatus) result = result.filter((b) => b.status === filterStatus);
    if (filterDate) result = result.filter((b) => b.date === filterDate);
    setFiltered(result);
  }, [bookings, filterStatus, filterDate]);

  const handleDelete = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await bookingsApi.delete(id);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleStatusUpdate = async () => {
    if (!newStatus) return;
    try {
      await bookingsApi.updateStatus(statusModal.bookingId, newStatus);
      setStatusModal(null);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bookings</h1>
          <p className="page-subtitle">{filtered.length} booking(s) found</p>
        </div>
        <Link to="/bookings/new" className="btn btn-primary">+ New Booking</Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="form-grid">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Filter by Status</label>
              <select className="form-control" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="">All Statuses</option>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Filter by Date</label>
              <input type="date" className="form-control" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          {loading ? (
            <div className="loading">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <p>No bookings found. <Link to="/bookings/new">Create a booking</Link></p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Customer</th><th>Vehicle</th><th>Service</th>
                  <th>Date</th><th>Time</th><th>Price</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id}>
                    <td>#{b.id}</td>
                    <td>
                      <div>{b.customer?.name ?? '—'}</div>
                      <div className="text-muted text-sm">{b.customer?.phone}</div>
                    </td>
                    <td>
                      <div>{b.vehicle ? `${b.vehicle.year} ${b.vehicle.make} ${b.vehicle.model}` : '—'}</div>
                      <div className="text-muted text-sm">{b.vehicle?.licensePlate}</div>
                    </td>
                    <td>{b.serviceType?.name ?? '—'}</td>
                    <td>{b.date}</td>
                    <td>{b.timeSlot}</td>
                    <td>${b.serviceType?.price?.toFixed(2) ?? '—'}</td>
                    <td><StatusBadge status={b.status} /></td>
                    <td>
                      <div className="btn-group">
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => { setStatusModal({ bookingId: b.id, current: b.status }); setNewStatus(b.status); }}
                        >
                          Status
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(b.id)}>✕</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {statusModal && (
        <Modal
          title="Update Booking Status"
          onClose={() => setStatusModal(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setStatusModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleStatusUpdate}>Update</button>
            </>
          }
        >
          <div className="form-group">
            <label className="form-label">New Status</label>
            <select className="form-control" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </Modal>
      )}
    </div>
  );
}
