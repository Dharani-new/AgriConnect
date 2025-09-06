import React, { useState } from 'react';
import axios from 'axios';
import MapComponent from './Map'; // Import your Leaflet Map component

const LocationAutocomplete = () => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);

  // Fetch location suggestions using Nominatim API
  const fetchSuggestions = async (value) => {
    if (value.length > 2) {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?q=${value}&format=json&addressdetails=1&limit=5`
      );
      setSuggestions(response.data);
    }
  };

  // Handle input change for location search
  const handleInputChange = (e) => {
    setQuery(e.target.value);
    fetchSuggestions(e.target.value);
  };

  // Handle selecting a location
  const handleSelect = (location) => {
    setSelectedLocation(location);
    setSuggestions([]);
    setQuery(location.display_name); // Set the input value to selected location name
  };

  return (
    <div className="location-autocomplete">
      <input
        type="text"
        value={query}
        onChange={handleInputChange}
        placeholder="Enter location"
        className="border p-2 rounded w-full"
      />

      {suggestions.length > 0 && (
        <ul className="suggestions-list border bg-white w-full">
          {suggestions.map((suggestion) => (
            <li
              key={suggestion.place_id}
              className="p-2 hover:bg-gray-200 cursor-pointer"
              onClick={() => handleSelect(suggestion)}
            >
              {suggestion.display_name}
            </li>
          ))}
        </ul>
      )}

      {selectedLocation && <MapComponent location={selectedLocation} />}
    </div>
  );
};

export default LocationAutocomplete;
