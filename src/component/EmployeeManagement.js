import React, { useState, useEffect } from 'react';
import { db } from '../firebaseConfig';
import { collection, addDoc, onSnapshot, query, where, updateDoc, doc, getDocs } from 'firebase/firestore';

function EmployeeManagement() {
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [foundEmployee, setFoundEmployee] = useState(null);
  const [leaveStatus, setLeaveStatus] = useState(null);
  const [isApproving, setIsApproving] = useState(false);
  const [isApplyingLeave, setIsApplyingLeave] = useState(false);
  const [allEmployees, setAllEmployees] = useState([]);

  useEffect(() => {
    // Fetch all employees and their leave status
    const fetchAllEmployees = async () => {
      const employeeSnapshot = await getDocs(collection(db, 'employees'));
      const employees = employeeSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      const leaveSnapshot = await getDocs(collection(db, 'appliedLeave'));
      const leaves = leaveSnapshot.docs.reduce((acc, doc) => {
        const leaveData = doc.data();
        acc[leaveData.employeeId] = leaveData;
        return acc;
      }, {});

      const employeesWithLeaveStatus = employees.map(employee => ({
        ...employee, 
        leaveStatus: leaves[employee.uniqueNumber.toString()] || null,
      }));

      setAllEmployees(employeesWithLeaveStatus);
  };
    fetchAllEmployees();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFoundEmployee(null);
      setLeaveStatus(null);
      return;
    }

    const employeeQuery = query(collection(db, 'employees'), where('uniqueNumber', '==', Number(searchTerm)));
    const unsubscribeEmployee = onSnapshot(employeeQuery, (querySnapshot) => {
      if (!querySnapshot.empty) {
        const employeeData = querySnapshot.docs[0].data();
        setFoundEmployee({ id: querySnapshot.docs[0].id, ...employeeData });

        const leaveQuery = query(collection(db, 'appliedLeave'), where('employeeId', '==', employeeData.uniqueNumber.toString()));
        const unsubscribeLeave = onSnapshot(leaveQuery, (leaveSnapshot) => {
          if (!leaveSnapshot.empty) {
            const leaveData = leaveSnapshot.docs[0].data();
            setLeaveStatus({
              applied: true,
              startDate: leaveData.startDate.toDate(),
              endDate: leaveData.endDate.toDate(),
              appliedAt: leaveData.appliedAt.toDate(),
              approved: leaveData.approved || false,
              leaveDocId: leaveSnapshot.docs[0].id,
            });
          } else {
            setLeaveStatus({ applied: false });
          }
        });

        return () => unsubscribeLeave();
      } else {
        setFoundEmployee(null);
        setLeaveStatus(null);
      }
    });

    return () => unsubscribeEmployee();
  }, [searchTerm]);

  const generateUniqueNumber = () => {
    return Math.floor(1000 + Math.random() * 9000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const uniqueNumber = generateUniqueNumber();

    try {
      // Add employee to Firestore
      const newEmployeeRef = await addDoc(collection(db, 'employees'), {
        name: name,
        position: position,
        uniqueNumber: uniqueNumber,
      });

      // Create new employee object
      const newEmployee = {
        id: newEmployeeRef.id,
        name: name,
        position: position,
        uniqueNumber: uniqueNumber,
        leaveStatus: null,
      };

      // Update allEmployees state with new employee
      setAllEmployees((prevEmployees) => [...prevEmployees, newEmployee]);

      // Clear form fields
      setName('');
      setPosition('');

      alert('Employee added successfully!');
    } catch (error) {
     console.error('Error adding employee: ', error);
      alert('Error adding employee. Please try again.');
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const approveLeave = async () => {
    if (leaveStatus && leaveStatus.leaveDocId) {
      setIsApproving(true);
      try {
        const leaveRef = doc(db, 'appliedLeave', leaveStatus.leaveDocId);
        await updateDoc(leaveRef, {
          approved: true,
        });
        
        // Update leave status immediately in the state
        setLeaveStatus((prevStatus) => ({ ...prevStatus, approved: true }));

        // Update the allEmployees state to reflect the change immediately
        setAllEmployees((prevEmployees) =>
          prevEmployees.map((employee) =>
            employee.uniqueNumber === foundEmployee.uniqueNumber
              ? { ...employee, leaveStatus: { ...employee.leaveStatus, approved: true } }
              : employee
          )
        );

        alert('Leave approved successfully!');
      } catch (error) {
        console.error('Error approving leave:', error);
        alert('Error approving leave. Please try again.');
      } finally {
        setIsApproving(false);
      }
    }
  };

  const applyForLeave = async () => {
    if (foundEmployee && !leaveStatus?.applied) {
      setIsApplyingLeave(true);
      try {
        const startDate = new Date(); // You might want to let the user pick these dates
        const endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
        await addDoc(collection(db, 'appliedLeave'), {
          employeeId: foundEmployee.uniqueNumber.toString(),
          startDate: startDate,
          endDate: endDate,
          appliedAt: new Date(),
          approved: false,
        });
        setLeaveStatus({ applied: true, startDate, endDate, appliedAt: new Date(), approved: false });
      } catch (error) {
        console.error('Error applying for leave:', error);
      } finally {
        setIsApplyingLeave(false);
      }
    }
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '20px',
  };

  const cellStyle = {
    border: '1px solid #ddd',
    padding: '8px',
    textAlign: 'left',
  };

  return (
    <div className="employee-management">
      <div className="employee-form">
        <h2>Add New Employee</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: '20px' }}>
            <div style={{ flex: 1 }}>
              <label htmlFor="name">Name:</label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
              />
            </div>
              <div style={{ flex: 1 }}>
              <label htmlFor="position">Position:</label>
              <input
                type="text"
                id="position"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                required
                style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
              />
            </div>
          </div>
           <button type="submit">Add Employee</button>
        </form>
      </div>

      <div className="employee-search">
        <h2>Employee Search</h2>
        <input
          type="number"
          placeholder="Search by unique number..."
          value={searchTerm}
          onChange={handleSearch}
        />
        {foundEmployee && (
          <table style={tableStyle}>
            <tbody>
              <tr>
                <th style={cellStyle}>Unique Number</th>
                <td style={cellStyle}>{foundEmployee.uniqueNumber}</td>
              </tr>
              <tr>
                <th style={cellStyle}>Name</th>
                <td style={cellStyle}>{foundEmployee.name}</td>
              </tr>
              <tr>
                <th style={cellStyle}>Position</th>
                <td style={cellStyle}>{foundEmployee.position}</td>
              </tr>
              <tr>
                <th style={cellStyle}>Leave Applied Status</th>
                <td style={cellStyle}>
                  {leaveStatus?.applied ? 'Applied' : 'Not Applied'}
                  {leaveStatus?.applied && (
                    <>
                      <br />
                      Start Date: {leaveStatus.startDate.toLocaleDateString()}
                      <br />
                      End Date: {leaveStatus.endDate.toLocaleDateString()}
                      <br />
                      Approved: {leaveStatus.approved ? 'Yes' : 'No'}
                    </>
                  )}
                </td>
              </tr>
              {!leaveStatus?.applied && (
                <tr>
                  <th style={cellStyle}>Apply for Leave</th>
                  <td style={cellStyle}>
                    <button onClick={applyForLeave} disabled={isApplyingLeave}>
                      {isApplyingLeave ? 'Applying...' : 'Apply for Leave'}
                    </button>
                  </td>
                </tr>
              )}
              {leaveStatus?.applied && !leaveStatus.approved && (
                <tr>
                  <th style={cellStyle}>Approve Leave</th>
                  <td style={cellStyle}>
                    <button onClick={approveLeave} disabled={isApproving}>
                      {isApproving ? 'Approving...' : 'Approve Leave'}
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="all-employees">
        <h2>All Employees</h2>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={cellStyle}>Unique Number</th>
              <th style={cellStyle}>Name</th>
              <th style={cellStyle}>Position</th>
              <th style={cellStyle}>Leave Status</th>
            </tr>
          </thead>
          <tbody>
            {allEmployees.map((employee) => (
              <tr key={employee.uniqueNumber}>
                <td style={cellStyle}>{employee.uniqueNumber}</td>
                <td style={cellStyle}>{employee.name}</td>
                <td style={cellStyle}>{employee.position}</td>
                <td style={cellStyle}>
                  {employee.leaveStatus
                    ? `Applied (Approved: ${employee.leaveStatus.approved ? 'Yes' : 'No'})`
                    : 'Not Applied'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default EmployeeManagement;
