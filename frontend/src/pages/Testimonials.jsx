import React, { useState, useEffect } from 'react';
import PageTransition from '../components/PageTransition.jsx';
import TestimonialForm from '../components/TestimonialForm.jsx';
import { useState as useReactState } from 'react';

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [showForm, setShowForm] = useReactState(false);
  const fetchTestimonials = async () => {
    const res = await fetch('http://localhost:8000/testimonials');
    if (res.ok) {
      setTestimonials(await res.json());
    }
  };
  useEffect(() => { fetchTestimonials(); }, []);
  return (
    <PageTransition>
      <div className="container py-5">
        <h2 className="mb-4">Testimonials</h2>
        <button className="btn btn-primary mb-4" onClick={()=>setShowForm(true)}>
          <i className="bi bi-pencil-square me-1"></i> Give Review
        </button>
        <div className="row g-4 mb-4">
          {testimonials.length === 0 ? (
            <div className="col-12 text-center text-muted">No testimonials yet.</div>
          ) : testimonials.map((t, i) => (
            <div className="col-12 col-md-4" key={i}>
              <div className="card h-100 shadow-sm text-center p-4">
                {t.photo && <img src={`http://localhost:8000${t.photo}`} alt={t.name} className="rounded-circle mx-auto mb-3" width="80" height="80" />}
                <h5 className="fw-bold mb-1">{t.name}</h5>
                <div className="mb-2">
                  {[...Array(5)].map((_, j) => (
                    <i key={j} className={`bi ${j < t.rating ? 'bi-star-fill text-warning' : 'bi-star text-secondary'}`}></i>
                  ))}
                </div>
                <p className="text-muted">"{t.review}"</p>
              </div>
            </div>
          ))}
        </div>
        {/* Testimonial Form Modal */}
        {showForm && (
          <div className="modal fade show" style={{display:'block',background:'#0008'}} tabIndex="-1">
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Share Your Experience</h5>
                  <button type="button" className="btn-close" onClick={()=>setShowForm(false)}></button>
                </div>
                <div className="modal-body">
                  <TestimonialForm onSuccess={()=>{setShowForm(false);fetchTestimonials();}} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
};

export default Testimonials;
