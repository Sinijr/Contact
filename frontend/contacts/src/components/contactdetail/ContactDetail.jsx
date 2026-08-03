import './ContactDetail.css';

export default function ContactDetail() {
  return (
    <div className="detail-card">
      <div className="detail-header">
        <div className="avatar">JD</div>
        <div>
          <h2 className="detail-name">Jane Doe</h2>
          <span className="detail-badge">Contact #12</span>
        </div>
      </div>

      <div className="detail-info">
        <div className="info-item">
          <span className="info-label">Email Address</span>
          <span className="info-value">jane.doe@example.com</span>
        </div>

        <div className="info-item">
          <span className="info-label">Phone Number</span>
          <span className="info-value">+1 (555) 019-2834</span>
        </div>
      </div>

      <div className="detail-footer">
        <button className="btn-back">Back to List</button>
        <button className="btn-edit">Edit Details</button>
      </div>
    </div>
  );
}