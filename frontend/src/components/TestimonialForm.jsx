import React, { useState } from 'react';

const TestimonialForm = ({ onSuccess }) => {
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState(null);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!name || !review) {
      setError('Name and review are required.');
      return;
    }
    const formData = new FormData();
    formData.append('name', name);
    formData.append('rating', rating);
    formData.append('review', review);
    if (photo) formData.append('photo', photo);
    const res = await fetch('http://localhost:8000/testimonials', {
      method: 'POST',
      body: formData
    });
    if (res.ok) {
      setSuccess('Thank you for your feedback!');
      setName(''); setPhoto(null); setRating(5); setReview('');
      if (onSuccess) onSuccess();
    } else {
      setError('Failed to submit testimonial.');
    }
  };
  return (
    <form className="mb-4 p-3 bg-light rounded shadow-sm" onSubmit={handleSubmit} encType="multipart/form-data">
      <h5>Share Your Experience</h5>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <div className="mb-2">
        <label className="form-label">Name</label>
        <input className="form-control" value={name} onChange={e=>setName(e.target.value)} required />
      </div>
      <div className="mb-2">
        <label className="form-label">Photo (optional)</label>
        <input className="form-control" type="file" accept="image/*" onChange={e=>setPhoto(e.target.files[0])} />
      </div>
      <div className="mb-2">
        <label className="form-label">Rating</label>
        <select className="form-select" value={rating} onChange={e=>setRating(e.target.value)}>
          {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} Star{r>1?'s':''}</option>)}
        </select>
      </div>
      <div className="mb-2">
        <label className="form-label">Review</label>
        <textarea className="form-control" value={review} onChange={e=>setReview(e.target.value)} required />
      </div>
      <button className="btn btn-primary" type="submit">Submit</button>
    </form>
  );
};

export default TestimonialForm;
