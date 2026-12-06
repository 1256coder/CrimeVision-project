import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { X, CheckCircle } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const LocationSelector = ({ isOpen, onClose, onSelect }) => {
  const [position, setPosition] = useState(null);

  const MapClickHandler = () => {
    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        setPosition([lat, lng]);
      },
    });
    return null;
  };

  const handleConfirm = () => {
    if (position) {
      onSelect({
        latitude: position[0].toFixed(6),
        longitude: position[1].toFixed(6)
      });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-black border border-gray-800 rounded-lg p-6 w-full max-w-2xl shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-200">Select Location</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="mb-4">
          <p className="text-sm text-gray-400 mb-2">Click on the map to set a location point for the crime.</p>
          <div className="h-96 w-full border border-gray-800 rounded-lg overflow-hidden">
            <MapContainer 
              center={[33.6844, 73.0479]} 
              zoom={12} 
              style={{ height: '100%', width: '100%' }}
              attributionControl={false}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <MapClickHandler />
              {position && <Marker position={position} />}
            </MapContainer>
          </div>
        </div>
        
        {position && (
          <div className="mb-4 p-3 bg-gray-900/50 border border-gray-800 rounded-lg">
            <p className="text-sm text-gray-400">Selected coordinates:</p>
            <p className="text-sm font-mono">
              Latitude: <span className="text-red-400">{position[0].toFixed(6)}</span>, 
              Longitude: <span className="text-red-400">{position[1].toFixed(6)}</span>
            </p>
          </div>
        )}
        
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
            onClick={handleConfirm}
            disabled={!position}
            className={`px-4 py-2 flex items-center ${
              position 
                ? 'bg-red-900/80 hover:bg-red-900 text-white' 
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            } rounded-lg transition-colors`}
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Confirm Location
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationSelector;