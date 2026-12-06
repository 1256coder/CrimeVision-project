/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { X, CalendarIcon, MapPin, FileText, AlertCircle, Users, User, Plus, Trash2, Map } from 'lucide-react';
import axios from 'axios';
import LocationSelector from './LocationSelector';
import AreaSelector from './AreaSelector';
import { API_BASE_URL_Deployed } from '../utils/apiConfig';


const API_BASE_URL = `${API_BASE_URL_Deployed}/api`;

const CrimeForm = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    crimeType: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    latitude: '',
    longitude: '',
    areaName: '',
    area_id: '', // Added area_id to form data
    criminals: [], // Will store criminal IDs
    victims: [] // Will store victim IDs
  });
  
  // Data for selection fields
  const [areas, setAreas] = useState([]);
  const [criminals, setCriminals] = useState([]);
  const [victims, setVictims] = useState([]);
  
  // Selected items
  const [selectedCriminals, setSelectedCriminals] = useState([]);
  const [selectedVictims, setSelectedVictims] = useState([]);
  
  // UI states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  
  // Location and area selector states
  const [showLocationSelector, setShowLocationSelector] = useState(false);
  const [showAreaSelector, setShowAreaSelector] = useState(false);
  
  // Load data for dropdowns
  useEffect(() => {
    if (isOpen) {
      fetchAreas();
      fetchCriminals();
      fetchVictims();
    }
  }, [isOpen]);

  const fetchAreas = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/areas`);
      setAreas(response.data);
    } catch (error) {
      console.error('Error fetching areas:', error);
      setError('Failed to load areas. Please try again.');
    }
  };

  const fetchCriminals = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/criminals`);
      setCriminals(response.data);
    } catch (error) {
      console.error('Error fetching criminals:', error);
      setError('Failed to load criminals. Please try again.');
    }
  };

  const fetchVictims = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/victims`);
      setVictims(response.data);
    } catch (error) {
      console.error('Error fetching victims:', error);
      setError('Failed to load victims. Please try again.');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear errors when field is edited
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleAreaChange = (e) => {
    const selectedAreaName = e.target.value;
    const selectedArea = areas.find(area => area.name === selectedAreaName);
    
    setFormData(prev => ({
      ...prev,
      areaName: selectedAreaName,
      area_id: selectedArea ? selectedArea.area_id : ''
    }));
  };
  
  // Handler for area selection from map
  const handleAreaSelect = (area) => {
    setFormData(prev => ({
      ...prev,
      areaName: area.name,
      area_id: area.area_id
    }));
  };

  const handleAddCriminal = (criminalId) => {
    // Only add if not already in the list
    if (!formData.criminals.includes(criminalId)) {
      const criminal = criminals.find(c => c.criminal_id === criminalId);
      if (criminal) {
        setSelectedCriminals(prev => [...prev, criminal]);
        setFormData(prev => ({
          ...prev,
          criminals: [...prev.criminals, criminalId]
        }));
      }
    }
  };

  const handleRemoveCriminal = (criminalId) => {
    setSelectedCriminals(prev => prev.filter(c => c.criminal_id !== criminalId));
    setFormData(prev => ({
      ...prev,
      criminals: prev.criminals.filter(id => id !== criminalId)
    }));
  };

  const handleAddVictim = (victimId) => {
    // Only add if not already in the list
    if (!formData.victims.includes(victimId)) {
      const victim = victims.find(v => v.victim_id === victimId);
      if (victim) {
        setSelectedVictims(prev => [...prev, victim]);
        setFormData(prev => ({
          ...prev,
          victims: [...prev.victims, victimId]
        }));
      }
    }
  };

  const handleRemoveVictim = (victimId) => {
    setSelectedVictims(prev => prev.filter(v => v.victim_id !== victimId));
    setFormData(prev => ({
      ...prev,
      victims: prev.victims.filter(id => id !== victimId)
    }));
  };

  // Handler for location selection from map
  const handleLocationSelect = (location) => {
    setFormData(prev => ({
      ...prev,
      latitude: location.latitude,
      longitude: location.longitude
    }));
    
    // Clear any previous validation errors
    if (validationErrors.latitude || validationErrors.longitude) {
      setValidationErrors(prev => ({
        ...prev,
        latitude: '',
        longitude: ''
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.crimeType.trim()) errors.crimeType = 'Crime type is required';
    if (!formData.description.trim()) errors.description = 'Description is required';
    if (!formData.latitude.trim()) errors.latitude = 'Latitude is required';
    if (!formData.longitude.trim()) errors.longitude = 'Longitude is required';
    
    // Validate latitude and longitude format
    if (formData.latitude && (isNaN(parseFloat(formData.latitude)) || parseFloat(formData.latitude) < -90 || parseFloat(formData.latitude) > 90)) {
      errors.latitude = 'Latitude must be a number between -90 and 90';
    }
    
    if (formData.longitude && (isNaN(parseFloat(formData.longitude)) || parseFloat(formData.longitude) < -180 || parseFloat(formData.longitude) > 180)) {
      errors.longitude = 'Longitude must be a number between -180 and 180';
    }
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Form validation
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }
    
    setIsSubmitting(true);
    setError('');
    
    try {
      await onSubmit(formData);
      
      // Reset form on success
      setFormData({
        crimeType: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        latitude: '',
        longitude: '',
        areaName: '',
        area_id: '',
        criminals: [],
        victims: []
      });
      
      setSelectedCriminals([]);
      setSelectedVictims([]);
      
      onClose();
    } catch (err) {
      setError(err.message || 'Error adding crime record');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-black border border-gray-800 rounded-lg p-6 w-full max-w-2xl shadow-xl transform transition-all animate-fadeIn overflow-y-auto max-h-[90vh]">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-200">Add New Crime Record</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>
        
        {error && (
          <div className="bg-red-900/30 border border-red-800 text-red-300 px-4 py-3 rounded-lg mb-4 flex items-center">
            <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* Crime Type */}
            <div>
              <label htmlFor="crimeType" className="block text-sm font-medium text-gray-400 mb-1">
                Crime Type <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <FileText className="h-4 w-4 text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  id="crimeType"
                  name="crimeType"
                  value={formData.crimeType}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-2 bg-black/30 border ${validationErrors.crimeType ? 'border-red-500' : 'border-gray-800'} rounded-lg text-gray-300 focus:outline-none focus:border-red-900/50 transition-colors`}
                  placeholder="e.g. Theft, Assault"
                />
              </div>
              {validationErrors.crimeType && (
                <p className="mt-1 text-sm text-red-400">{validationErrors.crimeType}</p>
              )}
            </div>
            
            {/* Date */}
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-400 mb-1">
                Date
              </label>
              <div className="relative">
                <CalendarIcon className="h-4 w-4 text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2 bg-black/30 border border-gray-800 rounded-lg text-gray-300 focus:outline-none focus:border-red-900/50 transition-colors"
                />
              </div>
            </div>
          </div>
          
          {/* Description */}
          <div className="mb-4">
            <label htmlFor="description" className="block text-sm font-medium text-gray-400 mb-1">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className={`w-full px-4 py-2 bg-black/30 border ${validationErrors.description ? 'border-red-500' : 'border-gray-800'} rounded-lg text-gray-300 focus:outline-none focus:border-red-900/50 transition-colors`}
              placeholder="Provide details about the crime"
            />
            {validationErrors.description && (
              <p className="mt-1 text-sm text-red-400">{validationErrors.description}</p>
            )}
          </div>
          
          {/* Location Information */}
          <div className="bg-black/20 border border-gray-800 p-4 rounded-lg mb-6">
            <h3 className="text-sm font-medium text-gray-300 mb-3 flex items-center">
              <MapPin className="h-4 w-4 mr-2 text-red-500" />
              Location Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {/* Latitude */}
              <div>
                <label htmlFor="latitude" className="block text-sm font-medium text-gray-400 mb-1">
                  Latitude <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="latitude"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 bg-black/30 border ${validationErrors.latitude ? 'border-red-500' : 'border-gray-800'} rounded-lg text-gray-300 focus:outline-none focus:border-red-900/50 transition-colors`}
                  placeholder="e.g. 33.6844"
                  readOnly
                />
                {validationErrors.latitude && (
                  <p className="mt-1 text-sm text-red-400">{validationErrors.latitude}</p>
                )}
              </div>
              
              {/* Longitude */}
              <div>
                <label htmlFor="longitude" className="block text-sm font-medium text-gray-400 mb-1">
                  Longitude <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="longitude"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 bg-black/30 border ${validationErrors.longitude ? 'border-red-500' : 'border-gray-800'} rounded-lg text-gray-300 focus:outline-none focus:border-red-900/50 transition-colors`}
                  placeholder="e.g. 73.0479"
                  readOnly
                />
                {validationErrors.longitude && (
                  <p className="mt-1 text-sm text-red-400">{validationErrors.longitude}</p>
                )}
              </div>
            </div>
            
            {/* Map Location Button */}
            <button
              type="button"
              onClick={() => setShowLocationSelector(true)}
              className="w-full bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 rounded-lg py-2 px-4 flex items-center justify-center transition-colors mb-4"
            >
              <Map className="h-4 w-4 mr-2 text-red-500" />
              {formData.latitude && formData.longitude 
                ? 'Change Location on Map' 
                : 'Select Location on Map'
              }
            </button>
            
            {/* Area Selection */}
            <div className="mt-4">
              <label htmlFor="areaName" className="block text-sm font-medium text-gray-400 mb-1">
                Area
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  id="areaName"
                  name="areaName"
                  value={formData.areaName}
                  readOnly
                  className="flex-1 px-4 py-2 bg-black/30 border border-gray-800 rounded-lg text-gray-300 focus:outline-none"
                  placeholder="No area selected"
                />
                <button
                  type="button"
                  onClick={() => setShowAreaSelector(true)}
                  className="bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 rounded-lg px-4 flex items-center justify-center transition-colors"
                >
                  <Map className="h-4 w-4 mr-2 text-red-500" />
                  {formData.areaName ? 'Change' : 'Select'}
                </button>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {formData.area_id ? `Selected Area ID: ${formData.area_id}` : ''}
              </div>
            </div>
          </div>
          
          {/* Related Entities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Criminals Selection */}
            <div>
              <label htmlFor="criminals" className="block text-sm font-medium text-gray-400 mb-1 flex items-center">
                <Users className="h-4 w-4 mr-1 text-red-500" />
                Criminals
              </label>
              
              {/* Criminals Dropdown */}
              <select
                id="criminal-select"
                className="w-full px-4 py-2 bg-black/30 border border-gray-800 rounded-lg text-gray-300 focus:outline-none focus:border-red-900/50 transition-colors mb-2"
                onChange={(e) => e.target.value && handleAddCriminal(e.target.value)}
                value=""
              >
                <option value="">Add a criminal</option>
                {criminals.map((criminal) => (
                  <option key={criminal.criminal_id} value={criminal.criminal_id}>
                    {criminal.name} ({criminal.age})
                  </option>
                ))}
              </select>
              
              {/* Selected Criminals */}
              <div className="border border-gray-800 rounded-lg bg-black/20 p-2 min-h-[100px] max-h-[150px] overflow-y-auto">
                {selectedCriminals.length === 0 ? (
                  <div className="text-gray-500 text-sm p-2">No criminals added</div>
                ) : (
                  <ul className="space-y-1">
                    {selectedCriminals.map((criminal) => (
                      <li key={criminal.criminal_id} className="flex justify-between items-center px-2 py-1 bg-black/30 rounded hover:bg-black/50 transition-colors">
                        <span className="text-sm">{criminal.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCriminal(criminal.criminal_id)}
                          className="text-gray-500 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            
            {/* Victims Selection */}
            <div>
              <label htmlFor="victims" className="block text-sm font-medium text-gray-400 mb-1 flex items-center">
                <User className="h-4 w-4 mr-1 text-red-500" />
                Victims
              </label>
              
              {/* Victims Dropdown */}
              <select
                id="victim-select"
                className="w-full px-4 py-2 bg-black/30 border border-gray-800 rounded-lg text-gray-300 focus:outline-none focus:border-red-900/50 transition-colors mb-2"
                onChange={(e) => e.target.value && handleAddVictim(e.target.value)}
                value=""
              >
                <option value="">Add a victim</option>
                {victims.map((victim) => (
                  <option key={victim.victim_id} value={victim.victim_id}>
                    {victim.name} ({victim.age})
                  </option>
                ))}
              </select>
              
              {/* Selected Victims */}
              <div className="border border-gray-800 rounded-lg bg-black/20 p-2 min-h-[100px] max-h-[150px] overflow-y-auto">
                {selectedVictims.length === 0 ? (
                  <div className="text-gray-500 text-sm p-2">No victims added</div>
                ) : (
                  <ul className="space-y-1">
                    {selectedVictims.map((victim) => (
                      <li key={victim.victim_id} className="flex justify-between items-center px-2 py-1 bg-black/30 rounded hover:bg-black/50 transition-colors">
                        <span className="text-sm">{victim.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveVictim(victim.victim_id)}
                          className="text-gray-500 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 mt-6 border-t border-gray-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-800 text-gray-300 rounded-lg hover:bg-gray-900 transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-4 py-2 bg-red-900/80 text-white rounded-lg hover:bg-red-900 transition-colors flex items-center ${isSubmitting ? 'opacity-75 cursor-not-allowed' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Crime Record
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
      
      {/* Area Selector Modal */}
      <AreaSelector
        isOpen={showAreaSelector}
        onClose={() => setShowAreaSelector(false)}
        onSelect={handleAreaSelect}
      />
    </div>
  );
};

export default CrimeForm;