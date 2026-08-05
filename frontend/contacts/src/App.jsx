import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import ListContacts from './components/listcontacts/ListContacts';
import ContactDetail from './components/contactdetail/ContactDetail';
import EditContactForm from './components/editcontact/EditContactForm';
import CreateContactForm from './components/createcontact/CreateContactForm';



function App() {


  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='contacts/' element={<ListContacts />} />
          <Route path="contacts/:id/" element={<ContactDetail />} />
          <Route path='contacts/:id/edit/' element={<EditContactForm />} />
          <Route path='contacts/create/' element={<CreateContactForm />} />
        </Routes>
      </BrowserRouter>

    </>
  )
}

export default App
