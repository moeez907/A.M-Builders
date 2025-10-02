import React, { useState } from 'react';

const ProjectForm = ({ onSuccess }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('in_progress');
  const [media, setMedia] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    const token = localStorage.getItem('admin_token');
    const res = await fetch('http://localhost:8000/projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({ title, description, status })
    });
    if (res.ok) {
      const project = await res.json();
      // Upload media if any
      for (let file of media) {
        const formData = new FormData();
        formData.append('media_type', file.type.startsWith('video') ? 'video' : 'image');
        formData.append('file', file);
        await fetch(`http://localhost:8000/projects/${project.id}/media`, {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + token },
          body: formData
        });
      }
      setSuccess('Project created!');
      setTitle(''); setDescription(''); setStatus('in_progress'); setMedia([]);
      if (onSuccess) onSuccess();
    } else {
      setError('Failed to create project');
    }
  };

  return (
    <form className="mb-4 p-3 bg-light rounded shadow-sm" onSubmit={handleSubmit}>
      <h5>Add New Project</h5>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <div className="mb-2">
        <label className="form-label">Title</label>
        <input className="form-control" value={title} onChange={e=>setTitle(e.target.value)} required />
      </div>
      <div className="mb-2">
        <label className="form-label">Description</label>
        <textarea className="form-control" value={description} onChange={e=>setDescription(e.target.value)} />
      </div>
      <div className="mb-2">
        <label className="form-label">Status</label>
        <select className="form-select" value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="for_sale">For Sale</option>
        </select>
      </div>
      <div className="mb-2">
        <label className="form-label">Images/Videos</label>
        <input className="form-control" type="file" multiple accept="image/*,video/*" onChange={e=>setMedia([...e.target.files])} />
      </div>
      <button className="btn btn-success" type="submit">Create Project</button>
    </form>
  );
};

export default ProjectForm;
