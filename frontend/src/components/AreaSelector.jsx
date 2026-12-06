import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon } from 'react-leaflet';
import { X, MapPin, Check } from 'lucide-react';
import axios from 'axios';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { API_BASE_URL_Deployed } from '../utils/apiConfig';


const API_BASE_URL = `${API_BASE_URL_Deployed}/api`;

// Helper function to generate random colors for polygons
const getRandomColor = () => {
  const colors = [
    '#FF5733', '#33FF57', '#3357FF', '#FF33A8', '#33A8FF', 
    '#A833FF', '#FF8C33', '#33FFC5', '#C533FF', '#FFD133',
    '#8CFF33', '#FF3366', '#33FFEC', '#EC33FF', '#FF5733'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

const AreaSelector = ({ isOpen, onClose, onSelect }) => {
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedArea, setSelectedArea] = useState(null);
  const [areaColors, setAreaColors] = useState({});

  useEffect(() => {
    if (isOpen) {
      fetchAreas();
    }
  }, [isOpen]);

  const fetchAreas = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/areas`);
      setAreas(response.data);
      
      // Generate and assign random colors to each area
      const colors = {};
      response.data.forEach(area => {
        colors[area.area_id] = getRandomColor();
      });
      setAreaColors(colors);
    } catch (err) {
      console.error('Error fetching areas:', err);
      setError('Failed to load areas. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAreaClick = (area) => {
    setSelectedArea(area);
  };

  const handleConfirm = () => {
    if (selectedArea) {
      onSelect({
        area_id: selectedArea.area_id,
        name: selectedArea.name
      });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-black border border-gray-800 rounded-lg p-6 w-full max-w-2xl shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-200">Select Area</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>
        
        {error && (
          <div className="bg-red-900/30 border border-red-800 text-red-300 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}
        
        <div className="h-[400px] rounded-lg overflow-hidden border border-gray-800 mb-4">
          {loading ? (
            <div className="h-full flex items-center justify-center bg-black/30">
              <p className="text-gray-400">Loading areas...</p>
            </div>
          ) : (
            <MapContainer center={[33.6844, 73.0479]} zoom={11} className="h-full w-full">
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              {areas.map((area) => (
                <Polygon
                  key={area.area_id}
                  positions={area.polygon_coordinates.coordinates[0].map(coord => [coord[1], coord[0]])}
                  pathOptions={{
                    color: selectedArea?.area_id === area.area_id ? '#ff0000' : areaColors[area.area_id],
                    weight: selectedArea?.area_id === area.area_id ? 3 : 2,
                    fillColor: selectedArea?.area_id === area.area_id ? '#ff0000' : areaColors[area.area_id],
                    fillOpacity: selectedArea?.area_id === area.area_id ? 0.4 : 0.2,
                  }}
                  eventHandlers={{
                    click: () => handleAreaClick(area),
                  }}
                >
                </Polygon>
              ))}
            </MapContainer>
          )}
        </div>
        
        <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-4 mb-4">
          <h3 className="text-sm font-medium text-gray-300 mb-2">Selected Area</h3>
          {selectedArea ? (
            <div className="text-white">
              <p className="font-semibold">{selectedArea.name}</p>
              <p className="text-sm text-gray-400">ID: {selectedArea.area_id}</p>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Click on a polygon to select an area</p>
          )}
        </div>
        
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-800 text-gray-300 rounded-lg hover:bg-gray-900 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedArea}
            onClick={handleConfirm}
            className={`px-4 py-2 flex items-center rounded-lg transition-colors
              ${selectedArea ? 'bg-red-900/80 text-white hover:bg-red-900' : 'bg-gray-800 text-gray-500 cursor-not-allowed'}
            `}
          >
            <Check className="h-4 w-4 mr-2" />
            Confirm Selection
          </button>
        </div>
      </div>
    </div>
  );
};

export default AreaSelector;