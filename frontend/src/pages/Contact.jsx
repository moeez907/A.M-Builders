import React, { useState } from 'react';
import PageTransition from '../components/PageTransition.jsx';
import SimpleMap from '../components/SimpleMap.jsx';

const Contact = () => {
  const [form, setForm] = useState({ 
    name: '', 
    email: '', 
    message: '',
    location_name: '',
    location_latitude: null,
    location_longitude: null,
    clickPosition: null,
    exact_address: '',
    accuracy: null
  });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');
    try {
      // Only send fields that the backend expects
      const messageData = {
        name: form.name,
        email: form.email,
        message: form.message,
        location_name: form.location_name || null,
        location_latitude: form.location_latitude,
        location_longitude: form.location_longitude
      };
      
      const res = await fetch('http://127.0.0.1:8000/messages/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messageData),
      });
      if (res.ok) {
        setStatus('Message sent successfully!');
        setForm({ 
          name: '', 
          email: '', 
          message: '',
          location_name: '',
          location_latitude: null,
          location_longitude: null,
          clickPosition: null,
          exact_address: '',
          accuracy: null
        });
      } else {
        const errorData = await res.text();
        console.error('Error response:', errorData);
        setStatus(`Failed to send message: ${res.status} ${res.statusText}`);
      }
    } catch (err) {
      console.error('Network error:', err);
      setStatus(`Network error: ${err.message}`);
    }
    setLoading(false);
  };

  const handleLocationSelect = (locationData) => {
    // Set loading state if we're still getting the address
    if (locationData.name.includes('Getting') || locationData.name.includes('Loading')) {
      setLocationLoading(true);
    } else {
      setLocationLoading(false);
    }
    
    setForm({
      ...form,
      location_name: locationData.name,
      location_latitude: locationData.lat,
      location_longitude: locationData.lng,
      clickPosition: locationData.clickPosition,
      exact_address: locationData.exact_address,
      accuracy: locationData.accuracy
    });
  };

  const clearLocation = () => {
    setForm({
      ...form,
      location_name: '',
      location_latitude: null,
      location_longitude: null,
      clickPosition: null,
      exact_address: '',
      accuracy: null
    });
    setLocationLoading(false);
  };

  const handleAddressSearch = (address) => {
    if (address.trim()) {
      // Clear previous coordinates when typing new address
      setForm({
        ...form,
        location_name: address,
        location_latitude: null,
        location_longitude: null,
        clickPosition: null,
        exact_address: '',
        accuracy: null
      });
    } else {
      clearLocation();
    }
  };

  const confirmLocationFromSearch = () => {
    if (form.location_name && !form.location_latitude) {
      // Simple geocoding for common Pakistan locations
      const commonLocations = {
        'islamabad': { lat: 33.6844, lng: 73.0479, address: 'Blue Area, Islamabad, Pakistan' },
        'karachi': { lat: 24.8607, lng: 67.0011, address: 'Clifton, Karachi, Pakistan' },
        'lahore': { lat: 31.5497, lng: 74.3436, address: 'Gulberg, Lahore, Pakistan' },
        'rawalpindi': { lat: 33.5651, lng: 73.0169, address: 'Saddar, Rawalpindi, Pakistan' }
      };
      
      const searchLower = form.location_name.toLowerCase();
      let found = false;
      
      for (const [city, data] of Object.entries(commonLocations)) {
        if (searchLower.includes(city)) {
          setForm({
            ...form,
            location_name: data.address,
            location_latitude: data.lat,
            location_longitude: data.lng,
            clickPosition: null
          });
          found = true;
          break;
        }
      }
      
      if (!found) {
        // Default to Islamabad if not found
        setForm({
          ...form,
          location_name: form.location_name + ', Pakistan',
          location_latitude: 33.6844 + (Math.random() - 0.5) * 0.01,
          location_longitude: 73.0479 + (Math.random() - 0.5) * 0.01,
          clickPosition: null
        });
      }
    }
  };

  return (
    <PageTransition>
      <div className="container py-5">
        <h2 className="mb-4">Contact Us</h2>
        <div className="row">
          <div className="col-md-6">
            <form className="mb-4" onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">Name</label>
                <input type="text" className="form-control" id="name" placeholder="Your Name" required value={form.name} onChange={handleChange} />
              </div>
              <div className="mb-3">
                <label htmlFor="email" className="form-label">Email</label>
                <input type="email" className="form-control" id="email" placeholder="you@email.com" required value={form.email} onChange={handleChange} />
              </div>
              <div className="mb-3">
                <label htmlFor="message" className="form-label">Message</label>
                <textarea className="form-control" id="message" rows="4" placeholder="How can we help?" required value={form.message} onChange={handleChange}></textarea>
              </div>
              
              {/* Project Location Info */}
              <div className="mb-3">
                <div className="alert alert-info">
                  <i className="bi bi-lightbulb me-2"></i>
                  <strong>Tip:</strong> Use the map on the right to search or click your project location. This helps us provide better estimates and location-specific services.
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Sending...' : 'Send Message'}</button>
            </form>
            {status && <div className={`alert ${status.includes('success') ? 'alert-success' : 'alert-danger'}`}>{status}</div>}
          <div className="mb-3">
            <i className="bi bi-telephone me-2"></i> <strong>Phone:</strong> +923045494300
          </div>
          <div className="mb-3">
            <i className="bi bi-envelope me-2"></i> <strong>Email:</strong> info@ambuilders.com
          </div>
          <div className="mb-3">
            <i className="bi bi-geo-alt me-2"></i> <strong>Address:</strong> 123 Main St, City, Country
          </div>
          <a href="https://wa.me/923045494300" className="btn btn-success me-2" target="_blank" rel="noopener noreferrer">
            <i className="bi bi-whatsapp"></i> WhatsApp
          </a>
          <a href="#" className="btn btn-outline-primary">
            <i className="bi bi-chat-dots"></i> Live Chat
          </a>
        </div>
        <div className="col-md-6">
          {/* Address Search for Map */}
          <div className="mb-3">
            <label className="form-label">
              <i className="bi bi-geo-alt me-2"></i>
              Project Location (Optional)
            </label>
            <div className="alert alert-info mb-2">
              <small>
                <i className="bi bi-lightbulb me-1"></i>
                <strong>Quick Options:</strong> Use "My Location" button on map for current location, or search/click to select project location.
              </small>
            </div>
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                placeholder="Type area, city, or address (e.g., F-6 Islamabad, Gulberg Lahore)..."
                value={form.location_name || ''}
                onChange={(e) => handleAddressSearch(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    confirmLocationFromSearch();
                  }
                }}
              />
              {form.location_name && !form.location_latitude && (
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={confirmLocationFromSearch}
                  title="Pin this location on map"
                >
                  <i className="bi bi-geo-alt"></i>
                </button>
              )}
              {form.location_name && (
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={clearLocation}
                  title="Clear location"
                >
                  <i className="bi bi-x"></i>
                </button>
              )}
            </div>
            <small className="form-text text-muted">
              Type city name (Islamabad, Karachi, Lahore) and press Enter or click the pin button
            </small>
          </div>

          {/* Selected Location Display */}
          {form.location_name && (
            <div className={`alert ${locationLoading ? 'alert-warning' : form.location_name.includes('Current Location') || form.location_name.includes('📍') ? 'alert-success' : 'alert-info'} mb-3`}>
              <div className="d-flex justify-content-between align-items-center">
                <div className="flex-grow-1">
                  {locationLoading ? (
                    <div className="spinner-border spinner-border-sm me-2" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  ) : form.location_name.includes('Current Location') || form.location_name.includes('📍') ? (
                    <i className="bi bi-geo-alt-fill text-success me-2"></i>
                  ) : (
                    <i className="bi bi-geo-alt-fill me-2"></i>
                  )}
                  <strong>
                    {locationLoading ? 'Getting Exact Address...' : 
                     form.location_name.includes('Current Location') || form.location_name.includes('📍') ? 
                     'Your Current Location:' : 'Selected Location:'}
                  </strong>
                  <br />
                  <small className="text-break">{form.location_name}</small>
                  {form.location_latitude && form.location_longitude && (
                    <div className="mt-1">
                      <small className="text-muted">
                        Coordinates: {form.location_latitude.toFixed(6)}, {form.location_longitude.toFixed(6)}
                      </small>
                    </div>
                  )}
                </div>
                <button 
                  type="button" 
                  className="btn btn-sm btn-outline-danger ms-2"
                  onClick={clearLocation}
                  disabled={locationLoading}
                  title="Clear location"
                >
                  <i className="bi bi-trash"></i>
                </button>
              </div>
            </div>
          )}

          {/* Simple Map Integration */}
          <SimpleMap
            selectedLocation={form.location_latitude && form.location_longitude ? {
              lat: form.location_latitude,
              lng: form.location_longitude,
              name: form.location_name,
              clickPosition: form.clickPosition,
              isCurrent: form.location_name?.includes('Current Location')
            } : null}
            onLocationSelect={handleLocationSelect}
            center={{ lat: 33.6844, lng: 73.0479 }}
          />
        </div>
      </div>


    </div>

  </PageTransition>
  );
};

export default Contact;
