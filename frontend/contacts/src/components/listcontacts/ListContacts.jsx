import './ListContacts.css';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

export default function ListContacts() {
  const [contacts, setcontacts] = useState([]);

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/')
    .then(response => {setcontacts(response.data)})
    .catch(error => console.log(error))
  }, [])

  return (
    <div className="list-container">
      <div className="list-header">
        <h2>Contacts Directory</h2>
        <button className="btn-primary">Add New Contact</button>
      </div>

      <table className="contacts-table">
        <thead>
          <tr>
            <th>First Name</th>
            <th>Last Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {contacts.map(contact => (
            <tr key={contact.id}>
            <td>{contact.first_name}</td>
            <td>{contact.last_name}</td>
            <td>{contact.email}</td>
            <td>{contact.phone}</td>
            <td className="actions-cell">
              <Link to={`/contacts/${contact.id}`} className="btn-action view">View</Link>
              <Link to={`/contacts/${contact.id}/edit`} className="btn-action edit">Edit</Link>
              <a className="btn-action delete">Delete</a>
            </td>
          </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}