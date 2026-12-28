import { useParams, useNavigate, Link } from 'react-router-dom';
import './EditContactForm.css';
import { useState, useEffect } from 'react';
import axios from 'axios';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';

export function EditContactForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [currentContact, setCurrentContact] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`/api/contacts/${id}/`)
      .then(response => {
        setCurrentContact(response.data);
      })
      .catch(err => {
        console.error('Error fetching contact:', err);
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
    setError(null);
    setSubmitting(true);

    axios.put(`/api/contacts/${id}/`, currentContact)
      .then(() => {
        navigate('/contacts');
      })
      .catch(err => {
        console.error('Error updating contact:', err);

        if (err.response && err.response.data) {
          const data = err.response.data;

          if (data.email) {
            const emailMsg = Array.isArray(data.email) ? data.email[0] : data.email;
            setError(`EMAIL: ${emailMsg}`);
          } else if (typeof data.detail === 'string') {
            setError(data.detail);
          } else if (typeof data.error === 'string') {
            setError(data.error);
          } else {
            const firstErrorKey = Object.keys(data)[0];
            const firstErrorValue = firstErrorKey ? data[firstErrorKey] : null;

            if (firstErrorKey && Array.isArray(firstErrorValue)) {
              const formattedKey = firstErrorKey.replaceAll('_', ' ').toUpperCase();
              setError(`${formattedKey}: ${firstErrorValue[0]}`);
            } else if (firstErrorKey && typeof firstErrorValue === 'string') {
              const formattedKey = firstErrorKey.replaceAll('_', ' ').toUpperCase();
              setError(`${formattedKey}: ${firstErrorValue}`);
            } else {
              setError('Failed to save changes. Please check your details.');
            }
          }
        } else {
          setError('Network error. Please try again.');
        }
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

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
          <PhoneInput
            id="phone"
            international
            defaultCountry="NG"
            value={currentContact.phone || ''}
            onChange={(value) => setCurrentContact(prev => ({ ...prev, phone: value || '' }))}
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