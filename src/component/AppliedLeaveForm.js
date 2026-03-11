import React, { useState, useEffect } from 'react';
import { db } from '../firebaseConfig';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';

function AppliedLeaveForm() {
  const [uniqueNumber, setUniqueNumber] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [foundEmployee, setFoundEmployee] = useState(null);

  const fetchEmployeeDetails = async (number) => {
    try {
      console.log(`Fetching details for Unique Number: ${number}`);
      const employeeQuery = query(collection(db, 'employees'), where('uniqueNumber', '==', Number(number)));
      const querySnapshot = await getDocs(employeeQuery);

      if (!querySnapshot.empty) {
        const employeeData = querySnapshot.docs[0].data();
        console.log(`Employee data found: ${JSON.stringify(employeeData)}`);
        setFoundEmployee({ id: querySnapshot.docs[0].id, ...employeeData });
      } else {
        console.log('No such employee!');
        setFoundEmployee(null);
      }
    } catch (error) {
      console.error('Error fetching employee details:', error);
      setFoundEmployee(null);
    }
  };

  useEffect(() => {
    if (uniqueNumber.trim() !== '') {
      fetchEmployeeDetails(uniqueNumber);
    } else {
      setFoundEmployee(null);
    }
  }, [uniqueNumber]);

  // Handler for unique number input change
  const handleUniqueNumberChange = (e) => {
    const newUniqueNumber = e.target.value;
    setUniqueNumber(newUniqueNumber);
  };

  // Handler for form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!foundEmployee) {
      alert('Please enter a valid Unique Number.');
      return;
    }

    // Date validation
    if (new Date(startDate) >= new Date(endDate)) {
      alert('End date must be after start date.');
      return;
    }

    try {
      await addDoc(collection(db, 'appliedLeave'), {
        name: foundEmployee.name,
        employeeId: foundEmployee.uniqueNumber.toString(),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        appliedAt: new Date(),
      });

      // Reset form fields after successful submission
      setUniqueNumber('');
      setStartDate('');
      setEndDate('');
      setFoundEmployee(null);

      alert('Leave applied successfully!');
    } catch (error) {
      console.error('Error applying leave:', error);
      alert('Error applying leave. Please try again.');
    }
  };

  return (
    <div>
      <h2>Apply for Leave</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="uniqueNumber">Unique Number:</label>
          <input
            type="number"
            id="uniqueNumber"
            value={uniqueNumber}
            onChange={handleUniqueNumberChange}
            required
          />
        </div>
        <div>
          <label htmlFor="name">Employee Name:</label>
          <input
            type="text"
            id="name"
            value={foundEmployee ? foundEmployee.name : 'Employee not found'}
            readOnly
          />
        </div>
        {foundEmployee && (
          <>
            <div>
              <label htmlFor="startDate">Start Date:</label>
              <input
                type="date"
                id="startDate"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="endDate">End Date:</label>
              <input
                type="date"
                id="endDate"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
            <button type="submit">Apply Leave</button>
          </>
        )}
      </form>
    </div>
  );
}

export default AppliedLeaveForm;