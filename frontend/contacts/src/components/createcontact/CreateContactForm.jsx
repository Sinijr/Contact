import axios from 'axios';
import './CreateContactForm.css';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function CreateContactForm() {
  const navigate = useNavigate();
  
  const [newContact, setNewContact] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: ''
  });

  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewContact(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    axios.post('http://127.0.0.1:8000/api/', newContact)
      .then(() => {
        navigate("/contacts/");
      })
      .catch(err => {
        console.error(err);
        setError("Failed to create contact. Please try again.");
        setIsSubmitting(false); // Form remains open, text stays intact
      });
  };

  return (
    <div className="form-card">
      <h2 className="form-title">Create New Contact</h2>

      {error && (
        <div style={{ padding: '10px', marginBottom: '15px', color: '#b91c1c', backgroundColor: '#fee2e2', borderRadius: '6px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="first_name">First Name</label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              placeholder="Enter first name"
              value={newContact.first_name} 
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="last_name">Last Name</label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              placeholder="Enter last name"
              value={newContact.last_name} 
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="name@example.com"
            value={newContact.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            placeholder="+1 (555) 000-0000"
            value={newContact.phone}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-actions">
          <Link to="/contacts" className="btn-action view">Cancel</Link>
          <button
            type="submit"
            className="btn-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : 'Create Contact'}
          </button>
        </div>
      </form>
    </div>
  );
}