import React, { useEffect, useState } from 'react';

const AdminFAQNew = () => {
  const [faqs, setFaqs] = useState([]);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);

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
      <h2 className="mb-4 text-danger">🔥 UPDATED FAQ MANAGER 🔥</h2>
      
      {/* Debug info */}
      <div className="alert alert-warning mb-4">
        <strong>Debug Info:</strong><br/>
        FAQs Count: {faqs.length}<br/>
        Editing ID: {editingId || 'None'}<br/>
        Error: {error || 'None'}
      </div>
      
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
      
      <h4 className="text-success">📋 All FAQs ({faqs.length})</h4>
      
      {/* Always show this test */}
      <div className="alert alert-info mb-3">
        <strong>TEST:</strong> This should always show if the component is loaded correctly!
      </div>
      
      {faqs.length === 0 ? (
        <div className="alert alert-warning">
          ⚠️ No FAQs found. Add your first FAQ above to see Edit/Delete buttons.
        </div>
      ) : (
        <>
          <div className="alert alert-success mb-3">
            ✅ Found {faqs.length} FAQ(s). Buttons should be visible below:
          </div>
          <div className="row">
            {faqs.map(faq => (
              <div className="col-12 mb-4" key={faq.id}>
                <div className="card border-success shadow">
                  <div className="card-header bg-success text-white">
                    <strong>FAQ #{faq.id}</strong>
                  </div>
                  <div className="card-body">
                    <h5 className="card-title text-primary">Q: {faq.question}</h5>
                    <p className="card-text">A: {faq.answer}</p>
                    <hr/>
                    <div className="d-flex gap-3 justify-content-center">
                      <button 
                        className="btn btn-lg btn-primary" 
                        onClick={() => handleEdit(faq)}
                        style={{minWidth: '120px'}}
                      >
                        ✏️ EDIT
                      </button>
                      <button 
                        className="btn btn-lg btn-danger" 
                        onClick={() => handleDelete(faq.id)}
                        style={{minWidth: '120px'}}
                      >
                        🗑️ DELETE
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminFAQNew;