import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../navbar/NavBar';
import { ProfileModal } from './profilemodal/ProfileModal'; // Import the new modal
import './Profile.css';

export function Profile() {
  const [profileData, setProfileData] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get('/api/auth/profile/');
        setProfileData(response.data);
      } catch (error) {
        console.log(error);
      }
    };
    fetchProfile();
  }, []);

  const logOut = async (e) => {
    if (e) e.preventDefault();
    try {
      await axios.post('/api/auth/logout/', {});
    } catch (error) {
      console.log(error);
    } finally {
      localStorage.clear();
      navigate('/login');
    }
  };

  const handleProfileUpdate = (updatedData) => {
    setProfileData(updatedData);
  };

  if (!profileData) {
    return (
      <div className="page-wrapper">
        <Navbar />
        <div className="loading-container">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <Navbar />
      
      <div className="profile-container">
        <div className="profile-card">
          
          <div className="profile-header">
            <div className="profile-avatar">
              {profileData.first_name?.[0]}{profileData.last_name?.[0]}
            </div>
            <h2 className="profile-name">{profileData.first_name} {profileData.last_name}</h2>
            <p className="profile-role">User Account</p>
          </div>

          <div className="profile-details">
            <div className="detail-group">
              <span className="detail-label">First Name</span>
              <span className="detail-value">{profileData.first_name}</span>
            </div>
            <div className="detail-group">
              <span className="detail-label">Last Name</span>
              <span className="detail-value">{profileData.last_name}</span>
            </div>
            <div className="detail-group">
              <span className="detail-label">Email Address</span>
              <span className="detail-value">{profileData.email}</span>
            </div>
            <div className="detail-group">
              <span className="detail-label">Phone Number</span>
              <span className="detail-value">{profileData.phone}</span>
            </div>
          </div>

          <div className="profile-actions">
            <button onClick={() => setIsModalOpen(true)} type="button" className="btn btn-edit">
              Edit Profile
            </button>
            <button onClick={logOut} type="button" className="btn btn-logout">
              Log Out
            </button>
          </div>

        </div>
      </div>

      {isModalOpen && (
        <ProfileModal 
          onClose={() => setIsModalOpen(false)} 
          initialData={profileData}
          onSuccess={handleProfileUpdate}
        />
      )}
    </div>
  );
}