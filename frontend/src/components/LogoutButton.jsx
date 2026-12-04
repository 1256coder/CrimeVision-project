import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';

const LogoutButton = () => {
  const { logout } = useAuth();
  const { isDarkMode } = useContext(ThemeContext);
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState(null);

  const handleLogout = async () => {
    if (isLoggingOut) return; // Prevent multiple clicks
    
    setIsLoggingOut(true);
    setError(null);
    
    try {
      console.log("Attempting logout...");
      await logout();
      console.log("Logout successful");
      // Navigate to login page after successful logout
      navigate('/login');
    } catch (err) {
      console.error("Logout failed:", err);
      setError("Logout failed. Please try again.");
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <button 
        onClick={handleLogout}
        className={`flex items-center space-x-2 ${
          isDarkMode 
            ? 'text-gray-400 hover:text-red-500 bg-gray-800/30' 
            : 'text-gray-600 hover:text-blue-500 bg-gray-200'
          } transition-colors px-3 py-1.5 rounded-lg`}
        disabled={isLoggingOut}
      >
        <LogOut className="h-4 w-4" />
        <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
      </button>
      
      {error && (
        <div className="absolute top-12 right-0 bg-red-500/80 text-white px-4 py-2 rounded text-sm">
          {error}
        </div>
      )}
    </>
  );
};

export default LogoutButton;
