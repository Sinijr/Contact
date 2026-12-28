import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import './App.css';
import '../src/api/SetupAxios';
import { ListContacts } from './components/listcontacts/ListContacts';
import { ContactDetail } from './components/contactdetail/ContactDetail';
import { EditContactForm } from './components/editcontact/EditContactForm';
import { CreateContactForm } from './components/createcontact/CreateContactForm';
import { Login } from './authentication/Login';
import { Register } from './authentication/Register';
import { VerifyEmail } from './authentication/VerifyEmail';
import { Profile } from './components/profile/Profile';
import { ProtectedRoute } from './authentication/protectedroutes/ProtectedRoute';
import { SessionExpiryModal } from './components/session/SessionExpiryModal';

function App() {
  return (
    <>
      <SessionExpiryModal />

      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Navigate to='/login' />} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route
            path='/verify-email'
            element={
              <ProtectedRoute requireVerified={false}>
                <VerifyEmail />
              </ProtectedRoute>
            }
          />
          <Route
            path='/contacts'
            element={
              <ProtectedRoute>
                <ListContacts />
              </ProtectedRoute>
            }
          />
          <Route
            path='/profile'
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path='/contacts/:id/'
            element={
              <ProtectedRoute>
                <ContactDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path='/contacts/:id/edit/'
            element={
              <ProtectedRoute>
                <EditContactForm />
              </ProtectedRoute>
            }
          />
          <Route
            path='/contacts/create/'
            element={
              <ProtectedRoute>
                <CreateContactForm />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;