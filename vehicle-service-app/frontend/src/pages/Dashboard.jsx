import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi, customersApi, vehiclesApi } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const [stats, setStats] = useState({ bookings: 0, customers: 0, vehicles: 0, pending: 0 });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([bookingsApi.getAll(), customersApi.getAll(), vehiclesApi.getAll()])
      .then(([bookings, customers, vehicles]) => {
        setStats({
          bookings: bookings.length,
          customers: customers.length,
          vehicles: vehicles.length,
          pending: bookings.filter((b) => b.status === 'pending').length,
        });
        setRecentBookings(
          [...bookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard…</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Vehicle Service Booking Overview</p>
        </div>
        <Link to="/bookings/new" className="btn btn-primary">+ New Booking</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Bookings</div>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>{stats.bookings}</div>
          <div className="stat-sub">All time</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{stats.pending}</div>
          <div className="stat-sub">Awaiting confirmation</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Customers</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.customers}</div>
          <div className="stat-sub">Registered</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Vehicles</div>
          <div className="stat-value">{stats.vehicles}</div>
          <div className="stat-sub">On record</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Bookings</h2>
          <Link to="/bookings" className="btn btn-outline btn-sm">View All</Link>
        </div>
        <div className="table-wrapper">
          {recentBookings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <p>No bookings yet. <Link to="/bookings/new">Create one</Link></p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Customer</th><th>Vehicle</th><th>Service</th>
                  <th>Date</th><th>Time</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td>#{b.id}</td>
                    <td>{b.customer?.name ?? '—'}</td>
                    <td>{b.vehicle ? `${b.vehicle.make} ${b.vehicle.model}` : '—'}</td>
                    <td>{b.serviceType?.name ?? '—'}</td>
                    <td>{b.date}</td>
                    <td>{b.timeSlot}</td>
                    <td><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
