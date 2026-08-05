import { useParams, useNavigate, Link } from 'react-router-dom';
import './EditContactForm.css';
import { useState, useEffect } from 'react';
import axios from 'axios';

export default function EditContactForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [currentContact, setCurrentContact] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/api/${id}/`)
      .then(response => {
        setCurrentContact(response.data);
      })
      .catch(err => {
        console.error('Error fetching contact:', err);
        // Display backend error message or fallback string
        setError(err.response?.data?.detail || 'Failed to load contact details.');
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCurrentContact(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null); // <-- Reset error before new submit attempt
    setSubmitting(true);

    axios.put(`http://127.0.0.1:8000/api/${id}/`, currentContact)
      .then(() => {
        navigate('/contacts');
      })
      .catch(err => {
        console.error('Error updating contact:', err);
        // Extracts DRF validation error or defaults to fallback string
        const apiError = err.response?.data 
          ? JSON.stringify(err.response.data) 
          : 'Failed to save changes.';
        setError(apiError);
        setSubmitting(false);
      });
  };

  // ✅ FIX: If fetch fails and there's an error, show error card instead of infinite "Loading..."
  if (error && !currentContact) {
    return (
      <div className="edit-card">
        <div style={{ padding: '12px', color: '#b91c1c', backgroundColor: '#fee2e2', borderRadius: '6px', marginBottom: '15px' }}>
          {error}
        </div>
        <Link to="/contacts" className="btn-action view">Back to Contacts</Link>
      </div>
    );
  }

  // Show loading guard only if no error and contact is null
  if (!currentContact) return <p className="loading-msg">Loading contact for editing...</p>;

  return (
    <div className="edit-card">
      <h2 className="edit-title">Edit Contact</h2>

      {/* Renders submit errors */}
      {error && (
        <div style={{ padding: '10px', marginBottom: '15px', color: '#b91c1c', backgroundColor: '#fee2e2', borderRadius: '6px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="edit-row">
          <div className="edit-group">
            <label htmlFor="first_name">First Name</label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={currentContact.first_name || ''}
              onChange={handleChange}
              required
            />
          </div>

          <div className="edit-group">
            <label htmlFor="last_name">Last Name</label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={currentContact.last_name || ''}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="edit-group">
          <label htmlFor="email">Email Address</label>
          <input
            type="email"
            id="email"
            name="email"
            value={currentContact.email || ''}
            onChange={handleChange}
            required
          />
        </div>

        <div className="edit-group">
          <label htmlFor="phone">Phone Number</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={currentContact.phone || ''}
            onChange={handleChange}
            required
          />
        </div>

        <div className="edit-actions">
          <Link to="/contacts" className="btn-action view">
            Discard Changes
          </Link>
          <button type="submit" disabled={submitting} className="btn-action edit">
            {submitting ? 'Saving...' : 'Update Contact'}
          </button>
        </div>
      </form>
    </div>
  );
}