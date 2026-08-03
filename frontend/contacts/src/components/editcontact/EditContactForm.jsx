import './EditContactForm.css';
// import { useState, useEffect } from 'react';

export default function EditContactForm() {
  return (
    <div className="edit-card">
      <h2 className="edit-title">Edit Contact</h2>
      
      <form>
        <div className="edit-row">
          <div className="edit-group">
            <label htmlFor="edit_first_name">First Name</label>
            <input type="text" id="edit_first_name" defaultValue="Jane" />
          </div>

          <div className="edit-group">
            <label htmlFor="edit_last_name">Last Name</label>
            <input type="text" id="edit_last_name" defaultValue="Doe" />
          </div>
        </div>

        <div className="edit-group">
          <label htmlFor="edit_email">Email Address</label>
          <input type="email" id="edit_email" defaultValue="jane.doe@example.com" />
        </div>

        <div className="edit-group">
          <label htmlFor="edit_phone">Phone Number</label>
          <input type="tel" id="edit_phone" defaultValue="+1 (555) 019-2834" />
        </div>

        <div className="edit-actions">
          <button type="button" className="btn-cancel">Discard Changes</button>
          <button type="submit" className="btn-save">Update Contact</button>
        </div>
      </form>
    </div>
  );
}