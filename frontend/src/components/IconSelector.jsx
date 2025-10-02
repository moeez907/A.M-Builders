import React, { useState } from 'react';
import { iconOptions } from '../utils/serviceIcons';

const IconSelector = ({ selectedIcon, onIconChange, className = "" }) => {
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredIcons = iconOptions.filter(icon =>
    icon.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedIconData = iconOptions.find(icon => icon.key === selectedIcon);

  return (
    <>
      {/* Icon Display and Select Button */}
      <div className={`d-flex align-items-center gap-3 ${className}`}>
        <div className="d-flex align-items-center gap-2">
          {selectedIconData ? (
            <div 
              className="text-primary d-flex align-items-center justify-content-center"
              style={{ width: '48px', height: '48px' }}
              dangerouslySetInnerHTML={{ __html: selectedIconData.svg }}
            />
          ) : (
            <div 
              className="bg-light border rounded d-flex align-items-center justify-content-center text-muted"
              style={{ width: '48px', height: '48px' }}
            >
              <i className="bi bi-image"></i>
            </div>
          )}
          <div>
            <div className="fw-medium">
              {selectedIconData ? selectedIconData.name : 'No icon selected'}
            </div>
            <small className="text-muted">Click to choose icon</small>
          </div>
        </div>
        
        <button
          type="button"
          className="btn btn-outline-primary btn-sm"
          onClick={() => setShowModal(true)}
        >
          <i className="bi bi-pencil me-1"></i>
          Choose Icon
        </button>
      </div>

      {/* Icon Selection Modal */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Select Service Icon</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              
              <div className="modal-body">
                {/* Search */}
                <div className="mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search icons..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                {/* Icon Grid */}
                <div className="row g-2">
                  {filteredIcons.map((icon) => (
                    <div key={icon.key} className="col-6 col-md-3">
                      <button
                        type="button"
                        className={`btn w-100 p-3 border rounded ${
                          selectedIcon === icon.key 
                            ? 'btn-primary' 
                            : 'btn-outline-secondary'
                        }`}
                        onClick={() => {
                          onIconChange(icon.key);
                          setShowModal(false);
                        }}
                        style={{ minHeight: '100px' }}
                      >
                        <div
                          className="mb-2 d-flex justify-content-center"
                          dangerouslySetInnerHTML={{ __html: icon.svg }}
                        />
                        <small className="d-block text-center fw-medium">
                          {icon.name}
                        </small>
                      </button>
                    </div>
                  ))}
                </div>

                {filteredIcons.length === 0 && (
                  <div className="text-center text-muted py-4">
                    <i className="bi bi-search display-4 mb-3"></i>
                    <div>No icons found matching "{searchTerm}"</div>
                  </div>
                )}
              </div>
              
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={() => {
                    onIconChange(null);
                    setShowModal(false);
                  }}
                >
                  Remove Icon
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default IconSelector;