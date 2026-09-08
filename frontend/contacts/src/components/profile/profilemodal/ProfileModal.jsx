import axios from 'axios';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ProfileModal.css';

export function ProfileModal({ isOpen, onClose, initialData, onSuccess }) {
  const navigate = useNavigate();

  // --- UI State ---
  const [infoError, setInfoError] = useState(null);
  const [infoSuccess, setInfoSuccess] = useState(null);
  const [passwordError, setPasswordError] = useState(null);
  const [passwordSuccess, setPasswordSuccess] = useState(null);
  const [isSubmittingInfo, setIsSubmittingInfo] = useState(false);
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);

  // --- Form Data State ---
  const [infoData, setInfoData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: ''
  });

  const [passwordData, setPasswordData] = useState({
    old_password: '',
    new_password: '',
    confirm_password: ''
  });

  // Reset the form every time the modal opens
  useEffect(() => {
    if (isOpen && initialData) {
      setInfoData({
        first_name: initialData.first_name || '',
        last_name: initialData.last_name || '',
        email: initialData.email || '',
        phone: initialData.phone || ''
      });
      setPasswordData({ old_password: '', new_password: '', confirm_password: '' });
      setInfoError(null);
      setInfoSuccess(null);
      setPasswordError(null);
      setPasswordSuccess(null);
    }
  }, [isOpen, initialData]);

  const handleInfoChange = (e) => {
    const { name, value } = e.target;
    setInfoData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleInfoUpdate = async (e) => {
    e.preventDefault();
    setIsSubmittingInfo(true);
    setInfoError(null);
    setInfoSuccess(null);

    try {
      const response = await axios.patch('/api/auth/profile/', infoData);
      localStorage.setItem('user', JSON.stringify(response.data));
      setInfoSuccess("Profile information updated successfully!");
      onSuccess(response.data); // Tell the parent component to update the UI
    } catch (err) {
      console.error(err);
      setInfoError(err.response?.data?.detail || "Failed to update profile.");
    } finally {
      setIsSubmittingInfo(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (passwordData.new_password !== passwordData.confirm_password) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setIsSubmittingPassword(true);

    try {
      await axios.put('/api/auth/change-password/', {
        old_password: passwordData.old_password,
        new_password: passwordData.new_password
      });
      setPasswordSuccess("Password updated successfully!");
      setPasswordData({ old_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      console.error(err);
      setPasswordError(
        err.response?.data?.old_password?.[0] || 
        err.response?.data?.new_password?.[0] || 
        "Failed to update password."
      );
    } finally {
      setIsSubmittingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm(
      "Are you absolutely sure you want to delete your account? This action cannot be undone and all your contacts will be lost."
    );

    if (confirmDelete) {
      try {
        await axios.delete('/api/auth/profile/');
        localStorage.clear();
        navigate('/register');
      } catch (err) {
        console.error(err);
        setInfoError("Failed to delete account. Please try again.");
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        
        <div className="modal-header">
          <h3 className="modal-title">Account Settings</h3>
          <button className="btn-cancel" onClick={onClose}>Close</button>
        </div>

        {/* Section 1: Basic Info */}
        <div className="modal-section">
          <h4 className="section-title">Update Information</h4>
          {infoError && <div className="error-alert">{infoError}</div>}
          {infoSuccess && <div className="success-alert">{infoSuccess}</div>}
          
          <form onSubmit={handleInfoUpdate}>
            <div className="form-group">
              <label>First Name</label>
              <input type="text" name="first_name" value={infoData.first_name} onChange={handleInfoChange} required />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input type="text" name="last_name" value={infoData.last_name} onChange={handleInfoChange} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" value={infoData.email} onChange={handleInfoChange} required />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input type="tel" name="phone" value={infoData.phone} onChange={handleInfoChange} required />
            </div>
            
            <div className="modal-actions">
              <button type="submit" className="btn-submit" disabled={isSubmittingInfo}>
                {isSubmittingInfo ? 'Saving...' : 'Save Info'}
              </button>
            </div>
          </form>
        </div>

        <div className="modal-divider"></div>

        {/* Section 2: Change Password */}
        <div className="modal-section">
          <h4 className="section-title">Change Password</h4>
          {passwordError && <div className="error-alert">{passwordError}</div>}
          {passwordSuccess && <div className="success-alert">{passwordSuccess}</div>}

          <form onSubmit={handlePasswordUpdate}>
            <div className="form-group">
              <label>Current Password</label>
              <input type="password" name="old_password" value={passwordData.old_password} onChange={handlePasswordChange} required />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input type="password" name="new_password" value={passwordData.new_password} onChange={handlePasswordChange} required minLength="8" />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input type="password" name="confirm_password" value={passwordData.confirm_password} onChange={handlePasswordChange} required minLength="8" />
            </div>

            <div className="modal-actions">
              <button type="submit" className="btn-submit" disabled={isSubmittingPassword}>
                {isSubmittingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>

        <div className="modal-divider"></div>

        {/* Section 3: Danger Zone */}
        <div className="danger-zone">
          <h4 className="danger-title">Danger Zone</h4>
          <button type="button" onClick={handleDeleteAccount} className="btn-danger-outline">
            Delete Account Permanently
          </button>
        </div>

      </div>
    </div>
  );
}