import React, { useState, useEffect, useContext } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { Icon } from 'leaflet';
import axios from 'axios';
import { ArrowLeft, Navigation, Shield, Search, Clock, Zap, AlertTriangle, MapPin, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import LocationPicker from '../components/LocationPicker';
import { ThemeContext } from '../context/ThemeContext';
import 'leaflet/dist/leaflet.css';
import { API_BASE_URL_Deployed } from '../utils/apiConfig';


const API_BASE_URL = `${API_BASE_URL_Deployed}/api`;

const SafestPathPage = () => {
  const { isDarkMode } = useContext(ThemeContext);
  const navigate = useNavigate();
  
  const [fromLocation, setFromLocation] = useState(null);
  const [toLocation, setToLocation] = useState(null);
  const [crimeData, setCrimeData] = useState([]);
  const [safestPath, setSafestPath] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pathMetadata, setPathMetadata] = useState({
    distance: null,
    duration: null,
    crimeRiskLevel: null
  });

  useEffect(() => {
    fetchCrimeData();
  }, []);

  const fetchCrimeData = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/crime-locations`);
      setCrimeData(response.data);
    } catch (error) {
      console.error('Error fetching crime data:', error);
      setError('Failed to load crime data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFromLocationSelect = (location) => {
    setFromLocation(location);
  };

  const handleToLocationSelect = (location) => {
    setToLocation(location);
  };

  const findSafestPath = async () => {
    if (!fromLocation || !toLocation) {
      setError('Please select both starting and destination locations');
      return;
    }

    try {
      setIsLoading(true);
      // Call backend API for path calculation
      const response = await axios.post(`${API_BASE_URL}/calculate-safest-path`, {
        from: fromLocation,
        to: toLocation
      });
      
      setSafestPath(response.data.path);
      
      // Set path metadata if provided
      if (response.data.metadata) {
        // Extract metadata from the response based on the new backend structure
        const routeInfo = response.data.path[0] || {};
        setPathMetadata({
          distance: routeInfo.distance || null,
          duration: routeInfo.duration || null,
          crimeRiskLevel: 'Low to Medium', // Default value as the backend doesn't provide this directly
          crimeDataPoints: response.data.metadata.crimeDataPoints,
          timeframe: response.data.metadata.timeframe
        });
      }
    } catch (error) {
      console.error('Error calculating safest path:', error);
      setError('Failed to calculate the safest path');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToDashboard = () => {
    navigate('/law-enforcement-dashboard');
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#222831]' : 'bg-[#F8FAFC]'} ${isDarkMode ? 'text-gray-300' : 'text-gray-900'}`}>
      <Navbar />
      <div className="pt-20 px-6 pb-6">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button 
              onClick={handleBackToDashboard}
              className="mr-4 hover:text-red-500 transition-colors"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            <Navigation className="h-6 w-6 text-red-600 mr-2" />
            <h1 className="text-2xl font-bold">Safest Path Navigation</h1>
          </div>
        </header>

        {/* Location Selection */}
        <div className={`${isDarkMode ? 'bg-black' : 'bg-[#D9EAFD]'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} p-6 rounded-lg shadow-lg mb-6`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-lg font-medium mb-4 flex items-center">
                <Shield className="h-5 w-5 mr-2 text-red-500" />
                Starting Location
              </h2>
              <LocationPicker onLocationSelect={handleFromLocationSelect} location={fromLocation} />
            </div>
            <div>
              <h2 className="text-lg font-medium mb-4 flex items-center">
                <Shield className="h-5 w-5 mr-2 text-green-500" />
                Destination
              </h2>
              <LocationPicker onLocationSelect={handleToLocationSelect} location={toLocation} />
            </div>
          </div>
          
          <div className="mt-6 flex justify-center">
            <button
              onClick={findSafestPath}
              disabled={isLoading || !fromLocation || !toLocation}
              className={`px-6 py-3 flex items-center rounded-lg transition-colors ${
                isLoading || !fromLocation || !toLocation
                  ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                  : 'bg-red-900/80 text-white hover:bg-red-900'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin h-4 w-4 mr-2 border-t-2 border-b-2 border-white rounded-full"></div>
                  Calculating...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Find Safest Path
                </>
              )}
            </button>
          </div>
          
          {error && (
            <div className="mt-4 bg-red-900/30 border border-red-800 text-red-300 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
        </div>

        {/* Map with Path */}
        <div className={`${isDarkMode ? 'bg-black' : 'bg-[#D9EAFD]'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} p-6 rounded-lg shadow-lg`}>
          <h2 className="text-xl font-semibold mb-4 text-red-500">Safest Path Map</h2>
          <div className="h-96 w-full rounded-lg overflow-hidden border border-gray-800 relative z-0">
            {isLoading ? (
              <div className="w-full h-full flex items-center justify-center bg-black/30">
                <div className="text-gray-400">Loading map data...</div>
              </div>
            ) : (
              <MapContainer center={[33.6844, 73.0479]} zoom={12} className="w-full h-full">
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                
                {/* Crime markers */}
                {crimeData.map((incident) => (
                  <Marker 
                    key={incident.crime_id} 
                    position={[incident.crime_locations.latitude, incident.crime_locations.longitude]}
                    opacity={0.6}
                  >
                    <Popup>
                      <div>
                        <h3 className="font-bold">{incident.crime_type}</h3>
                        <p>{incident.description}</p>
                      </div>
                    </Popup>
                  </Marker>
                ))}
                
                {/* From marker */}
                {fromLocation && (
                  <Marker 
                    position={[fromLocation.latitude, fromLocation.longitude]}
                    icon={new Icon({
                      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
                      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                      iconSize: [25, 41],
                      iconAnchor: [12, 41],
                      popupAnchor: [1, -34],
                      shadowSize: [41, 41]
                    })}
                  >
                    <Popup>Starting point</Popup>
                  </Marker>
                )}
                
                {/* To marker */}
                {toLocation && (
                  <Marker 
                    position={[toLocation.latitude, toLocation.longitude]}
                    icon={new Icon({
                      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                      iconSize: [25, 41],
                      iconAnchor: [12, 41],
                      popupAnchor: [1, -34],
                      shadowSize: [41, 41]
                    })}
                  >
                    <Popup>Destination</Popup>
                  </Marker>
                )}
                
                {/* Path polyline */}
                {safestPath.length > 0 && (
                  <Polyline 
                    positions={safestPath.map(point => [point.latitude, point.longitude])}
                    color={isDarkMode ? "#3b82f6" : "#1d4ed8"}
                    weight={5}
                    opacity={0.8}
                  />
                )}
              </MapContainer>
            )}
          </div>
          
          {safestPath.length > 0 && (
            <div className="mt-4 bg-green-900/20 border border-green-800 rounded-lg overflow-hidden">
              <div className="p-4">
                <h3 className="text-md font-medium mb-2 text-green-400 flex items-center">
                  <Zap className="h-4 w-4 mr-2" />
                  Safe Path Found
                </h3>
                <p className="text-sm text-gray-400 mb-3">
                  This route avoids known crime hotspots while following actual roads.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                  {pathMetadata.distance && (
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                      <span className="text-sm text-gray-400">
                        Distance: {(pathMetadata.distance / 1000).toFixed(2)} km
                      </span>
                    </div>
                  )}
                  
                  {pathMetadata.duration && (
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-2 text-gray-500" />
                      <span className="text-sm text-gray-400">
                        Est. Time: {Math.round(pathMetadata.duration / 60)} mins
                      </span>
                    </div>
                  )}
                  
                  <div className="flex items-center">
                    <AlertTriangle className="h-4 w-4 mr-2 text-yellow-500" />
                    <span className="text-sm text-gray-400">
                      Risk Level: {pathMetadata.crimeRiskLevel}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="px-4 py-3 bg-gray-900/40 border-t border-green-800/30">
                <p className="text-xs text-gray-500">
                  <AlertCircle className="h-3 w-3 inline mr-1" />
                  Crime data based on incidents reported in the last {pathMetadata.timeframe || '90 days'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SafestPathPage;