import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import './App.css';
import { ListContacts } from './components/listcontacts/ListContacts';
import { ContactDetail } from './components/contactdetail/ContactDetail';
import { EditContactForm } from './components/editcontact/EditContactForm';
import { CreateContactForm } from './components/createcontact/CreateContactForm';
import { Login } from './authentication/Login';
import { Register } from './authentication/Register';
import { Profile } from './components/profile/Profile';
import axios from 'axios';
import { ProtectedRoute } from './authentication/protectedroutes/ProtectedRoute';

axios.defaults.baseURL = 'http://localhost:8000';
axios.defaults.withCredentials = true



function App() {

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Navigate to='/login' />} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path="/contacts"
            element={
              <ProtectedRoute>
                <ListContacts />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route path="contacts/:id/" element={<ContactDetail />} />
          <Route path='contacts/:id/edit/' element={<EditContactForm />} />
          <Route path='contacts/create/' element={<CreateContactForm />} />
          <Route path='profile/' element={<Profile />} />
        </Routes>
      </BrowserRouter>

    </>
  )
}

export default App
