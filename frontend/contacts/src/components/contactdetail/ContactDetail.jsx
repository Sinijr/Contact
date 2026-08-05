import './ContactDetail.css';
import axios from 'axios';
import { useState , useEffect} from 'react';
import { Link, useParams } from 'react-router-dom';


export default function ContactDetail() {
  const {id} = useParams();
  const [viewContact, setViewContact] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/api/${id}/`)
    .then(response => setViewContact(response.data))
    .catch(error => setError(error))
  }, [id])

  if (error) return <p>{error}</p>;
  if (!viewContact) return <p>Loading item details...</p>;

  return (
    <div className="detail-card">
      <div className="detail-header">
        <div className="avatar">{viewContact.first_name[0]}{viewContact.last_name[0]}</div>
        <div>
          <h2 className="detail-name">{viewContact.first_name}</h2>
          <span className="detail-badge">{viewContact.last_name}</span>
        </div>
      </div>

      <div className="detail-info">
        <div className="info-item">
          <span className="info-label">Email Address</span>
          <span className="info-value">{viewContact.email}</span>
        </div>

        <div className="info-item">
          <span className="info-label">Phone Number</span>
          <span className="info-value">{viewContact.phone}</span>
        </div>
      </div>

      <div className="detail-footer">
        <Link to="/contacts" className="btn-action view">Back to List</Link>
        <Link to={`edit/`} className="btn-action edit">Edit Details</Link>
      </div>
    </div>
  );
}