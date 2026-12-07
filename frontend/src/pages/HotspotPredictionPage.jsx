import React, { useState, useEffect, useContext } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polygon, Tooltip, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';
import axios from 'axios';
import { Shield, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { ThemeContext } from '../context/ThemeContext';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { API_BASE_URL_Deployed } from '../utils/apiConfig';


const API_BASE_URL = `${API_BASE_URL_Deployed}/api`;

delete Icon.Default.prototype._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Create custom icons for crime and station markers
const crimeIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const stationIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Custom HeatMap component that uses leaflet.heat
function HeatMapLayer({ points }) {
  const map = useMap();
  
  useEffect(() => {
    if (!map || points.length === 0) return;
    
    // Convert points to the format expected by Leaflet.heat [lat, lng, intensity]
    const heatPoints = points.map(p => [p.lat, p.lng, p.intensity]);
    
    // Create and add the heat layer
    const heatLayer = L.heatLayer(heatPoints, {
      radius: 25,
      blur: 15,
      maxZoom: 17,
      gradient: {0.4: '#0000ff', 0.6: '#00ffff', 0.7: '#00ff00', 0.8: '#ffff00', 1.0: '#ff0000'}
    }).addTo(map);
    
    // Clean up on unmount
    return () => {
      map.removeLayer(heatLayer);
    };
  }, [map, points]);
  
  return null;
}

// Helper function to generate random colors for polygons
const getRandomColor = () => {
  const colors = [
    '#FF5733', '#33FF57', '#3357FF', '#FF33A8', '#33A8FF', 
    '#A833FF', '#FF8C33', '#33FFC5', '#C533FF', '#FFD133',
    '#8CFF33', '#FF3366', '#33FFEC', '#EC33FF', '#FF5733'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

const HotspotPredictionPage = () => {
  const { isDarkMode } = useContext(ThemeContext);
  const [crimeData, setCrimeData] = useState([]);
  const [areas, setAreas] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [heatmapPoints, setHeatmapPoints] = useState([]);
  const [areaColors, setAreaColors] = useState({});
  const [stationData, setStationData] = useState([]); // New state for station data
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCrimeData = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`${API_BASE_URL}/crime-locations`);
        setCrimeData(response.data);
        
        // Process data for heatmap
        const points = response.data
          .filter(incident => incident.crime_locations)
          .map(incident => ({
          lat: incident.crime_locations.latitude,
          lng: incident.crime_locations.longitude,
          intensity: 1 // You can adjust intensity based on crime severity if available
        }));
        setHeatmapPoints(points);
      } catch (error) {
        console.error('Error fetching crime data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    const fetchAreas = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`${API_BASE_URL}/areas`);
        setAreas(response.data);
        
        // Generate and assign random colors to each area
        const colors = {};
        response.data.forEach(area => {
          colors[area.area_id] = getRandomColor();
        });
        setAreaColors(colors);
      } catch (error) {
        console.error('Error fetching areas:', error);
      } finally {
        setIsLoading(false);
      }
    };

    const fetchStationData = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`${API_BASE_URL}/stations`);
        setStationData(response.data);
      } catch (error) {
        console.error('Error fetching station data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCrimeData();
    fetchAreas();
    fetchStationData();
  }, []);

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
            <Shield className="h-6 w-6 text-red-600 mr-2" />
            <h1 className="text-2xl font-bold">Hotspot Prediction</h1>
          </div>
        </header>

        {/* Crime Hotspot Map */}
        <div className={`${isDarkMode ? 'bg-black' : 'bg-[#D9EAFD]'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} p-6 rounded-lg shadow-lg mb-6 ${isDarkMode ? 'hover:border-red-900/30' : 'hover:border-blue-400/30'} transition-colors`}>
          <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? 'text-red-500' : 'text-blue-600'}`}>Crime Hotspot Map</h2>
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
                {crimeData.filter(incident => incident.crime_locations).map((incident) => (
                  <Marker 
                    key={incident.crime_id} 
                    position={[incident.crime_locations.latitude, incident.crime_locations.longitude]}
                    icon={crimeIcon}
                  >
                    <Popup>
                      <div className="text-black">
                        <h3 className="font-bold text-black">{incident.crime_type}</h3>
                        <p className="text-gray-800">{incident.description}</p>
                      </div>
                    </Popup>
                  </Marker>
                ))}
                {stationData.map((station) => (
                  station.latitude && station.longitude && (
                    <Marker 
                      key={station.station_id} 
                      position={[station.latitude, station.longitude]}
                      icon={stationIcon}
                    >
                      <Popup>
                        <div className="text-black">
                          <h3 className="font-bold text-black">{station.station_name}</h3>
                          <p className="text-gray-800">{station.address}</p>
                        </div>
                      </Popup>
                    </Marker>
                  )
                ))}

                {/* Legend */}
                <div className="absolute bottom-2 right-2 bg-white/90 p-2 rounded-lg shadow z-[1000] border border-gray-300">
                  <div className="text-xs font-bold mb-1 text-center">Map Legend</div>
                  <div className="flex items-center mb-1">
                    <div className="h-3 w-3 bg-red-600 rounded-full mr-2"></div>
                    <div className="text-xs">Crime Location</div>
                  </div>
                  <div className="flex items-center">
                    <div className="h-3 w-3 bg-blue-600 rounded-full mr-2"></div>
                    <div className="text-xs">Police Station</div>
                  </div>
                </div>
              </MapContainer>
            )}
          </div>
        </div>

        {/* Area Polygons Map */}
        <div className={`${isDarkMode ? 'bg-black' : 'bg-[#D9EAFD]'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} p-6 rounded-lg shadow-lg hover:${isDarkMode ? 'border-red-900/30' : 'border-blue-400/30'} transition-colors`}>
          <h2 className="text-xl font-semibold mb-4 text-red-500">Area Polygons Map</h2>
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
                {areas.filter(area => area.polygon_coordinates?.coordinates?.[0]).map((area) => (
                  <Polygon
                    key={area.area_id}
                    positions={area.polygon_coordinates.coordinates[0].map(coord => [coord[1], coord[0]])} // Swap lat/lng
                    pathOptions={{ 
                      color: areaColors[area.area_id] || '#f03', 
                      fillColor: areaColors[area.area_id] || '#f03', 
                      weight: 2, 
                      opacity: 0.7, 
                      fillOpacity: 0.3 
                    }}
                  >
                    <Tooltip sticky className="custom-tooltip">
                      <div className="bg-black/80 p-2 rounded border border-red-900 text-white">
                        <strong>{area.name}</strong>
                        <div className="text-xs text-gray-300">Crime Risk: {area.risk_level || 'Medium'}</div>
                      </div>
                    </Tooltip>
                  </Polygon>
                ))}
              </MapContainer>
            )}
          </div>
        </div>

        {/* Heat Map */}
        <div className={`${isDarkMode ? 'bg-black' : 'bg-[#D9EAFD]'} border ${isDarkMode ? 'border-gray-800' : 'border-gray-300'} p-6 rounded-lg shadow-lg hover:${isDarkMode ? 'border-red-900/30' : 'border-blue-400/30'} transition-colors`}>
          <h2 className="text-xl font-semibold mb-4 text-red-500">Heat Map</h2>
          <div className="h-96 w-full rounded-lg overflow-hidden border border-gray-800 relative z-0">
            {isLoading ? (
              <div className="w-full h-full flex items-center justify-center bg-black/30">
                <div className="text-gray-400">Loading heatmap data...</div>
              </div>
            ) : (
              <MapContainer center={[33.6844, 73.0479]} zoom={12} className="w-full h-full">
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <HeatMapLayer points={heatmapPoints} />
              </MapContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotspotPredictionPage;