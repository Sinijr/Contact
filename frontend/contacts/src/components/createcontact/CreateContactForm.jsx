import axios from 'axios';
import './CreateContactForm.css';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';

export function CreateContactForm() {
  const navigate = useNavigate();

  const [newContact, setNewContact] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: ''
  });

  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewContact(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleStandardSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    axios.post('/api/contacts/', newContact)
      .then(() => {
        navigate("/contacts/");
      })
      .catch(err => {
        console.error(err);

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
              setError("Failed to create contact. Please check your details.");
            }
          }
        } else {
          setError("Network error. Please try again.");
        }
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const handleFileChange = (e) => {
    setUploadFile(e.target.files[0]);
    setUploadError(null);
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError("Please select an Excel or CSV file first.");
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    const formData = new FormData();
    formData.append('file', uploadFile);

    try {
      const response = await axios.post('/api/contacts/upload/', formData);
      setUploadSuccess(response.data.message || "Contacts imported successfully!");

      setTimeout(() => {
        navigate("/contacts/");
      }, 1500);

    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        setUploadError(err.response.data.error || "Invalid file format or duplicate data.");
      } else {
        setUploadError("Network error. Please try again.");
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-card">

        <div className="form-header-row">
          <h2 className="form-title">Create New Contact</h2>
          <button
            type="button"
            className="btn-bulk-trigger"
            onClick={() => setIsModalOpen(true)}
          >
            Bulk Upload (Excel)
          </button>
        </div>

        {error && <div className="error-alert">{error}</div>}

        <form onSubmit={handleStandardSubmit} autoComplete="off">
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
            <PhoneInput
              id="phone"
              international
              defaultCountry="NG"
              value={newContact.phone}
              onChange={(value) => setNewContact(prev => ({ ...prev, phone: value || '' }))}
              placeholder="Enter phone number"
              required
            />
          </div>

          <div className="form-actions">
            <Link to="/contacts" className="btn-cancel">Cancel</Link>
            <button
              type="submit"
              className="btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <><span className="spinner"></span> Saving...</>
              ) : 'Create Contact'}
            </button>
          </div>
        </form>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3 className="modal-title">Upload Excel File</h3>
            <p className="modal-subtitle">Ensure columns are named: first_name, last_name, email, phone</p>

            {uploadError && <div className="error-alert">{uploadError}</div>}
            {uploadSuccess && <div className="success-alert">{uploadSuccess}</div>}

            <form onSubmit={handleBulkSubmit}>
              <div className="file-input-wrapper">
                <input
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileChange}
                  className="file-input"
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isUploading || uploadSuccess}
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="btn-submit"
                  disabled={isUploading || uploadSuccess}
                >
                  {isUploading ? (
                    <><span className="spinner"></span> Uploading...</>
                  ) : 'Import Contacts'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}