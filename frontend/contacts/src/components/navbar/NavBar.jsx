import { Link } from 'react-router-dom';
import './Navbar.css';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useEffect, useState } from 'react';

export function Navbar() {
  const navigate = useNavigate();

  const logOut = async (e) => {
    e.preventDefault()
    try{
      await axios.post('/api/auth/logout/', {})
      navigate('/login')
    }catch(error){
      console.log(error)
    }finally{
      localStorage.clear(); 
      navigate('/login', { replace: true }); 
    }
  }

  const [user, setUser] = useState([])
  
  
  useEffect(()=>{
      const getUserData = async () => {
        const userData = await axios.get('/api/auth/profile')
        setUser(userData.data)
      }
      getUserData()
  }, [])

  return (
    <nav className="navbar">
      
      <div className="navbar-brand">
        <Link to="/contacts" className="navbar-logo">
          {user.first_name}
        </Link>
      </div>

      <ul className="navbar-links">
        <li>
          <Link to="/contacts" className="nav-item">
            Contacts
          </Link>
        </li>
        
        <li>
          <Link to="/profile" className="nav-item nav-profile">
            Profile
          </Link>
        </li>
        
        <li>
          <Link className="nav-item nav-logout" onClick={logOut}>
            Log Out
          </Link>
        </li>
      </ul>

    </nav>
  );
}