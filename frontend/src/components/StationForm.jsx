import React, { useState, useEffect, useContext } from 'react';
import { X, MapPin, Map } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';
import LocationSelector from './LocationSelector';

const StationForm = ({ isOpen, onClose, onSubmit, stationData = null, title }) => {
  const { isDarkMode } = useContext(ThemeContext);
  const [formData, setFormData] = useState({
    station_name: '',
    address: '',
    latitude: '',
    longitude: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showLocationSelector, setShowLocationSelector] = useState(false);

  // Reset form when modal opens/closes or when stationData changes
  useEffect(() => {
    if (isOpen) {
      if (stationData) {
        setFormData({
          station_name: stationData.station_name || '',
          address: stationData.address || '',
          latitude: stationData.latitude !== null ? stationData.latitude : '',
          longitude: stationData.longitude !== null ? stationData.longitude : ''
        });
      } else {
        setFormData({
          station_name: '',
          address: '',
          latitude: '',
          longitude: ''
        });
      }
      setError('');
    }
  }, [isOpen, stationData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  // Handler for location selection from map
  const handleLocationSelect = (location) => {
    setFormData(prev => ({
      ...prev,
      latitude: location.latitude,
      longitude: location.longitude
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Simple validation
    if (!formData.station_name || !formData.address) {
      setError('Station name and address are required');
      return;
    }

    // Validate lat/long as numbers
    if (isNaN(parseFloat(formData.latitude)) || isNaN(parseFloat(formData.longitude))) {
      setError('Latitude and longitude must be valid numbers');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      await onSubmit({
        ...formData,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude)
      });
      onClose();
    } catch (error) {
      setError(error.response?.data?.error || 'An error occurred while processing your request');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className={`relative w-full max-w-md p-6 ${isDarkMode ? 'bg-gray-900' : 'bg-white'} rounded-lg shadow-lg`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            {title || 'Police Station'}
          </h2>
          <button 
            onClick={onClose}
            className={`p-1 rounded-full ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-200'} transition-colors`}
          >
            <X className={`h-5 w-5 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`} />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 text-red-400 rounded-md text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block mb-1 text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Station Name
            </label>
            <input
              type="text"
              name="station_name"
              value={formData.station_name}
              onChange={handleChange}
              className={`w-full p-2 rounded-md border ${
                isDarkMode
                  ? 'bg-gray-800 border-gray-700 text-gray-200'
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:outline-none focus:ring-2 ${
                isDarkMode ? 'focus:ring-red-500/40' : 'focus:ring-blue-500/40'
              }`}
              placeholder="Enter station name"
              required
            />
          </div>

          <div>
            <label className={`block mb-1 text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Address
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows="2"
              className={`w-full p-2 rounded-md border ${
                isDarkMode
                  ? 'bg-gray-800 border-gray-700 text-gray-200'
                  : 'bg-white border-gray-300 text-gray-900'
              } focus:outline-none focus:ring-2 ${
                isDarkMode ? 'focus:ring-red-500/40' : 'focus:ring-blue-500/40'
              }`}
              placeholder="Enter full address"
              required
            />
          </div>

          <div className="space-y-3">
            <div className="flex space-x-4">
              <div className="w-1/2">
                <label className={`block mb-1 text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Latitude
                </label>
                <input
                  type="text"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleChange}
                  className={`w-full p-2 rounded-md border ${
                    isDarkMode
                      ? 'bg-gray-800 border-gray-700 text-gray-200'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 ${
                    isDarkMode ? 'focus:ring-red-500/40' : 'focus:ring-blue-500/40'
                  }`}
                  placeholder="e.g. 34.0522"
                  readOnly
                  required
                />
              </div>

              <div className="w-1/2">
                <label className={`block mb-1 text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Longitude
                </label>
                <input
                  type="text"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleChange}
                  className={`w-full p-2 rounded-md border ${
                    isDarkMode
                      ? 'bg-gray-800 border-gray-700 text-gray-200'
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 ${
                    isDarkMode ? 'focus:ring-red-500/40' : 'focus:ring-blue-500/40'
                  }`}
                  placeholder="e.g. -118.2437"
                  readOnly
                  required
                />
              </div>
            </div>
            
            {/* Map Location Button */}
            <button
              type="button"
              onClick={() => setShowLocationSelector(true)}
              className={`w-full ${
                isDarkMode 
                  ? 'bg-gray-800 hover:bg-gray-700 border-gray-700' 
                  : 'bg-blue-50 hover:bg-blue-100 border-blue-100'
              } border text-${isDarkMode ? 'gray-300' : 'gray-700'} rounded-md py-2 px-4 flex items-center justify-center transition-colors`}
            >
              <Map className={`h-4 w-4 mr-2 ${isDarkMode ? 'text-red-400' : 'text-blue-500'}`} />
              {formData.latitude && formData.longitude 
                ? 'Change Location on Map' 
                : 'Select Location on Map'
              }
            </button>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 text-sm rounded-md border ${
                isDarkMode
                  ? 'border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
              } transition-colors`}
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-4 py-2 text-sm rounded-md flex items-center ${
                isDarkMode
                  ? 'bg-red-800 hover:bg-red-700 text-white'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              } transition-colors`}
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                <>
                  <MapPin className="h-4 w-4 mr-1" /> 
                  {stationData ? 'Update Station' : 'Add Station'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      
      {/* Location Selector Modal */}
      <LocationSelector 
        isOpen={showLocationSelector}
        onClose={() => setShowLocationSelector(false)}
        onSelect={handleLocationSelect}
      />
    </div>
  );
};

export default StationForm;
