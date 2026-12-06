import React, { useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';
import { useContext } from 'react';

// For geocoding (converting addresses to coordinates)
const NOMINATIM_API = "https://nominatim.openstreetmap.org/search";

const LocationPicker = ({ onLocationSelect, location }) => {
  const { isDarkMode } = useContext(ThemeContext);
  const [address, setAddress] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);

  const searchAddress = async () => {
    if (!address.trim()) return;
    
    try {
      setIsSearching(true);
      setError(null);
      
      const params = new URLSearchParams({
        q: address + ' Islamabad Pakistan',
        format: 'json',
        limit: 5,
        addressdetails: 1,
      });
      
      const response = await fetch(`${NOMINATIM_API}?${params}`);
      const data = await response.json();
      
      if (data && data.length > 0) {
        setSuggestions(data.map(item => ({
          display_name: item.display_name,
          latitude: parseFloat(item.lat),
          longitude: parseFloat(item.lon)
        })));
      } else {
        setSuggestions([]);
        setError('No locations found. Please try a different search term.');
      }
    } catch (err) {
      console.error('Error searching for address:', err);
      setError('Failed to search for location');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSuggestion = (suggestion) => {
    onLocationSelect({
      display_name: suggestion.display_name,
      latitude: suggestion.latitude,
      longitude: suggestion.longitude
    });
    setSuggestions([]);
    setAddress(suggestion.display_name);
  };

  const clearLocation = () => {
    onLocationSelect(null);
    setAddress('');
    setSuggestions([]);
  };

  return (
    <div>
      {location ? (
        <div className={`p-4 ${isDarkMode ? 'bg-gray-900/50' : 'bg-blue-100'} border ${isDarkMode ? 'border-gray-800' : 'border-blue-200'} rounded-lg`}>
          <div className="flex justify-between">
            <div className="flex items-start">
              <MapPin className={`h-4 w-4 mr-2 mt-1 flex-shrink-0 ${isDarkMode ? 'text-red-500' : 'text-blue-600'}`} />
              <div>
                <div className="font-medium text-sm">{location.display_name}</div>
                <div className="text-xs mt-1 text-gray-500">
                  {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                </div>
              </div>
            </div>
            <button 
              onClick={clearLocation}
              className={`${isDarkMode ? 'text-gray-500 hover:text-red-400' : 'text-gray-500 hover:text-blue-600'} transition-colors`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex">
            <div className="relative flex-1">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter an address or landmark"
                className={`w-full ${
                  isDarkMode ? 'bg-black/30' : 'bg-white'
                } border ${
                  isDarkMode ? 'border-gray-800' : 'border-gray-300'
                } rounded-l-lg px-3 py-2 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-800'
                } focus:outline-none focus:${isDarkMode ? 'border-red-900/50' : 'border-blue-500'}`}
              />
            </div>
            <button
              onClick={searchAddress}
              disabled={isSearching || !address.trim()}
              className={`px-3 py-2 flex items-center justify-center rounded-r-lg transition-colors ${
                isSearching || !address.trim()
                  ? isDarkMode ? 'bg-gray-800 text-gray-600' : 'bg-gray-200 text-gray-400'
                  : isDarkMode ? 'bg-red-900/80 text-white hover:bg-red-900' : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              {isSearching ? (
                <div className="animate-spin h-4 w-4 border-t-2 border-b-2 border-white rounded-full"></div>
              ) : (
                <Search className="h-4 w-4" />
              )}
            </button>
          </div>
          
          {error && (
            <div className="mt-2 text-sm text-red-400">
              {error}
            </div>
          )}
          
          {suggestions.length > 0 && (
            <div className={`mt-2 ${isDarkMode ? 'bg-black' : 'bg-white'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} rounded-lg overflow-hidden shadow-lg max-h-48 overflow-y-auto`}>
              {suggestions.map((suggestion, index) => (
                <div 
                  key={index}
                  className={`px-3 py-2 cursor-pointer ${
                    isDarkMode ? 'hover:bg-gray-900' : 'hover:bg-gray-100'
                  } ${index > 0 ? isDarkMode ? 'border-t border-gray-800' : 'border-t border-gray-200' : ''}`}
                  onClick={() => handleSelectSuggestion(suggestion)}
                >
                  <div className="flex items-start">
                    <MapPin className="h-4 w-4 mr-2 mt-1 flex-shrink-0" />
                    <div className="text-sm">{suggestion.display_name}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LocationPicker;