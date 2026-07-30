import { useState, useEffect } from 'react';
import { serviceTypesApi } from '../services/api';
import Modal from '../components/Modal';

const emptyForm = { name: '', description: '', durationMinutes: '', price: '' };

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    serviceTypesApi.getAll().then(setServices).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(emptyForm); setModal('create'); setError(''); };
  const openEdit = (s) => {
    setForm({ name: s.name, description: s.description, durationMinutes: s.durationMinutes, price: s.price });
    setModal(s); setError('');
  };
  const closeModal = () => { setModal(null); setError(''); };
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSubmitting(true);
    try {
      if (modal === 'create') {
        await serviceTypesApi.create(form);
        setSuccess('Service type created.');
      } else {
        await serviceTypesApi.update(modal.id, form);
        setSuccess('Service type updated.');
      }
      closeModal(); load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service type?')) return;
    try { await serviceTypesApi.delete(id); setSuccess('Service deleted.'); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service Types</h1>
          <p className="page-subtitle">Manage available services and pricing</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Service</button>
      </div>

      {error && !modal && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success" onClick={() => setSuccess('')}>{success}</div>}

      <div className="grid grid-2">
        {loading ? (
          <div className="loading">Loading…</div>
        ) : services.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔧</div>
            <p>No services yet. <button className="btn btn-outline btn-sm" onClick={openCreate}>Add one</button></p>
          </div>
        ) : (
          services.map((s) => (
            <div key={s.id} className="card">
              <div className="card-body">
                <div className="flex justify-between items-center mb-4">
                  <h3 style={{ fontWeight: 600, fontSize: '1rem' }}>{s.name}</h3>
                  <span style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--primary)' }}>
                    ${s.price.toFixed(2)}
                  </span>
                </div>
                <p className="text-sm text-muted mb-4">{s.description || 'No description.'}</p>
                <div className="flex gap-4 text-sm text-muted mb-4">
                  <span>⏱ {s.durationMinutes} min</span>
                </div>
                <div className="btn-group">
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(s)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>Delete</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {modal && (
        <Modal
          title={modal === 'create' ? 'Add Service Type' : 'Edit Service Type'}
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
              <label className="form-label">Service Name *</label>
              <input className="form-control" value={form.name} onChange={set('name')} required placeholder="Oil Change" />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" rows={2} value={form.description} onChange={set('description')} placeholder="Brief description…" />
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Duration (minutes) *</label>
                <input type="number" className="form-control" value={form.durationMinutes} onChange={set('durationMinutes')} required min={5} placeholder="30" />
              </div>
              <div className="form-group">
                <label className="form-label">Price ($) *</label>
                <input type="number" step="0.01" className="form-control" value={form.price} onChange={set('price')} required min={0} placeholder="49.99" />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
