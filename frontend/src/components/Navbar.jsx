import React, { useEffect, useState, useRef, useContext, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Map, Users, Database, BarChart2, Moon, Sun, TrendingUp } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext'; // Import useAuth to get user role

const Navbar = () => {
  const location = useLocation();
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const navContainerRef = useRef(null);
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);
  const { role } = useAuth(); // Get the user's role
  
  const isActive = useCallback((path) => {
    return location.pathname.startsWith(path);
  }, [location.pathname]);

  // Update indicator position based on active link - without animation
  useEffect(() => {
    if (navContainerRef.current) {
      const navItems = navContainerRef.current.querySelectorAll('.nav-item');
      navItems.forEach((item) => {
        const path = item.getAttribute('data-path');
        if (isActive(path)) {
          const rect = item.getBoundingClientRect();
          const left = item.offsetLeft;
          // Set position and make visible immediately
          setIndicatorStyle({
            left: left,
            width: rect.width,
            opacity: 1
          });
        }
      });
    }
  }, [location.pathname, isActive]);

  return (
    <nav className={`${isDarkMode ? 'bg-[#202630] text-gray-300' : 'bg-white text-gray-700'} py-3 fixed top-0 left-0 right-0 w-full z-[1000] ${isDarkMode ? 'shadow-md' : 'shadow-sm border-b border-gray-200'} backdrop-filter backdrop-blur-md`}>
      <div className="container-fluid px-2 sm:px-6 flex items-center relative h-8">
        {/* Logo on the left */}
        <Link to="/" className="flex items-center space-x-2">
          <Shield className={`h-6 w-6 ${isDarkMode ? 'text-red-600' : 'text-blue-600'} animate-pulse hover:animate-none hover:scale-110 transition-all duration-300`} />
          <span className={`text-base font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>CrimeVision</span>
        </Link>
        
        {/* Properly centered navigation container */}
        <div 
          ref={navContainerRef} 
          className={`border ${isDarkMode ? 'border-gray-700/50' : 'border-gray-300'} rounded-full px-3 py-1.5 flex space-x-1 absolute left-1/2 transform -translate-x-1/2`}
          style={{ margin: '0 auto' }}
        >
          {/* Background Indicator - No Animation or Transition */}
          <div 
            className={`absolute inset-y-0 ${isDarkMode ? 'bg-gradient-to-r from-red-900/20 to-red-900/40' : 'bg-gradient-to-r from-blue-300/20 to-blue-400/40'} rounded-full`}
            style={{ 
              left: `${indicatorStyle.left}px`,
              width: `${indicatorStyle.width}px`,
              opacity: indicatorStyle.opacity,
              transitionProperty: 'none'
            }}
          ></div>
          
          {/* Navigation Links */}
          <Link 
            to="/hotspot-prediction" 
            data-path="/hotspot-prediction"
            className="nav-item px-4 py-1 rounded-full transition-all duration-300 flex items-center relative z-10 group"
            style={isActive('/hotspot-prediction') ? { fontWeight: '500', color: isDarkMode ? 'white' : '#111827' } : { color: isDarkMode ? 'rgb(156 163 175)' : 'rgb(75 85 99)' }}
          >
            <Map className={`h-4 w-4 mr-2 transition-transform duration-300 ${isActive('/hotspot-prediction') ? (isDarkMode ? 'text-red-400' : 'text-blue-500') + ' rotate-3 scale-110' : 'group-hover:scale-110'}`} />
            Maps
          </Link>
          <Link 
            to="/community-reports" 
            data-path="/community-reports"
            className="nav-item px-4 py-1 rounded-full transition-all duration-300 flex items-center relative z-10 group"
            style={isActive('/community-reports') ? { fontWeight: '500', color: isDarkMode ? 'white' : '#111827' } : { color: isDarkMode ? 'rgb(156 163 175)' : 'rgb(75 85 99)' }}
          >
            <Users className={`h-4 w-4 mr-2 transition-transform duration-300 ${isActive('/community-reports') ? (isDarkMode ? 'text-red-400' : 'text-blue-500') + ' rotate-3 scale-110' : 'group-hover:scale-110'}`} />
            Community
          </Link>
          
          {/* Only show Data link if user is an official */}
          {role === "official" && (
            <Link 
              to="/data-management" 
              data-path="/data-management"
              className="nav-item px-4 py-1 rounded-full transition-all duration-300 flex items-center relative z-10 group"
              style={isActive('/data-management') ? { fontWeight: '500', color: isDarkMode ? 'white' : '#111827' } : { color: isDarkMode ? 'rgb(156 163 175)' : 'rgb(75 85 99)' }}
            >
              <Database className={`h-4 w-4 mr-2 transition-transform duration-300 ${isActive('/data-management') ? (isDarkMode ? 'text-red-400' : 'text-blue-500') + ' rotate-3 scale-110' : 'group-hover:scale-110'}`} />
              Data
            </Link>
          )}
          
          <Link 
            to="/analytics" 
            data-path="/analytics"
            className="nav-item px-4 py-1 rounded-full transition-all duration-300 flex items-center relative z-10 group"
            style={isActive('/analytics') ? { fontWeight: '500', color: isDarkMode ? 'white' : '#111827' } : { color: isDarkMode ? 'rgb(156 163 175)' : 'rgb(75 85 99)' }}
          >
            <BarChart2 className={`h-4 w-4 mr-2 transition-transform duration-300 ${isActive('/analytics') ? (isDarkMode ? 'text-red-400' : 'text-blue-500') + ' rotate-3 scale-110' : 'group-hover:scale-110'}`} />
            Analytics
          </Link>
          <Link 
            to="/crime-prediction" 
            data-path="/crime-prediction"
            className="nav-item px-4 py-1 rounded-full transition-all duration-300 flex items-center relative z-10 group"
            style={isActive('/crime-prediction') ? { fontWeight: '500', color: isDarkMode ? 'white' : '#111827' } : { color: isDarkMode ? 'rgb(156 163 175)' : 'rgb(75 85 99)' }}
          >
            <TrendingUp className={`h-4 w-4 mr-2 transition-transform duration-300 ${isActive('/crime-prediction') ? (isDarkMode ? 'text-red-400' : 'text-blue-500') + ' rotate-3 scale-110' : 'group-hover:scale-110'}`} />
            Predictions
          </Link>
          {/* Add this new navigation link */}
          <Link 
            to="/safest-path" 
            data-path="/safest-path"
            className="nav-item px-4 py-1 rounded-full transition-all duration-300 flex items-center relative z-10 group"
            style={isActive('/safest-path') ? { fontWeight: '500', color: isDarkMode ? 'white' : '#111827' } : { color: isDarkMode ? 'rgb(156 163 175)' : 'rgb(75 85 99)' }}
          >
            <Map className={`h-4 w-4 mr-2 transition-transform duration-300 ${isActive('/safest-path') ? (isDarkMode ? 'text-red-400' : 'text-blue-500') + ' rotate-3 scale-110' : 'group-hover:scale-110'}`} />
            Safe Path
          </Link>
        </div>
        
        {/* Theme Toggle Switch - Far right */}
        <div className="ml-auto">
          <button 
            onClick={toggleTheme}
            className={`relative w-12 h-6 rounded-full ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-200'} flex items-center px-1 transition-colors duration-300 ${isDarkMode ? 'border border-gray-700/50' : 'border border-gray-300'} focus:outline-none`}
            aria-label="Toggle theme"
          >
            <div 
              className={`w-4 h-4 rounded-full transition-transform duration-300 flex items-center justify-center ${
                isDarkMode ? 'bg-gray-800 translate-x-6' : 'bg-gray-200 translate-x-0'
              }`}
            >
              {isDarkMode ? 
                <Moon size={10} className="text-blue-300" /> : 
                <Sun size={10} className="text-yellow-400" />
              }
            </div>
            <span className="sr-only">{isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;