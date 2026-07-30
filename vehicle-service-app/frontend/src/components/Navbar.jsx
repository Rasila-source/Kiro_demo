import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        🚗 VehicleService
      </NavLink>
      <ul className="navbar-nav">
        <li><NavLink to="/" end>Dashboard</NavLink></li>
        <li><NavLink to="/bookings">Bookings</NavLink></li>
        <li><NavLink to="/bookings/new">New Booking</NavLink></li>
        <li><NavLink to="/customers">Customers</NavLink></li>
        <li><NavLink to="/vehicles">Vehicles</NavLink></li>
        <li><NavLink to="/services">Services</NavLink></li>
      </ul>
    </nav>
  );
}
