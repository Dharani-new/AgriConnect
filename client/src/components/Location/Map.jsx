import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const MapComponent = ({ location }) => {
  return (
    <MapContainer
      center={location ? [location.lat, location.lon] : [51.505, -0.09]} // Default location: London
      zoom={13}
      style={{ height: '400px', width: '100%' }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {location && (
        <Marker position={[location.lat, location.lon]}>
          <Popup>{location.display_name}</Popup>
        </Marker>
      )}
    </MapContainer>
  );
};

export default MapComponent;
