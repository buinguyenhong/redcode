
import React, { useState, useEffect, useCallback } from 'react';
import { Department } from './types';
import { DEPARTMENTS } from './constants';
import LoginScreen from './components/LoginScreen';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [loggedInDepartment, setLoggedInDepartment] = useState<Department | null>(null);

  useEffect(() => {
    // Check local storage for a saved session
    const savedDeptId = localStorage.getItem('loggedInDepartmentId');
    if (savedDeptId) {
      const department = DEPARTMENTS.find(d => d.id === savedDeptId);
      if (department) {
        setLoggedInDepartment(department);
      }
    }
  }, []);

  const handleLogin = useCallback((department: Department) => {
    localStorage.setItem('loggedInDepartmentId', department.id);
    setLoggedInDepartment(department);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('loggedInDepartmentId');
    setLoggedInDepartment(null);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {loggedInDepartment ? (
        <Dashboard department={loggedInDepartment} onLogout={handleLogout} />
      ) : (
        <LoginScreen onLogin={handleLogin} />
      )}
    </div>
  );
};

export default App;
