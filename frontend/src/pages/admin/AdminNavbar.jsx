import React from 'react';
import { Link } from 'react-router-dom';
import AMBuildersLogo from '../../components/AMBuildersLogo';

const AdminNavbar = ({ onLogout, dashboard }) => (
  <nav className="navbar navbar-expand-lg navbar-dark" style={{background:'linear-gradient(90deg,#007bff,#00c6ff)'}}>
    <div className="container">
      <Link className="navbar-brand fw-bold d-flex align-items-center" to={dashboard ? "/admin/dashboard" : "/admin/login"} style={{letterSpacing:1}}>
        <AMBuildersLogo size="small" className="me-2" />
        <div>
          <i className="bi bi-shield-lock-fill me-2"></i>
          {dashboard ? "Admin Dashboard" : "Admin Panel"}
        </div>
      </Link>
      <div className="d-flex ms-auto gap-2">
        <Link className="btn btn-outline-light rounded-pill px-3 fw-semibold" to="/">Back to Home</Link>
        {dashboard && (
          <button className="btn btn-danger rounded-pill px-3 fw-semibold ms-2" onClick={onLogout}><i className="bi bi-box-arrow-right me-1"></i>Logout</button>
        )}
      </div>
    </div>
  </nav>
);

export default AdminNavbar;
