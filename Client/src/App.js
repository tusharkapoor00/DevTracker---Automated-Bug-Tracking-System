import React, { useState } from 'react';
import BugForm from './components/BugForm';
import BugList from './components/BugList';
import Login from './components/Login';
import { Toaster } from 'react-hot-toast';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Logout Function
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <Toaster position="top-right" reverseOrder={false} /> {/* Add this line */}
      {!token ? (
        // If NO token, show Login
        <Login setToken={setToken} />
      ) : (
        // If token EXISTS, show Dashboard
        <div className="max-w-7xl mx-auto">
          <header className="flex justify-between items-center mb-12">
            <div>
              <h1 className="text-4xl font-black text-blue-900 tracking-tighter">DEVTRACKER <span className="text-blue-500">.</span></h1>
              <p className="text-gray-400 font-medium">Internal Bug Reporting System</p>
            </div>
            <button 
                onClick={handleLogout}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-all font-bold text-sm"
            >
              Logout
            </button>
          </header>
          
          <div className="grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <BugForm />
            </div>
            <div className="lg:col-span-8">
              <BugList />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;