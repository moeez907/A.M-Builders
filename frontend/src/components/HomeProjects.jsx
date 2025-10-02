import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const HomeProjects = () => {
  const [projects, setProjects] = useState([]);
  useEffect(() => {
    fetch('http://localhost:8000/projects')
      .then(res => res.json())
      .then(data => setProjects(data.filter(p => p.status === 'in_progress' || p.status === 'for_sale')));
  }, []);
  if (!projects.length) return null;
  return (
    <div className="mb-5">
      <h2 className="fw-bold mb-4 text-primary">Featured Projects</h2>
      <div className="row g-4">
        {projects.map(p => (
          <div className="col-12 col-md-6 col-lg-4" key={p.id}>
            <div className="card h-100 shadow-sm">
              {p.media && p.media.length > 0 ? (
                p.media[0].media_type === 'image' ? (
                  <img src={`http://localhost:8000${p.media[0].url}`} className="card-img-top" alt={p.title} style={{maxHeight:200,objectFit:'cover'}} />
                ) : (
                  <video
                    src={`http://localhost:8000${p.media[0].url}`}
                    controls
                    style={{
                      width: '100%',
                      height: '200px',
                      minWidth: '100%',
                      minHeight: '200px',
                      objectFit: 'cover',
                      display: 'block',
                      borderTopLeftRadius: '0.5rem',
                      borderTopRightRadius: '0.5rem'
                    }}
                  />
                )
              ) : (
                <div className="bg-light d-flex align-items-center justify-content-center" style={{height:200}}>
                  <span className="text-muted">No Image/Video</span>
                </div>
              )}
              <div className="card-body">
                <h5 className="card-title">{p.title}</h5>
                <span className={`badge bg-${p.status==='in_progress'?'info':'warning text-dark'} mb-2`}>
                  {p.status.replace('_',' ').toUpperCase()}
                </span>
                <p className="card-text">{p.description?.slice(0,80)}{p.description?.length>80?'...':''}</p>
                <Link to={`/projects/${p.id}`} className="btn btn-outline-primary btn-sm">Details</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HomeProjects;
