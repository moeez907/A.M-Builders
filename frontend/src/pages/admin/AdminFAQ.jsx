import React, { useEffect, useState } from 'react';

const AdminFAQ = () => {
  const [faqs, setFaqs] = useState([]);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  
  // Force cache break - updated version

  const fetchFaqs = async () => {
    try {
      const res = await fetch('http://localhost:8000/faqs');
      if (res.ok) {
        const data = await res.json();
        console.log('Fetched FAQs:', data);
        setFaqs(data);
      }
    } catch (err) {
      console.error('Error fetching FAQs:', err);
    }
  };
  useEffect(() => { fetchFaqs(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const token = localStorage.getItem('admin_token');
    const url = editingId ? `http://localhost:8000/faqs/${editingId}` : 'http://localhost:8000/faqs';
    const method = editingId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({ question, answer })
    });
    if (res.ok) {
      setQuestion(''); setAnswer(''); setEditingId(null); fetchFaqs();
    } else {
      setError(editingId ? 'Failed to update FAQ' : 'Failed to add FAQ');
    }
    setLoading(false);
  };

  const handleEdit = (faq) => {
    setQuestion(faq.question);
    setAnswer(faq.answer);
    setEditingId(faq.id);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this FAQ?')) return;
    const token = localStorage.getItem('admin_token');
    const res = await fetch(`http://localhost:8000/faqs/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    if (res.ok) {
      fetchFaqs();
    } else {
      setError('Failed to delete FAQ');
    }
  };

  const handleCancel = () => {
    setQuestion('');
    setAnswer('');
    setEditingId(null);
    setError('');
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4">Manage FAQs</h2>
      <form className="mb-4" onSubmit={handleSubmit}>
        <div className="mb-2">
          <label className="form-label">Question</label>
          <input className="form-control" value={question} onChange={e=>setQuestion(e.target.value)} required />
        </div>
        <div className="mb-2">
          <label className="form-label">Answer</label>
          <textarea className="form-control" value={answer} onChange={e=>setAnswer(e.target.value)} required />
        </div>
        {error && <div className="alert alert-danger">{error}</div>}
        <div className="d-flex gap-2">
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Saving...' : (editingId ? 'Update FAQ' : 'Add FAQ')}
          </button>
          {editingId && (
            <button className="btn btn-secondary" type="button" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <h4>All FAQs ({faqs.length})</h4>
      {faqs.length === 0 ? (
        <div className="alert alert-info">
          No FAQs found. Add your first FAQ above.
        </div>
      ) : (
        <div className="row">
          {faqs.map(faq => (
            <div className="col-md-6 mb-3" key={faq.id}>
              <div className="card">
                <div className="card-body">
                  <h6 className="card-title text-primary">Q: {faq.question}</h6>
                  <p className="card-text">A: {faq.answer}</p>
                  <div className="d-flex gap-2">
                    <button 
                      className="btn btn-sm btn-outline-primary" 
                      onClick={() => handleEdit(faq)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-sm btn-outline-danger" 
                      onClick={() => handleDelete(faq.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminFAQ;
