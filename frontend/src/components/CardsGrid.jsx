import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeContext } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext'; // Import the Auth Context hook
// import supabase from '../utils/SupabaseClient.js'; // Import supabase client
import {
  Shield,
  LogOut,
  Bell,
  User as UserIcon,
  BarChart2,
  MapPin,
  Settings,
  Users,
  AlertCircle,
  Map,
  Users as Community,
  Database,
  LineChart,
  Brain,
  Navigation
} from 'lucide-react';
import LogoutButton from './LogoutButton';

const CardsGrid = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useContext(ThemeContext);
  const { role } = useAuth(); // Get user role from Auth Context
  // Mouse position state for each card
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [activeCard, setActiveCard] = useState(null);

  // Function to handle card transitions
  const handleCardTransition = (path) => {
    // Check if View Transitions API is supported
    if (document.startViewTransition) {
      document.startViewTransition(() => {
        navigate(path);
      });
    } else {
      // Fallback for browsers that don't support the API
      navigate(path);
    }
  };

  // Function to handle mouse movement inside cards
  const handleMouseMove = (e, cardId) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    setActiveCard(cardId);
  };

  // Function to handle mouse leave from cards
  const handleMouseLeave = () => {
    setActiveCard(null);
  };

  return (
    <div className={`w-full ${isDarkMode ? 'text-gray-300' : 'text-gray-800'}`}>
      {/* Main Content - reduce padding to maximize space */}
      <main className="w-full p-1 sm:p-2">
        {/* Header */}
        <header className="flex justify-between items-center mb-4 px-1">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Bell className={`h-5 w-5 ${isDarkMode ? 'text-gray-400 hover:text-red-500' : 'text-gray-500 hover:text-blue-500'} transition-colors cursor-pointer`} />
              <span className={`absolute -top-1 -right-1 ${isDarkMode ? 'bg-red-500' : 'bg-blue-500'} text-white text-xs w-4 h-4 flex items-center justify-center rounded-full`}>3</span>
            </div>
            <div className={`p-1.5 ${isDarkMode ? 'bg-gray-800/50' : 'bg-gray-200'} rounded-full`}>
              <UserIcon className={`h-5 w-5 ${isDarkMode ? 'text-red-500' : 'text-blue-500'}`} />
            </div>
            <span className={isDarkMode ? 'text-gray-300' : 'text-gray-800'}>
              {/* Display role-specific label */}
              {role === 'official' ? 'Official' : 'Public User'}
            </span>
          </div>
          <LogoutButton />
        </header>
        
        {/* Main Panel - Updated responsive grid layout */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 w-full ${
          // If official user (3 cards per row), use standard grid
          // If public user (2 cards per row), adjust the grid to fit cards better
          role === 'official' 
            ? 'md:grid-cols-3' 
            : 'md:grid-cols-2 lg:grid-cols-3'
        }`}>
          {/* First section of cards */}
          
          {/* Maps Section */}
          <section 
            id="maps" 
            className={`${isDarkMode ? 'bg-[#393E46]' : 'bg-[#D9EAFD]'} ${
              isDarkMode ? 'border-gray-700/30' : 'border-gray-300'
            } border p-5 rounded-xl shadow-lg cursor-pointer transition-all relative overflow-hidden group ${
              isDarkMode 
                ? 'hover:shadow-red-900/20 hover:border-red-900/20' 
                : 'hover:shadow-blue-400/30 hover:border-blue-400/50'
            }`}
            onClick={() => handleCardTransition('/hotspot-prediction')}
            style={{ viewTransitionName: 'maps-card' }}
            onMouseMove={(e) => handleMouseMove(e, 'maps')}
            onMouseLeave={handleMouseLeave}
          >
            {activeCard === 'maps' && (
              <div 
                className="absolute pointer-events-none"
                style={{
                  left: `${mousePos.x}px`,
                  top: `${mousePos.y}px`,
                  width: '250px',
                  height: '250px',
                  background: isDarkMode 
                    ? 'radial-gradient(circle,  rgba(239, 68, 68, 0.35) 0%, rgba(0,0,0,0) 85%)' 
                    : 'radial-gradient(circle,  rgba(59, 130, 246, 0.25) 0%, rgba(0,0,0,0) 85%)',
                  transform: 'translate(-50%, -50%)',
                  borderRadius: '50%',
                  filter: 'blur(25px)',
                  mixBlendMode: isDarkMode ? 'overlay' : 'multiply'
                }}
              />
            )}
            <div className="flex items-center mb-3">
              <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-red-500/10' : 'bg-blue-500/10'}`}>
                <Map className={`h-5 w-5 ${isDarkMode ? 'text-red-500' : 'text-blue-500'}`} />
              </div>
              <h2 className={`text-lg font-medium ${isDarkMode ? 'text-gray-100' : 'text-gray-800'} ml-3`}>Maps</h2>
            </div>
            <div className={`${
              isDarkMode ? 'bg-[#222831]' : 'bg-[#BCCCDC]/50'
            } border ${
              isDarkMode ? 'border-gray-700/30' : 'border-blue-200'
            } rounded-xl h-44 flex items-center justify-center ${
              isDarkMode 
                ? 'group-hover:border-red-900/20' 
                : 'group-hover:border-blue-400/50'
            } transition-all`}>
              <MapPin className={`h-12 w-12 ${
                isDarkMode 
                  ? 'text-gray-700 group-hover:text-red-500/20' 
                  : 'text-gray-400 group-hover:text-blue-500/40'
              } group-hover:scale-110 transition-all duration-300`} />
            </div>
            <div className={`mt-3 text-xs ${
              isDarkMode 
                ? 'text-gray-500 group-hover:text-gray-400' 
                : 'text-gray-600 group-hover:text-gray-800'
              } transition-colors`}>
              View crime hotspots and analyze geographical patterns
            </div>
          </section>
          
          {/* Community Section */}
          <section 
            id="community" 
            className={`${isDarkMode ? 'bg-[#393E46]' : 'bg-[#D9EAFD]'} ${
              isDarkMode ? 'border-gray-700/30' : 'border-gray-300'
            } border p-5 rounded-xl shadow-lg cursor-pointer transition-all relative overflow-hidden group ${
              isDarkMode 
                ? 'hover:shadow-blue-900/20 hover:border-blue-900/20' 
                : 'hover:shadow-blue-400/30 hover:border-blue-400/50'
            }`}
            onClick={() => handleCardTransition('/community-reports')}
            style={{ viewTransitionName: 'community-card' }}
            onMouseMove={(e) => handleMouseMove(e, 'community')}
            onMouseLeave={handleMouseLeave}
          >
            {activeCard === 'community' && (
              <div 
                className="absolute pointer-events-none"
                style={{
                  left: `${mousePos.x}px`,
                  top: `${mousePos.y}px`,
                  width: '250px',
                  height: '250px',
                  background: isDarkMode 
                    ? 'radial-gradient(circle, rgba(59, 130, 246, 0.35) 0%, rgba(0,0,0,0) 85%)' 
                    : 'radial-gradient(circle, rgba(59, 130, 246, 0.25) 0%, rgba(0,0,0,0) 85%)',
                  transform: 'translate(-50%, -50%)',
                  borderRadius: '50%',
                  filter: 'blur(25px)',
                  mixBlendMode: isDarkMode ? 'overlay' : 'multiply'
                }}
              />
            )}
            <div className="flex items-center mb-3">
              <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-blue-500/10' : 'bg-blue-500/10'}`}>
                <Community className={`h-5 w-5 ${isDarkMode ? 'text-blue-400' : 'text-blue-500'}`} />
              </div>
              <h2 className={`text-lg font-medium ${isDarkMode ? 'text-gray-100' : 'text-gray-800'} ml-3`}>Community</h2>
            </div>
            <div className={`${
              isDarkMode ? 'bg-[#222831]' : 'bg-[#BCCCDC]/50'
            } border ${
              isDarkMode ? 'border-gray-700/30' : 'border-blue-200'
            } rounded-xl h-44 flex items-center justify-center ${
              isDarkMode 
                ? 'group-hover:border-blue-900/20' 
                : 'group-hover:border-blue-400/50'
            } transition-all`}>
              <Users className={`h-12 w-12 ${
                isDarkMode 
                  ? 'text-gray-700 group-hover:text-blue-500/20' 
                  : 'text-gray-400 group-hover:text-blue-500/40'
              } group-hover:scale-110 transition-all duration-300`} />
            </div>
            <div className={`mt-3 text-xs ${
              isDarkMode 
                ? 'text-gray-500 group-hover:text-gray-400' 
                : 'text-gray-600 group-hover:text-gray-800'
              } transition-colors`}>
              Review and respond to community-reported incidents
            </div>
          </section>
          
          {/* Data Section - Only show for official users */}
          {role === 'official' && (
            <section 
              id="data" 
              className={`${isDarkMode ? 'bg-[#393E46]' : 'bg-[#D9EAFD]'} ${
                isDarkMode ? 'border-gray-700/30' : 'border-gray-300'
              } border p-5 rounded-xl shadow-lg cursor-pointer transition-all relative overflow-hidden group ${
                isDarkMode 
                  ? 'hover:shadow-green-900/20 hover:border-green-900/20' 
                  : 'hover:shadow-blue-400/30 hover:border-blue-400/50'
              }`}
              onClick={() => handleCardTransition('/data-management')}
              style={{ viewTransitionName: 'data-card' }}
              onMouseMove={(e) => handleMouseMove(e, 'data')}
              onMouseLeave={handleMouseLeave}
            >
              {activeCard === 'data' && (
                <div 
                  className="absolute pointer-events-none"
                  style={{
                    left: `${mousePos.x}px`,
                    top: `${mousePos.y}px`,
                    width: '250px',
                    height: '250px',
                    background: isDarkMode 
                      ? 'radial-gradient(circle, rgba(34, 197, 94, 0.35) 0%, rgba(0,0,0,0) 85%)' 
                      : 'radial-gradient(circle, rgba(59, 130, 246, 0.25) 0%, rgba(0,0,0,0) 85%)',
                    transform: 'translate(-50%, -50%)',
                    borderRadius: '50%',
                    filter: 'blur(25px)',
                    mixBlendMode: isDarkMode ? 'overlay' : 'multiply'
                  }}
                />
              )}
              <div className="flex items-center mb-3">
                <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-green-500/10' : 'bg-blue-500/10'}`}>
                  <Database className={`h-5 w-5 ${isDarkMode ? 'text-green-400' : 'text-blue-500'}`} />
                </div>
                <h2 className={`text-lg font-medium ${isDarkMode ? 'text-gray-100' : 'text-gray-800'} ml-3`}>Data</h2>
              </div>
              <div className={`${
                isDarkMode ? 'bg-[#222831]' : 'bg-[#BCCCDC]/50'
              } border ${
                isDarkMode ? 'border-gray-700/30' : 'border-blue-200'
              } rounded-xl h-44 flex items-center justify-center ${
                isDarkMode 
                  ? 'group-hover:border-green-900/20' 
                  : 'group-hover:border-blue-400/50'
              } transition-all`}>
                <Database className={`h-12 w-12 ${
                  isDarkMode 
                    ? 'text-gray-700 group-hover:text-green-500/20' 
                    : 'text-gray-400 group-hover:text-blue-500/40'
                } group-hover:scale-110 transition-all duration-300`} />
              </div>
              <div className={`mt-3 text-xs ${
                isDarkMode 
                  ? 'text-gray-500 group-hover:text-gray-400' 
                  : 'text-gray-600 group-hover:text-gray-800'
                } transition-colors`}>
                Manage and edit crime records and database entries
              </div>
            </section>
          )}
          
          {/* Analytics Section */}
          <section 
            id="analytics" 
            className={`${isDarkMode ? 'bg-[#393E46]' : 'bg-[#D9EAFD]'} ${
              isDarkMode ? 'border-gray-700/30' : 'border-gray-300'
            } border p-5 rounded-xl shadow-lg cursor-pointer transition-all relative overflow-hidden group ${
              isDarkMode 
                ? 'hover:shadow-purple-900/20 hover:border-purple-900/20' 
                : 'hover:shadow-blue-400/30 hover:border-blue-400/50'
            }`}
            onClick={() => handleCardTransition('/analytics')}
            style={{ viewTransitionName: 'analytics-card' }}
            onMouseMove={(e) => handleMouseMove(e, 'analytics')}
            onMouseLeave={handleMouseLeave}
          >
            {activeCard === 'analytics' && (
              <div 
                className="absolute pointer-events-none"
                style={{
                  left: `${mousePos.x}px`,
                  top: `${mousePos.y}px`,
                  width: '250px',
                  height: '250px',
                  background: isDarkMode 
                    ? 'radial-gradient(circle, rgba(168, 85, 247, 0.35) 0%, rgba(0,0,0,0) 85%)' 
                    : 'radial-gradient(circle, rgba(59, 130, 246, 0.25) 0%, rgba(0,0,0,0) 85%)',
                  transform: 'translate(-50%, -50%)',
                  borderRadius: '50%',
                  filter: 'blur(25px)',
                  mixBlendMode: isDarkMode ? 'overlay' : 'multiply'
                }}
              />
            )}
            <div className="flex items-center mb-3">
              <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-purple-500/10' : 'bg-blue-500/10'}`}>
                <LineChart className={`h-5 w-5 ${isDarkMode ? 'text-purple-400' : 'text-blue-500'}`} />
              </div>
              <h2 className={`text-lg font-medium ${isDarkMode ? 'text-gray-100' : 'text-gray-800'} ml-3`}>Analytics</h2>
            </div>
            <div className={`${
              isDarkMode ? 'bg-[#222831]' : 'bg-[#BCCCDC]/50'
            } border ${
              isDarkMode ? 'border-gray-700/30' : 'border-blue-200'
            } rounded-xl h-44 flex items-center justify-center ${
              isDarkMode 
                ? 'group-hover:border-purple-900/20' 
                : 'group-hover:border-blue-400/50'
            } transition-all`}>
              <BarChart2 className={`h-12 w-12 ${
                isDarkMode 
                  ? 'text-gray-700 group-hover:text-purple-500/20' 
                  : 'text-gray-400 group-hover:text-blue-500/40'
              } group-hover:scale-110 transition-all duration-300`} />
            </div>
            <div className={`mt-3 text-xs ${
              isDarkMode 
                ? 'text-gray-500 group-hover:text-gray-400' 
                : 'text-gray-600 group-hover:text-gray-800'
              } transition-colors`}>
              Visualize crime trends and statistics with interactive charts
            </div>
          </section>
          
          {/* Crime Prediction Section */}
          <section 
            id="prediction" 
            className={`${isDarkMode ? 'bg-[#393E46]' : 'bg-[#D9EAFD]'} ${
              isDarkMode ? 'border-gray-700/30' : 'border-gray-300'
            } border p-5 rounded-xl shadow-lg cursor-pointer transition-all relative overflow-hidden group ${
              isDarkMode 
                ? 'hover:shadow-amber-900/20 hover:border-amber-900/20' 
                : 'hover:shadow-blue-400/30 hover:border-blue-400/50'
            }`}
            onClick={() => handleCardTransition('/crime-prediction')}
            style={{ viewTransitionName: 'prediction-card' }}
            onMouseMove={(e) => handleMouseMove(e, 'prediction')}
            onMouseLeave={handleMouseLeave}
          >
            {activeCard === 'prediction' && (
              <div 
                className="absolute pointer-events-none"
                style={{
                  left: `${mousePos.x}px`,
                  top: `${mousePos.y}px`,
                  width: '250px',
                  height: '250px',
                  background: isDarkMode 
                    ? 'radial-gradient(circle, rgba(245, 158, 11, 0.35) 0%, rgba(0,0,0,0) 85%)' 
                    : 'radial-gradient(circle, rgba(59, 130, 246, 0.25) 0%, rgba(0,0,0,0) 85%)',
                  transform: 'translate(-50%, -50%)',
                  borderRadius: '50%',
                  filter: 'blur(25px)',
                  mixBlendMode: isDarkMode ? 'overlay' : 'multiply'
                }}
              />
            )}
            <div className="flex items-center mb-3">
              <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-amber-500/10' : 'bg-blue-500/10'}`}>
                <Brain className={`h-5 w-5 ${isDarkMode ? 'text-amber-400' : 'text-blue-500'}`} />
              </div>
              <h2 className={`text-lg font-medium ${isDarkMode ? 'text-gray-100' : 'text-gray-800'} ml-3`}>Prediction</h2>
            </div>
            <div className={`${
              isDarkMode ? 'bg-[#222831]' : 'bg-[#BCCCDC]/50'
            } border ${
              isDarkMode ? 'border-gray-700/30' : 'border-blue-200'
            } rounded-xl h-44 flex items-center justify-center ${
              isDarkMode 
                ? 'group-hover:border-amber-900/20' 
                : 'group-hover:border-blue-400/50'
            } transition-all`}>
              <Brain className={`h-12 w-12 ${
                isDarkMode 
                  ? 'text-gray-700 group-hover:text-amber-500/20' 
                  : 'text-gray-400 group-hover:text-blue-500/40'
              } group-hover:scale-110 transition-all duration-300`} />
            </div>
            <div className={`mt-3 text-xs ${
              isDarkMode 
                ? 'text-gray-500 group-hover:text-gray-400' 
                : 'text-gray-600 group-hover:text-gray-800'
              } transition-colors`}>
              AI-powered crime prediction and trend forecasting
            </div>
          </section>
          
          {/* Safe Path Section */}
          <section 
            id="safepath" 
            className={`${isDarkMode ? 'bg-[#393E46]' : 'bg-[#D9EAFD]'} ${
              isDarkMode ? 'border-gray-700/30' : 'border-gray-300'
            } border p-5 rounded-xl shadow-lg cursor-pointer transition-all relative overflow-hidden group ${
              isDarkMode 
                ? 'hover:shadow-teal-900/20 hover:border-teal-900/20' 
                : 'hover:shadow-blue-400/30 hover:border-blue-400/50'
            }`}
            onClick={() => handleCardTransition('/safest-path')}
            style={{ viewTransitionName: 'safepath-card' }}
            onMouseMove={(e) => handleMouseMove(e, 'safepath')}
            onMouseLeave={handleMouseLeave}
          >
            {activeCard === 'safepath' && (
              <div 
                className="absolute pointer-events-none"
                style={{
                  left: `${mousePos.x}px`,
                  top: `${mousePos.y}px`,
                  width: '250px',
                  height: '250px',
                  background: isDarkMode 
                    ? 'radial-gradient(circle, rgba(20, 184, 166, 0.35) 0%, rgba(0,0,0,0) 85%)' 
                    : 'radial-gradient(circle, rgba(59, 130, 246, 0.25) 0%, rgba(0,0,0,0) 85%)',
                  transform: 'translate(-50%, -50%)',
                  borderRadius: '50%',
                  filter: 'blur(25px)',
                  mixBlendMode: isDarkMode ? 'overlay' : 'multiply'
                }}
              />
            )}
            <div className="flex items-center mb-3">
              <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-teal-500/10' : 'bg-blue-500/10'}`}>
                <Navigation className={`h-5 w-5 ${isDarkMode ? 'text-teal-400' : 'text-blue-500'}`} />
              </div>
              <h2 className={`text-lg font-medium ${isDarkMode ? 'text-gray-100' : 'text-gray-800'} ml-3`}>Safe Path</h2>
            </div>
            <div className={`${
              isDarkMode ? 'bg-[#222831]' : 'bg-[#BCCCDC]/50'
            } border ${
              isDarkMode ? 'border-gray-700/30' : 'border-blue-200'
            } rounded-xl h-44 flex items-center justify-center ${
              isDarkMode 
                ? 'group-hover:border-teal-900/20' 
                : 'group-hover:border-blue-400/50'
            } transition-all`}>
              <Navigation className={`h-12 w-12 ${
                isDarkMode 
                  ? 'text-gray-700 group-hover:text-teal-500/20' 
                  : 'text-gray-400 group-hover:text-blue-500/40'
              } group-hover:scale-110 transition-all duration-300`} />
            </div>
            <div className={`mt-3 text-xs ${
              isDarkMode 
                ? 'text-gray-500 group-hover:text-gray-400' 
                : 'text-gray-600 group-hover:text-gray-800'
              } transition-colors`}>
              Navigate through the safest routes in your area
            </div>
          </section>
        </div>
        
        {/* Filter and Quick Stats Section */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-4 gap-3 sm:gap-4 w-full">
          {/* Filter Options - Enhanced design */}
          <div className={`${isDarkMode ? 'bg-[#393E46]' : 'bg-[#D9EAFD]'} border ${
            isDarkMode ? 'border-gray-700/30' : 'border-gray-300'
          } p-4 rounded-xl shadow-lg lg:col-span-3`}>
            <h2 className={`text-lg font-medium mb-4 ${
              isDarkMode ? 'text-gray-100' : 'text-gray-800'
            } flex items-center`}>
              <Settings className={`h-4 w-4 mr-2 ${isDarkMode ? 'text-red-500' : 'text-blue-500'}`} />
              Quick Filters
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <CalendarIcon className={`h-4 w-4 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`} />
                </div>
                <input 
                  type="text" 
                  placeholder="Date Range" 
                  className={`w-full ${
                    isDarkMode ? 'bg-[#222831]/60' : 'bg-[#BCCCDC]/50'
                  } border ${
                    isDarkMode ? 'border-gray-700/30' : 'border-gray-300'
                  } rounded-lg pl-10 pr-3 py-2.5 ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  } focus:outline-none ${
                    isDarkMode ? 'focus:border-red-500/30' : 'focus:border-blue-500/50'
                  } text-sm`} 
                />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FileIcon className={`h-4 w-4 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`} />
                </div>
                <input 
                  type="text" 
                  placeholder="Crime Type" 
                  className={`w-full ${
                    isDarkMode ? 'bg-[#222831]/60' : 'bg-[#BCCCDC]/50'
                  } border ${
                    isDarkMode ? 'border-gray-700/30' : 'border-gray-300'
                  } rounded-lg pl-10 pr-3 py-2.5 ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  } focus:outline-none ${
                    isDarkMode ? 'focus:border-red-500/30' : 'focus:border-blue-500/50'
                  } text-sm`} 
                />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className={`h-4 w-4 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`} />
                </div>
                <input 
                  type="text" 
                  placeholder="Location" 
                  className={`w-full ${
                    isDarkMode ? 'bg-[#222831]/60' : 'bg-[#BCCCDC]/50'
                  } border ${
                    isDarkMode ? 'border-gray-700/30' : 'border-gray-300'
                  } rounded-lg pl-10 pr-3 py-2.5 ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  } focus:outline-none ${
                    isDarkMode ? 'focus:border-red-500/30' : 'focus:border-blue-500/50'
                  } text-sm`} 
                />
              </div>
            </div>
          </div>
          
          {/* Quick Stats */}
          <div className={`${isDarkMode ? 'bg-[#393E46]' : 'bg-[#D9EAFD]'} border ${
            isDarkMode ? 'border-gray-700/30' : 'border-gray-300'
          } p-4 rounded-xl shadow-lg`}>
            <h2 className={`text-lg font-medium mb-4 ${
              isDarkMode ? 'text-gray-100' : 'text-gray-800'
            } flex items-center`}>
              <AlertCircle className={`h-4 w-4 mr-2 ${isDarkMode ? 'text-red-500' : 'text-blue-500'}`} />
              Quick Stats
            </h2>
            <div className="space-y-2">
              <div className={`flex justify-between items-center ${
                isDarkMode ? 'bg-[#222831]/60' : 'bg-[#BCCCDC]/50'
              } p-3 rounded-lg`}>
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Today's Reports</span>
                <span className={`text-sm font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>12</span>
              </div>
              <div className={`flex justify-between items-center ${
                isDarkMode ? 'bg-[#222831]/60' : 'bg-[#BCCCDC]/50'
              } p-3 rounded-lg`}>
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Active Alerts</span>
                <span className={`text-sm font-semibold ${isDarkMode ? 'text-red-400' : 'text-red-500'}`}>3</span>
              </div>
              <div className={`flex justify-between items-center ${
                isDarkMode ? 'bg-[#222831]/60' : 'bg-[#BCCCDC]/50'
              } p-3 rounded-lg`}>
                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Weekly Trend</span>
                <span className={`text-sm font-semibold ${isDarkMode ? 'text-green-400' : 'text-green-500'}`}>↓ 5%</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

// Add these icon components at the bottom
const CalendarIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const FileIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

export default CardsGrid;