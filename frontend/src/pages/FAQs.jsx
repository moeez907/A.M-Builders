import React, { useState, useEffect } from 'react';
import PageTransition from '../components/PageTransition.jsx';



const FAQs = () => {
  const [open, setOpen] = useState(null);
  const [faqs, setFaqs] = useState([]);
  useEffect(() => {
    fetch('http://localhost:8000/faqs')
      .then(res => res.json())
      .then(data => setFaqs(data));
  }, []);
  return (
    <PageTransition>
      <div className="container py-5">
        <h2 className="mb-4">Frequently Asked Questions</h2>
        <div className="accordion" id="faqsAccordion">
          {faqs.length === 0 ? (
            <div className="text-muted">No FAQs yet.</div>
          ) : faqs.map((faq, i) => (
            <div className="accordion-item" key={faq.id}>
              <h2 className="accordion-header" id={`heading${i}`}>
                <button
                  className={`accordion-button${open === i ? '' : ' collapsed'}`}
                  type="button"
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                  aria-controls={`collapse${i}`}
                >
                  {faq.question}
                </button>
              </h2>
              <div
                id={`collapse${i}`}
                className={`accordion-collapse collapse${open === i ? ' show' : ''}`}
                aria-labelledby={`heading${i}`}
                data-bs-parent="#faqsAccordion"
              >
                <div className="accordion-body">{faq.answer}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
};

export default FAQs;
