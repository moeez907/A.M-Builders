import React, { useState } from 'react';
import PageTransition from '../components/PageTransition.jsx';
import { API_BASE_URL } from '../config/api.js';

const Quote = () => {
  const [form, setForm] = useState({ name: '', phone: '', service_type: '', area: '', budget: '' });
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState('');


  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };


  const handleSubmit = async e => {
    e.preventDefault();
    setStatus('');
    setSubmitted(false);
    
    // Validate required fields
    if (!form.name || !form.phone || !form.service_type || !form.area || !form.budget) {
      setStatus('Please fill all fields.');
      return;
    }
    
    console.log('🔄 Submitting quote request:', form);
    
    // First test basic server connectivity
    try {
      console.log('🔗 Testing server connectivity...');
      const testRes = await fetch(`${API_BASE_URL}/testimonials`, { method: 'GET' });
      console.log('📡 Server test response:', testRes.status, testRes.statusText);
    } catch (connectError) {
      console.error('❌ Server connectivity failed:', connectError);
      setStatus('Cannot connect to server. Please ensure the backend is running on port 8000.');
      return;
    }
    
    try {
      console.log('🚀 Attempting quote submission to quotes endpoint...');
      const res = await fetch(`${API_BASE_URL}/messages/quote`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          service_type: form.service_type,
          area: String(form.area),
          budget: String(form.budget)
        }),
      });
      
      console.log('📡 Quote response status:', res.status, res.statusText);
      
      if (res.ok) {
        const responseData = await res.json();
        console.log('✅ Quote submitted successfully to QUOTES endpoint:', responseData);
        console.log('🎯 This should appear in admin dashboard QUOTES section, not messages!');
        setSubmitted(true);
        setStatus('Quote request submitted successfully! Check admin dashboard quotes section.');
        setForm({ name: '', phone: '', service_type: '', area: '', budget: '' });
      } else {
        const errorText = await res.text();
        console.error('❌ Quote submission failed:', res.status, errorText);
        console.error('❌ Failed data sent to quote endpoint:', {
          name: form.name,
          phone: form.phone,
          service_type: form.service_type,
          area: String(form.area),
          budget: String(form.budget)
        });
        setStatus(`Failed to submit quote request. Error: ${res.status} ${res.statusText}`);
      }
    } catch (err) {
      console.error('❌ Quote submission error:', err);
      console.log('🔄 Attempting fallback to contact endpoint...');
      
      // Fallback: Use contact endpoint with formatted message
      try {
        const fallbackMessage = `QUOTE REQUEST
Name: ${form.name}
Phone: ${form.phone}
Service Type: ${form.service_type}
Area: ${form.area} sq ft
Budget: Rs. ${form.budget}

This is a quote request submitted via the quote form.`;

        const fallbackRes = await fetch(`${API_BASE_URL}/messages/contact`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name: form.name,
            email: `${form.phone}@quote.request`, // Use phone as identifier
            message: fallbackMessage
          }),
        });
        
        if (fallbackRes.ok) {
          const responseData = await fallbackRes.json();
          console.log('✅ Quote submitted via contact fallback:', responseData);
          setSubmitted(true);
          setStatus('Quote request submitted successfully!');
          setForm({ name: '', phone: '', service_type: '', area: '', budget: '' });
        } else {
          console.error('❌ Fallback also failed:', fallbackRes.status);
          setStatus(`Failed to submit quote request. Error: ${err.message}`);
        }
      } catch (fallbackErr) {
        console.error('❌ Fallback submission also failed:', fallbackErr);
        setStatus(`Failed to submit quote request. Error: ${err.message}`);
      }
    }
  };

  return (
    <PageTransition>
      <div className="container py-5">
        <h2 className="mb-4">Request a Quote</h2>
        <form className="row g-3" onSubmit={handleSubmit}>
          <div className="col-md-6">
            <label htmlFor="name" className="form-label">Name</label>
            <input type="text" className="form-control" id="name" name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="col-md-6">
            <label htmlFor="phone" className="form-label">Phone Number</label>
            <input type="tel" className="form-control" id="phone" name="phone" value={form.phone} onChange={handleChange} required placeholder="+92 300 1234567" />
          </div>
          <div className="col-md-4">
            <label htmlFor="service_type" className="form-label">Service Type</label>
            <select className="form-select" id="service_type" name="service_type" value={form.service_type} onChange={handleChange} required>
              <option value="">Choose...</option>
              <option value="Residential">Residential</option>
              <option value="Commercial">Commercial</option>
              <option value="Renovation">Renovation</option>
              <option value="Masonry">Masonry</option>
              <option value="Electrical">Electrical</option>
              <option value="Plumbing">Plumbing</option>
            </select>
          </div>
          <div className="col-md-4">
            <label htmlFor="area" className="form-label">Area / Size (sq ft)</label>
            <input type="number" className="form-control" id="area" name="area" value={form.area} onChange={handleChange} required min="1" />
          </div>
          <div className="col-md-4">
            <label htmlFor="budget" className="form-label">Budget ($)</label>
            <input type="number" className="form-control" id="budget" name="budget" value={form.budget} onChange={handleChange} required min="1" />
          </div>
          <div className="col-12">
            <button type="submit" className="btn btn-primary">Submit Request</button>
            <button 
              type="button" 
              className="btn btn-outline-secondary ms-2" 
              onClick={async () => {
                console.log('🧪 Testing backend connection...');
                try {
                  const test1 = await fetch('http://localhost:8000/testimonials');
                  console.log('✅ Testimonials endpoint:', test1.status);
                  
                  const test2 = await fetch('http://localhost:8000/docs');
                  console.log('✅ Docs endpoint:', test2.status);
                  
                  setStatus('✅ Backend server is reachable!');
                } catch (e) {
                  console.error('❌ Backend test failed:', e);
                  setStatus('❌ Backend server is not reachable. Check if it\'s running on port 8000.');
                }
              }}
            >
              Test Backend
            </button>
          </div>
        </form>
        {status && (
          <div className={`alert ${submitted ? 'alert-success' : 'alert-danger'} mt-4`} role="alert">
            {status}
          </div>
        )}
      </div>
    </PageTransition>
  );
};

export default Quote;
