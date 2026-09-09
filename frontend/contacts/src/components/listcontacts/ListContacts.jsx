import './ListContacts.css';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Navbar } from '../navbar/NavBar'; 
import { SearchBar } from '../searchbar/SearchBar';
import { Link } from 'react-router-dom';

export function ListContacts() {
  const [contacts, setContacts] = useState([]);
  
  const [nextUrl, setNextUrl] = useState(null);
  const [prevUrl, setPrevUrl] = useState(null);
  const [currentUrl, setCurrentUrl] = useState('/api/contacts/');
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchContacts = async (url) => {
    setIsLoading(true);
    try {
      const response = await axios.get(url);
      setContacts(response.data.results); 
      setNextUrl(response.data.next);     
      setPrevUrl(response.data.previous); 
      setTotalCount(response.data.count); 
      setCurrentUrl(url);                
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const getContacts = async () =>{
      fetchContacts('/api/contacts/');
    }
    getContacts()
  }, []);

  const deleteContact = async (id) => {
    if (!window.confirm("Are you sure you want to delete this contact?")) return;

    try {
      await axios.delete(`/api/contacts/${id}/`);
      fetchContacts(currentUrl); 
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="page-container">
      <Navbar /> 
      
      <div className="content-wrapper">
        
        <SearchBar />
        
        <div className="list-header">
          <h2>Contacts <span className="contact-count">({totalCount} Total)</span></h2>
          <Link to={'create/'} className="btn-primary">Add New Contact</Link>
        </div>

        <div className="table-container">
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
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="empty-state">
                    <span className="spinner"></span> Loading contacts...
                  </td>
                </tr>
              ) : contacts.length > 0 ? (
                contacts.map(contact => (
                  <tr key={contact.id}>
                    <td>{contact.first_name}</td>
                    <td>{contact.last_name}</td>
                    <td>{contact.email}</td>
                    <td>{contact.phone}</td>
                    <td className="actions-cell">
                      <Link to={`/contacts/${contact.id}`} className="btn-action view">View</Link>
                      <Link to={`/contacts/${contact.id}/edit`} className="btn-action edit">Edit</Link>
                      <button type="button" onClick={() => deleteContact(contact.id)} className="btn-action delete">Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="empty-state">
                    No contacts found. Click 'Add New Contact' to get started!
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {totalCount > 0 && (
            <div className="pagination-container">
              <button 
                onClick={() => fetchContacts(prevUrl)} 
                disabled={!prevUrl || isLoading}
                className="btn-pagination"
              >
                &laquo; Previous
              </button>
              
              <span className="pagination-info">
                 Showing page results
              </span>

              <button 
                onClick={() => fetchContacts(nextUrl)} 
                disabled={!nextUrl || isLoading}
                className="btn-pagination"
              >
                Next &raquo;
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}