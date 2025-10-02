import React, { useEffect, useState } from 'react';

const WelcomeModal = () => {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShow(false), 3500);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{
        zIndex: 2000,
        background: 'linear-gradient(120deg, #0a1931 70%, #185adb 100%)',
        backdropFilter: 'blur(8px)',
        animation: 'fadeInBg 0.7s',
      }}
    >
      <div
        className="shadow-lg p-5 text-center"
        style={{
          borderRadius: 32,
          background: 'rgba(255,255,255,0.22)',
          boxShadow: '0 8px 48px #0007',
          minWidth: 340,
          maxWidth: 420,
          border: '2.5px solid #ffd70055',
          backdropFilter: 'blur(16px)',
          animation: 'popIn 0.7s cubic-bezier(.68,-0.55,.27,1.55)',
        }}
      >
        <div className="mb-3">
          <i className="bi bi-house-door-fill" style={{ fontSize: 64, color: '#ffd700', filter: 'drop-shadow(0 2px 12px #ffd70088)', animation: 'bounce 1.2s infinite alternate' }}></i>
        </div>
        <h1 className="display-4 fw-bold mb-2" style={{ letterSpacing: 1, color: '#0a1931', textShadow: '0 2px 12px #ffd70033' }}>A.M Builders</h1>
        <p className="lead mb-2" style={{ fontWeight: 600, fontSize: 22, color: '#185adb' }}>
          Build Your Dream Home<br />with <span style={{ color: '#ffd700', fontWeight: 700 }}>A.M Builders</span>
        </p>
        <p className="mb-0" style={{ fontSize: 16, color: '#222', opacity: 0.85 }}>Professional. Reliable. Modern Construction.</p>
      </div>
      <style>{`
        @keyframes fadeInBg {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes popIn {
          0% { transform: scale(0.7) translateY(40px); opacity: 0; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        @keyframes bounce {
          0% { transform: translateY(0); }
          100% { transform: translateY(-12px); }
        }
      `}</style>
    </div>
  );
};

export default WelcomeModal;
