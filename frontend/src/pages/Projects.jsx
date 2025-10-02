

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition.jsx';

// Modal component using React portal
function Modal({ children, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return createPortal(
    <div className="modal-backdrop fade show" style={{zIndex:1050,position:'fixed',top:0,left:0,width:'100vw',height:'100vh',background:'#0008',display:'flex',alignItems:'center',justifyContent:'center'}} onClick={onClose}>
      <div style={{pointerEvents:'auto'}} onClick={e=>e.stopPropagation()}>{children}</div>
    </div>,
    document.body
  );
}

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDetails, setShowDetails] = useState(null);
  useEffect(() => {
    fetch('http://localhost:8000/projects')
      .then(res => res.json())
      .then(data => { setProjects(data); setLoading(false); });
  }, []);
  return (
    <PageTransition>
      <div className="container py-5">
        <h2 className="mb-4">Our Projects</h2>
        {loading ? (
          <div className="text-center text-muted py-5">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="text-center text-muted py-5">No projects found.</div>
        ) : (
          <div className="row g-4">
            {projects.map((p, i) => (
              <div className="col-12 col-md-6 col-lg-4" key={p.id}>
                <div className="card h-100 shadow-sm">
                  {p.media && p.media.length > 0 ? (
                    p.media[0].media_type === 'image' ? (
                      <img src={`http://localhost:8000${p.media[0].url}`} className="card-img-top" alt={p.title} style={{maxHeight:220,objectFit:'cover'}} />
                    ) : (
                      <video src={`http://localhost:8000${p.media[0].url}`} className="card-img-top" controls style={{maxHeight:220,objectFit:'cover'}} />
                    )
                  ) : (
                    <div className="bg-light d-flex align-items-center justify-content-center" style={{height:220}}>
                      <span className="text-muted">No Image/Video</span>
                    </div>
                  )}
                  <div className="card-body">
                    <h5 className="card-title">{p.title}</h5>
                    <span className={`badge bg-${p.status==='completed'?'success':p.status==='for_sale'?'warning text-dark':'info'} mb-2`}>{p.status.replace('_',' ').toUpperCase()}</span>
                    <p className="card-text">{p.description}</p>
                    <Link className="btn btn-outline-primary btn-sm mt-2" to={`/projects/${p.id}`}>Details</Link>
                  </div>
                  {p.media && p.media.length > 1 && (
                    <div className="card-footer bg-white border-0 d-flex flex-wrap gap-2">
                      {p.media.slice(1).map(m => m.media_type === 'image' ? (
                        <img key={m.id} src={`http://localhost:8000${m.url}`} alt="media" style={{width:48, height:32, objectFit:'cover', borderRadius:4}} />
                      ) : (
                        <video key={m.id} src={`http://localhost:8000${m.url}`} style={{width:48, height:32, borderRadius:4}} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        {/* Details Modal removed: now handled by ProjectDetails page */}


      </div>
    </PageTransition>
  );
};

export default Projects;
