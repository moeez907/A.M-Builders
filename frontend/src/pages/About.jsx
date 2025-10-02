import React from 'react';
import PageTransition from '../components/PageTransition.jsx';

const About = () => (
  <PageTransition>
    <div className="container py-5">
      <h2 className="mb-4">About Us</h2>
      <p className="lead">Founded in 2010, AM Builders is dedicated to delivering top-quality construction services. Our mission is to build lasting relationships through integrity, professionalism, and excellence.</p>
      <div className="row mt-5">
        <div className="col-md-6">
          <h4>Our Story</h4>
          <p>From humble beginnings, we have grown into a leading construction company, serving both residential and commercial clients. Our commitment to quality and client satisfaction sets us apart.</p>
        </div>
        <div className="col-md-6">
          <h4>Our Team</h4>
          <div className="d-flex gap-4 flex-wrap">
            <div className="text-center">
              <img src="https://randomuser.me/api/portraits/men/32.jpg" alt="Team Member" className="rounded-circle mb-2" width="80" height="80" />
              <div>John Doe<br /><small>CEO</small></div>
            </div>
            <div className="text-center">
              <img src="https://randomuser.me/api/portraits/women/44.jpg" alt="Team Member" className="rounded-circle mb-2" width="80" height="80" />
              <div>Jane Smith<br /><small>Project Manager</small></div>
            </div>
            <div className="text-center">
              <img src="https://randomuser.me/api/portraits/men/54.jpg" alt="Team Member" className="rounded-circle mb-2" width="80" height="80" />
              <div>Mike Brown<br /><small>Lead Engineer</small></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </PageTransition>
);

export default About;
