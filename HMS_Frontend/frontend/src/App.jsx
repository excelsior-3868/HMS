import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PasswordReset from "./pages/PasswordReset";
import PasswordResetConfirm from "./pages/PasswordResetConfirm";
import { useState } from 'react'
import AuthProvider from "./context/AuthContext";
import Privateroute from "./routes/PrivateRoute";
import Publicroute from "./routes/PublicRoute";
import Layout from './pages/Layout';
import Patients from './pages/Patients';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import Insurance from './pages/Insurance';
import Dashboard from "./pages/Dashboard";
import ChangePassword from "./pages/ChangePassword";
import ListPatients from "./pages/ListPatients";
import PatientDocument from "./pages/PatientDocument";
import OutgoingLetter from "./pages/OutgoingLetter";



const NotFound = () => (
  <div className="text-center mt-20">
    <h1 className="text-4xl font-bold text-red-500">404</h1>
    <p className="text-gray-700 mt-4">Page Not Found</p>
  </div>
);


function App() {
  return (
    <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path='/register' element={<Publicroute><Register/></Publicroute> } /> 
        <Route path='/password-reset' element={<Publicroute><PasswordReset /></Publicroute> } /> 
        <Route path='/password-reset-confirm' element={<Publicroute><PasswordResetConfirm /></Publicroute> } /> 
               
          <Route path="/" element={<Privateroute><Layout /></Privateroute>}>
          <Route index element={<Dashboard />} />
          <Route path="add_patients" element={<Patients />} />
           <Route path="list_patients" element={<ListPatients />} />
          <Route path="patients_document/:id" element={<PatientDocument />} />
           <Route path="outgoing_letter" element={<OutgoingLetter />} />
          <Route path="change-password" element={<ChangePassword />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="insurance" element={<Insurance />} />
          {/* Catch-all route */}
          <Route path="*" element={<NotFound />} />
          
        </Route>
      </Routes>
    </BrowserRouter>
    </AuthProvider>
  );
}

export default App;




