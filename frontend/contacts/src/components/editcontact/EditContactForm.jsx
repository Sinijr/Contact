import { useParams, useNavigate, Link } from 'react-router-dom';
import './EditContactForm.css';
import { useState, useEffect } from 'react';
import axios from 'axios';

export default function EditContactForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  // 1. Initial State: null until API responds
  const [currentContact, setCurrentContact] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // 2. Step 1: Fetch initial data
  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/api/${id}/`)
      .then(response => {
        setCurrentContact(response.data);
      })
      .catch(err => {
        console.error('Error fetching contact:', err);
        setError('Failed to load contact details.');
      });
  }, [id]);

  // Generic handler for form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    // Spread previous state and update ONLY the changed key
    setCurrentContact(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // 3. Step 2: Handle Update Submit
  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);

    axios.put(`http://127.0.0.1:8000/api/${id}/`, currentContact)
      .then(() => {
        // Redirect back to contacts list on success
        navigate('/contacts');
      })
      .catch(err => {
        console.error('Error updating contact:', err);
        setError('Failed to save changes.');
        setSubmitting(false);
      });
  };

  // 4. Loading Guard: Prevents reading properties off null
  if (error) return <p className="error-msg">{error}</p>;
  if (!currentContact) return <p className="loading-msg">Loading contact for editing...</p>;

  return (
    <div className="edit-card">
      <h2 className="edit-title">Edit Contact</h2>
      
      {/* Attach handleSubmit to the <form> onSubmit */}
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
          <Link to="/contacts" className="btn-cancel">
            Discard Changes
          </Link>
          <button type="submit" disabled={submitting} className="btn-save">
            {submitting ? 'Saving...' : 'Update Contact'}
          </button>
        </div>
      </form>
    </div>
  );
}