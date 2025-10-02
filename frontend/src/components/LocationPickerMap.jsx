import React, { useState, useCallback, useEffect, useRef } from 'react';

const LocationPickerMap = ({ onLocationSelect, onClose }) => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locationName, setLocationName] = useState('');
  const [addressInput, setAddressInput] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [mapCenter, setMapCenter] = useState({ lat: 33.6844, lng: 73.0479 }); // Islamabad
  const searchTimeoutRef = useRef(null);

  // Mock geocoding function - in production, use Google Maps Geocoding API
  const searchAddress = useCallback(async (address) => {
    if (!address.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock search results for Pakistani cities/areas
    const mockResults = [
      {
        name: `${address}, Islamabad, Pakistan`,
        lat: 33.6844 + (Math.random() - 0.5) * 0.02,
        lng: 73.0479 + (Math.random() - 0.5) * 0.02
      },
      {
        name: `${address}, Rawalpindi, Pakistan`,
        lat: 33.5651 + (Math.random() - 0.5) * 0.02,
        lng: 73.0169 + (Math.random() - 0.5) * 0.02
      },
      {
        name: `${address}, Lahore, Pakistan`,
        lat: 31.5204 + (Math.random() - 0.5) * 0.02,
        lng: 74.3587 + (Math.random() - 0.5) * 0.02
      }
    ].filter(result => 
      result.name.toLowerCase().includes(address.toLowerCase())
    ).slice(0, 3);
    
    setSearchResults(mockResults);
    setIsSearching(false);
  }, []);

  // Handle address input with debouncing
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      searchAddress(addressInput);
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [addressInput, searchAddress]);

  const handleAddressSelect = (result) => {
    setSelectedLocation({ lat: result.lat, lng: result.lng });
    setLocationName(result.name);
    setMapCenter({ lat: result.lat, lng: result.lng });
    setAddressInput(result.name);
    setSearchResults([]);
  };

  // Mock map click handler
  const handleMapClick = useCallback((event) => {
    // In production, this would get coordinates from map click event
    const clickCoordinates = {
      lat: mapCenter.lat + (Math.random() - 0.5) * 0.01,
      lng: mapCenter.lng + (Math.random() - 0.5) * 0.01
    };
    
    setSelectedLocation(clickCoordinates);
    
    // Mock reverse geocoding
    const reverseGeocodedName = `Selected Location, ${mapCenter.lat > 32 ? 'Islamabad' : 'Lahore'}, Pakistan`;
    setLocationName(reverseGeocodedName);
    setAddressInput(reverseGeocodedName);
  }, [mapCenter]);

  const handleConfirmLocation = () => {
    if (selectedLocation && locationName) {
      onLocationSelect({
        name: locationName,
        lat: selectedLocation.lat,
        lng: selectedLocation.lng
      });
    }
  };

  return (
    <div className="location-picker-container">
      {/* Address Search */}
      <div className="mb-3">
        <label className="form-label">
          <i className="bi bi-search me-2"></i>
          Search Address
        </label>
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Type address, area, or city name..."
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
          />
          {addressInput && (
            <button
              className="btn btn-outline-secondary"
              type="button"
              onClick={() => {
                setAddressInput('');
                setSearchResults([]);
              }}
            >
              <i className="bi bi-x"></i>
            </button>
          )}
          {isSearching && (
            <div className="position-absolute top-50 end-0 translate-middle-y me-5">
              <div className="spinner-border spinner-border-sm" role="status">
                <span className="visually-hidden">Searching...</span>
              </div>
            </div>
          )}
        </div>
        
        {/* Search Results Dropdown */}
        {searchResults.length > 0 && (
          <div className="list-group mt-1">
            {searchResults.map((result, index) => (
              <button
                key={index}
                type="button"
                className="list-group-item list-group-item-action d-flex align-items-center"
                onClick={() => handleAddressSelect(result)}
              >
                <i className="bi bi-geo-alt me-2 text-primary"></i>
                {result.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="text-center mb-2">
        <small className="text-muted">OR</small>
      </div>

      {/* Interactive Map */}
      <div 
        className="map-placeholder d-flex align-items-center justify-content-center border rounded"
        style={{
          height: '350px',
          backgroundColor: '#f8f9fa',
          cursor: 'crosshair',
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23dee2e6' fill-opacity='0.4'%3E%3Cpath d='M20 20.5V18H18v2.5h-2V22h2v2.5h2V22h2v-1.5h-2z'/%3E%3C/g%3E%3C/svg%3E")`,
          position: 'relative',
          backgroundSize: '20px 20px'
        }}
        onClick={handleMapClick}
      >
        {!selectedLocation ? (
          <div className="text-center">
            <i className="bi bi-map display-4 text-muted mb-3"></i>
            <h6 className="text-muted">Click on map to select location</h6>
            <p className="text-muted small">
              Center: {mapCenter.lat.toFixed(4)}, {mapCenter.lng.toFixed(4)}
            </p>
            <p className="text-muted small">Demo map - Production will use Google Maps</p>
          </div>
        ) : (
          <div className="text-center">
            <i className="bi bi-geo-alt-fill display-4 text-success mb-2"></i>
            <h6 className="text-success">Perfect! Location Selected</h6>
            <p className="text-muted small">
              📍 {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
            </p>
          </div>
        )}
        
        {/* Location Marker */}
        {selectedLocation && (
          <div 
            className="position-absolute"
            style={{
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -100%)',
              zIndex: 10
            }}
          >
            <i className="bi bi-geo-alt-fill text-danger" style={{fontSize: '2rem'}}></i>
          </div>
        )}
      </div>

      {/* Location Details */}
      {selectedLocation && (
        <div className="mt-3">
          <div className="alert alert-success">
            <h6 className="alert-heading">
              <i className="bi bi-check-circle me-2"></i>
              Location Selected
            </h6>
            <p className="mb-2"><strong>Address:</strong> {locationName}</p>
            <p className="mb-0">
              <strong>Coordinates:</strong> {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
            </p>
          </div>
          
          <div className="d-flex gap-2 justify-content-end">
            <button 
              className="btn btn-outline-secondary"
              onClick={() => {
                setSelectedLocation(null);
                setLocationName('');
              }}
            >
              Clear Selection
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleConfirmLocation}
            >
              <i className="bi bi-check2 me-2"></i>
              Confirm Location
            </button>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-3">
        <div className="alert alert-info">
          <h6 className="alert-heading">
            <i className="bi bi-lightbulb me-2"></i>
            How to select location:
          </h6>
          <ul className="mb-0 small">
            <li><strong>Search:</strong> Type address in the search box above</li>
            <li><strong>Click Map:</strong> Click anywhere on the map to drop a pin</li>
            <li><strong>Confirm:</strong> Review details and click "Confirm Location"</li>
          </ul>
        </div>
        
        {!selectedLocation && (
          <div className="alert alert-warning">
            <small>
              <i className="bi bi-exclamation-triangle me-2"></i>
              <strong>Demo Mode:</strong> This shows a mock map. Production version will have full Google Maps integration with street view, satellite imagery, and precise geocoding.
            </small>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationPickerMap;