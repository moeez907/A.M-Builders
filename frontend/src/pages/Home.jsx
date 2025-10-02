import React from 'react';

import PageTransition from '../components/PageTransition.jsx';
import WelcomeModal from '../components/WelcomeModal.jsx';
import AMBuildersLogo from '../components/AMBuildersLogo.jsx';
import LiveChat from '../components/LiveChat.tsx';

import HomeProjects from '../components/HomeProjects.jsx';

const Home = () => (
  <PageTransition>
    <WelcomeModal />
    <section className="position-relative" style={{ minHeight: '70vh', background: 'linear-gradient(120deg, #0d6efd 60%, #198754 100%)' }}>
      <div className="position-absolute top-0 start-0 w-100 h-100" style={{ background: 'url(https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80) center/cover', opacity: 0.25, zIndex: 0 }}></div>
      <div className="container py-5 position-relative" style={{ zIndex: 1 }}>
        <div className="row align-items-center min-vh-60">
          <div className="col-lg-7 text-center text-lg-start">
            <div className="d-flex justify-content-center justify-content-lg-start mb-4">
              <AMBuildersLogo size="large" className="hero-logo animate__animated animate__zoomIn" />
            </div>
            <h1 className="display-2 fw-bold mb-3 text-light" style={{ textShadow: '0 4px 24px #0008' }}>Build Your Dream Home</h1>
            <p className="lead mb-4 text-light" style={{ textShadow: '0 2px 8px #0006' }}>Quality construction for residential, commercial, and renovation projects. Trusted, professional, and on time.</p>
            <div className="d-flex gap-3 flex-wrap justify-content-center justify-content-lg-start">
              <a href="/quote" className="btn btn-warning btn-lg px-4 shadow">Request a Quote</a>
              <a href="/contact" className="btn btn-outline-light btn-lg px-4 shadow">Book Consultation</a>
              <a href="/services" className="btn btn-success btn-lg px-4 shadow">Hire Us</a>
            </div>
          </div>
        </div>
      </div>
    </section>
    <div className="container py-5">
      <HomeProjects />
      <div className="row align-items-center">
        <div className="col-md-6 order-2 order-md-1 mt-4 mt-md-0">
          <img src="https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=800&q=80" alt="Modern Construction" className="img-fluid rounded-4 shadow-lg" style={{ maxHeight: 350, objectFit: 'cover' }} />
        </div>
        <div className="col-md-6 order-1 order-md-2 text-center text-md-start">
          <h2 className="fw-bold mb-3 text-primary">Why Choose A.M Builders?</h2>
          <ul className="list-unstyled fs-5">
            <li className="mb-2"><i className="bi bi-check-circle-fill text-success me-2"></i> Experienced & Professional Team</li>
            <li className="mb-2"><i className="bi bi-check-circle-fill text-success me-2"></i> Modern, Sustainable Solutions</li>
            <li className="mb-2"><i className="bi bi-check-circle-fill text-success me-2"></i> Transparent Pricing & Timely Delivery</li>
            <li className="mb-2"><i className="bi bi-check-circle-fill text-success me-2"></i> 100% Client Satisfaction</li>
          </ul>
        </div>
      </div>
    </div>
    
    {/* Live Chat Widget */}
    <LiveChat />
  </PageTransition>
);

export default Home;
