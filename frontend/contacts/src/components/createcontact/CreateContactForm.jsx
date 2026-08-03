import './CreateContactForm.css';

export default function CreateContactForm() {
  return (
    <div className="form-card">
      <h2 className="form-title">Create New Contact</h2>
      
      <form>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="first_name">First Name</label>
            <input type="text" id="first_name" placeholder="Enter first name" />
          </div>

          <div className="form-group">
            <label htmlFor="last_name">Last Name</label>
            <input type="text" id="last_name" placeholder="Enter last name" />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input type="email" id="email" placeholder="name@example.com" />
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number</label>
          <input type="tel" id="phone" placeholder="+1 (555) 000-0000" />
        </div>

        <div className="form-actions">
          <button type="button" className="btn-cancel">Cancel</button>
          <button type="submit" className="btn-submit">Save Contact</button>
        </div>
      </form>
    </div>
  );
}