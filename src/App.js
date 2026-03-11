import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import './styles.css';
import AppliedLeaveForm from './component/AppliedLeaveForm';
import  EmployeeManagement from './component/EmployeeManagement';

function App() {
  return (
    <Router>
      <div className="container">
        <nav>
          <ul>
            <li><Link to="/">EmployeeManagement</Link></li>
            <li><Link to="/leave">Applied LeaveForm</Link></li>
          </ul>
        </nav>

        <Routes>
          <Route path="/" element={<EmployeeManagement />} />
          <Route path="/leave" element={<AppliedLeaveForm />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;