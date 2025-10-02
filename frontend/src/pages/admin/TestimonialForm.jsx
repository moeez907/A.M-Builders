import React, { useState } from 'react';

const TestimonialForm = ({ onSuccess }) => {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    const formData = new FormData();
    formData.append('name', name);
    formData.append('rating', rating);
    formData.append('review', review);
    if (photo) formData.append('file', photo);
    const res = await fetch('http://localhost:8000/testimonials', {
      method: 'POST',
      body: formData
    });
    if (res.ok) {
      setSuccess('Testimonial added!');
      setName(''); setRating(5); setReview(''); setPhoto(null);
      if (onSuccess) onSuccess();
    } else {
      setError('Failed to add testimonial');
    }
  };

  return (
    <form className="mb-4 p-3 bg-light rounded shadow-sm" onSubmit={handleSubmit}>
      <h5>Add Testimonial</h5>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <div className="mb-2">
        <label className="form-label">Name</label>
        <input className="form-control" value={name} onChange={e=>setName(e.target.value)} required />
      </div>
      <div className="mb-2">
        <label className="form-label">Rating</label>
        <select className="form-select" value={rating} onChange={e=>setRating(e.target.value)}>
          {[1,2,3,4,5].map(n=>(<option key={n} value={n}>{n}</option>))}
        </select>
      </div>
      <div className="mb-2">
        <label className="form-label">Review</label>
        <textarea className="form-control" value={review} onChange={e=>setReview(e.target.value)} required />
      </div>
      <div className="mb-2">
        <label className="form-label">Photo (optional)</label>
        <input className="form-control" type="file" accept="image/*" onChange={e=>setPhoto(e.target.files[0])} />
      </div>
      <button className="btn btn-success" type="submit">Add Testimonial</button>
    </form>
  );
};

export default TestimonialForm;
