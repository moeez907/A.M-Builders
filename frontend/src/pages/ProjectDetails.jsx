import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

const ProjectDetails = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:8000/projects/${id}`)
      .then(res => res.json())
      .then(data => { setProject(data); setLoading(false); });
  }, [id]);

  if (loading) return <div className="container py-5 text-center text-muted">Loading...</div>;
  if (!project) return <div className="container py-5 text-center text-danger">Project not found.</div>;

  return (
    <div className="container py-5">
      <div className="mb-2">
        <Link to="/projects" className="btn btn-outline-primary rounded-pill px-4 mb-3" style={{fontWeight:'bold',boxShadow:'0 2px 8px #0001'}}>
          <i className="bi bi-arrow-left"></i> Back to Projects
        </Link>
        <h2 className="mb-0" style={{fontWeight:'700',letterSpacing:'.5px'}}>{project.title}</h2>
      </div>
      <div className="mb-3">
        <span className={`badge bg-${project.status==='completed'?'success':project.status==='for_sale'?'warning text-dark':'info'} fs-6 py-2 px-3`} style={{fontSize:'1rem',letterSpacing:'.5px'}}>
          {project.status.replace('_',' ').toUpperCase()}
        </span>
      </div>
      <div className="row g-4 mb-4">
        {project.media && project.media.length > 0 ? project.media.map(m => m.media_type === 'image' ? (
          <div className="col-12 col-md-6 col-lg-4" key={m.id}>
            <div className="card border-0 shadow-sm h-100">
              <img src={`http://localhost:8000${m.url}`} alt="media" className="card-img-top rounded bg-white" style={{objectFit:'contain',maxHeight:300,minHeight:200,width:'100%'}} />
            </div>
          </div>
        ) : (
          <div className="col-12 col-md-6 col-lg-4" key={m.id}>
            <div className="card border-0 shadow-sm h-100">
              <video src={`http://localhost:8000${m.url}`} controls className="card-img-top rounded" style={{objectFit:'cover',maxHeight:300}} />
            </div>
          </div>
        )) : <div className="text-muted">No images or videos.</div>}
      </div>
      <div className="bg-light rounded p-4 shadow-sm mt-4">
        <h5 className="fw-bold mb-2">Description</h5>
        <p className="mb-0" style={{fontSize:'1.1rem'}}>{project.description}</p>
      </div>
    </div>
  );
};

export default ProjectDetails;
