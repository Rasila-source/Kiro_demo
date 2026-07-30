import { useState, useEffect } from 'react';
import { vehiclesApi, customersApi } from '../services/api';
import Modal from '../components/Modal';

const emptyForm = { customerId: '', make: '', model: '', year: '', licensePlate: '', vin: '' };

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [filterCustomer, setFilterCustomer] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([vehiclesApi.getAll(), customersApi.getAll()])
      .then(([v, c]) => { setVehicles(v); setCustomers(c); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(emptyForm); setModal('create'); setError(''); };
  const openEdit = (v) => {
    setForm({ customerId: v.customerId, make: v.make, model: v.model, year: v.year, licensePlate: v.licensePlate, vin: v.vin || '' });
    setModal(v); setError('');
  };
  const closeModal = () => { setModal(null); setError(''); };
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSubmitting(true);
    try {
      if (modal === 'create') {
        await vehiclesApi.create(form);
        setSuccess('Vehicle added.');
      } else {
        await vehiclesApi.update(modal.id, form);
        setSuccess('Vehicle updated.');
      }
      closeModal(); load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle?')) return;
    try { await vehiclesApi.delete(id); setSuccess('Vehicle deleted.'); load(); }
    catch (e) { setError(e.message); }
  };

  const getCustomerName = (id) => customers.find((c) => c.id === id)?.name ?? '—';
  const displayed = filterCustomer
    ? vehicles.filter((v) => v.customerId === parseInt(filterCustomer))
    : vehicles;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Vehicles</h1>
          <p className="page-subtitle">{displayed.length} vehicle(s)</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Vehicle</button>
      </div>

      {error && !modal && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success" onClick={() => setSuccess('')}>{success}</div>}

      <div className="card mb-4">
        <div className="card-body">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Filter by Customer</label>
            <select className="form-control" value={filterCustomer} onChange={(e) => setFilterCustomer(e.target.value)}>
              <option value="">All Customers</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          {loading ? (
            <div className="loading">Loading…</div>
          ) : displayed.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🚗</div>
              <p>No vehicles found. <button className="btn btn-outline btn-sm" onClick={openCreate}>Add one</button></p>
            </div>
          ) : (
            <table>
              <thead>
                <tr><th>#</th><th>Customer</th><th>Vehicle</th><th>Year</th><th>Plate</th><th>VIN</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {displayed.map((v) => (
                  <tr key={v.id}>
                    <td>{v.id}</td>
                    <td>{getCustomerName(v.customerId)}</td>
                    <td style={{ fontWeight: 500 }}>{v.make} {v.model}</td>
                    <td>{v.year}</td>
                    <td>{v.licensePlate}</td>
                    <td className="text-muted text-sm">{v.vin || '—'}</td>
                    <td>
                      <div className="btn-group">
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(v)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(v.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <Modal
          title={modal === 'create' ? 'Add Vehicle' : 'Edit Vehicle'}
          onClose={closeModal}
          footer={
            <>
              <button className="btn btn-outline" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Saving…' : 'Save'}
              </button>
            </>
          }
        >
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Customer *</label>
              <select className="form-control" value={form.customerId} onChange={set('customerId')} required>
                <option value="">Select customer…</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Make *</label>
                <input className="form-control" value={form.make} onChange={set('make')} required placeholder="Toyota" />
              </div>
              <div className="form-group">
                <label className="form-label">Model *</label>
                <input className="form-control" value={form.model} onChange={set('model')} required placeholder="Camry" />
              </div>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Year *</label>
                <input type="number" className="form-control" value={form.year} onChange={set('year')} required min={1990} max={2030} placeholder="2022" />
              </div>
              <div className="form-group">
                <label className="form-label">License Plate *</label>
                <input className="form-control" value={form.licensePlate} onChange={set('licensePlate')} required placeholder="ABC-1234" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">VIN</label>
              <input className="form-control" value={form.vin} onChange={set('vin')} placeholder="Optional" maxLength={17} />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
