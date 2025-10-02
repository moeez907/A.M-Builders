import React, { useState, useEffect } from 'react';
import PageTransition from '../components/PageTransition.jsx';
import { serviceIcons } from '../utils/serviceIcons.js';

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await fetch('http://localhost:8000/services?active_only=true');
      if (response.ok) {
        const data = await response.json();
        setServices(data);
      } else {
        console.error('Failed to fetch services');
      }
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderServiceIcon = (svgIcon) => {
    if (!svgIcon) {
      return <i className="bi bi-tools display-4 mb-3 text-primary"></i>;
    }

    // If it's a key from our icon library
    if (serviceIcons[svgIcon]) {
      return (
        <div 
          className="display-4 mb-3 text-primary d-flex justify-content-center"
          dangerouslySetInnerHTML={{ __html: serviceIcons[svgIcon].svg }}
          style={{ width: '64px', height: '64px', margin: '0 auto' }}
        />
      );
    }

    // If it's raw SVG
    if (svgIcon.includes('<svg')) {
      return (
        <div 
          className="display-4 mb-3 text-primary d-flex justify-content-center"
          dangerouslySetInnerHTML={{ __html: svgIcon }}
          style={{ width: '64px', height: '64px', margin: '0 auto' }}
        />
      );
    }

    // Fallback to bootstrap icon
    return <i className={`bi ${svgIcon} display-4 mb-3 text-primary`}></i>;
  };

  return (
    <PageTransition>
      <div className="container py-5">
        <h2 className="mb-4">Our Services</h2>
        
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <div className="mt-2">Loading services...</div>
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-5">
            <i className="bi bi-exclamation-triangle display-4 text-muted mb-3"></i>
            <h4 className="text-muted">No services available</h4>
            <p className="text-muted">Services are being updated. Please check back later.</p>
          </div>
        ) : (
          <div className="row g-4">
            {services.map((service) => (
              <div className="col-12 col-md-6 col-lg-4" key={service.id}>
                <div className="card h-100 shadow-sm text-center p-4 border-0" style={{
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}>
                  {renderServiceIcon(service.svg_icon)}
                  <h5 className="fw-bold mb-3 text-primary">{service.title}</h5>
                  <p className="text-muted mb-0" style={{ lineHeight: '1.6' }}>
                    {service.description}
                  </p>
                  <div className="mt-3">
                    <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill">
                      Available Now
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <div className="text-center mt-5">
          <div className="row justify-content-center">
            <div className="col-md-8">
              <div className="bg-primary bg-gradient text-white rounded-4 p-4">
                <h4 className="mb-3">Need a Custom Solution?</h4>
                <p className="mb-4">Don't see what you're looking for? We offer custom construction solutions tailored to your specific needs.</p>
                <div className="d-flex gap-3 justify-content-center flex-wrap">
                  <a href="/quote" className="btn btn-warning btn-lg px-4">
                    <i className="bi bi-calculator me-2"></i>
                    Request Quote
                  </a>
                  <a href="/contact" className="btn btn-outline-light btn-lg px-4">
                    <i className="bi bi-chat-dots me-2"></i>
                    Contact Us
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        .card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 25px rgba(0,0,0,0.1) !important;
        }
      `}</style>
    </PageTransition>
  );
};

export default Services;
