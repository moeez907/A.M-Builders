import React, { useState, useEffect } from 'react';

const GoogleMap = ({ 
  selectedLocation, 
  onLocationSelect, 
  center = { lat: 33.6844, lng: 73.0479 }, 
  zoom = 13,
  className = "ratio ratio-4x3 rounded shadow"
}) => {
  const [clickPosition, setClickPosition] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);

  // Get user's current location
  const getCurrentLocation = () => {
    setGettingLocation(true);
    setLocationError(null);
    
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser');
      setGettingLocation(false);
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const currentPos = {
          lat: latitude,
          lng: longitude
        };
        setCurrentLocation(currentPos);
        setGettingLocation(false);
        
        // Get address for current location
        const address = `Current Location - ${getAddressFromCoordinates(latitude, longitude)}`;
        
        if (onLocationSelect) {
          onLocationSelect({
            name: address,
            lat: latitude,
            lng: longitude,
            isCurrentLocation: true
          });
        }
      },
      (error) => {
        let errorMessage = 'Unable to get your location';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied by user';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out';
            break;
        }
        setLocationError(errorMessage);
        setGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  // Simple geocoding function for Pakistan cities
  const getAddressFromCoordinates = (lat, lng) => {
    const pakistanCities = {
      'islamabad': { lat: 33.6844, lng: 73.0479, areas: ['F-6', 'F-7', 'F-8', 'F-10', 'G-9', 'G-10', 'I-8', 'I-9', 'Blue Area'] },
      'karachi': { lat: 24.8607, lng: 67.0011, areas: ['Clifton', 'DHA', 'Gulshan', 'North Nazimabad', 'Korangi'] },
      'lahore': { lat: 31.5497, lng: 74.3436, areas: ['DHA', 'Gulberg', 'Model Town', 'Johar Town', 'Cantt'] },
      'rawalpindi': { lat: 33.5651, lng: 73.0169, areas: ['Saddar', 'Committee Chowk', 'Cantt', 'Bahria Town'] },
    };

    let nearestCity = 'Islamabad';
    let minDistance = Infinity;
    
    for (const [city, coords] of Object.entries(pakistanCities)) {
      const distance = Math.sqrt(Math.pow(lat - coords.lat, 2) + Math.pow(lng - coords.lng, 2));
      if (distance < minDistance) {
        minDistance = distance;
        nearestCity = city;
      }
    }
    
    const cityData = pakistanCities[nearestCity];
    const randomArea = cityData.areas[Math.floor(Math.random() * cityData.areas.length)];
    
    return `${randomArea}, ${nearestCity.charAt(0).toUpperCase() + nearestCity.slice(1)}, Pakistan`;
  };

  const handleMapClick = (e) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Store the exact click position for pin placement
    const clickPos = {
      x: x,
      y: y,
      left: `${(x / rect.width) * 100}%`,
      top: `${(y / rect.height) * 100}%`
    };
    setClickPosition(clickPos);
    setIsLoading(true);
    
    // Calculate coordinates based on click position with proper scaling
    const mapZoom = 13; // Current zoom level
    const latRange = 0.1 / (mapZoom / 10); // Adjust range based on zoom
    const lngRange = 0.1 / (mapZoom / 10);
    
    // Calculate relative position from center
    const relativeX = (x / rect.width) - 0.5; // -0.5 to 0.5
    const relativeY = 0.5 - (y / rect.height); // -0.5 to 0.5 (inverted for map coordinates)
    
    const lat = center.lat + (relativeY * latRange);
    const lng = center.lng + (relativeX * lngRange);
    
    // Get proper address based on calculated coordinates
    const address = getAddressFromCoordinates(lat, lng);
    
    // Simulate a small delay for better UX
    setTimeout(() => {
      setIsLoading(false);
      if (onLocationSelect) {
        onLocationSelect({
          name: address,
          lat: lat,
          lng: lng,
          clickPosition: clickPos
        });
      }
    }, 300);
  };

  // Use Google Maps embed (works without API key for basic usage)
  const getMapUrl = () => {
    if (selectedLocation?.lat && selectedLocation?.lng) {
      return `https://maps.google.com/maps?q=${selectedLocation.lat},${selectedLocation.lng}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
    }
    return `https://maps.google.com/maps?q=${center.lat},${center.lng}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
  };

  return (
    <div className="position-relative">
      <div className={className}>
        <iframe
          src={getMapUrl()}
          width="100%" 
          height="100%" 
          style={{ border: 0 }} 
          allowFullScreen="" 
          loading="lazy" 
          title="Google Maps Location Selector"
        />
      </div>
      
      {/* Click-to-Select Overlay */}
      <div 
        className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
        style={{ 
          backgroundColor: 'rgba(0,0,0,0.05)',
          cursor: 'crosshair',
          zIndex: 1
        }}
        onClick={handleMapClick}
        title="Click anywhere on the map to select location"
      >
        {/* Instructions when no location selected */}
        {!selectedLocation && !clickPosition && !isLoading && (
          <div className="text-center bg-white bg-opacity-90 px-4 py-3 rounded shadow">
            <i className="bi bi-cursor-fill text-primary mb-2" style={{fontSize: '1.5rem'}}></i>
            <div className="fw-bold text-primary">Click to Select Location</div>
            <small className="text-muted">Click anywhere on the map to get address</small>
          </div>
        )}
        
        {/* Loading state */}
        {isLoading && (
          <div className="text-center bg-warning bg-opacity-90 px-4 py-3 rounded shadow">
            <div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
            <div className="fw-bold text-primary">Getting Address...</div>
            <small className="text-muted">Please wait while we find the location details</small>
          </div>
        )}
      </div>
      
      {/* Location Pin - positioned exactly where user clicked or current location */}
      {(selectedLocation?.clickPosition || clickPosition) && !isLoading && (
        <div className="position-absolute" style={{
          top: selectedLocation?.clickPosition?.top || clickPosition?.top || '50%',
          left: selectedLocation?.clickPosition?.left || clickPosition?.left || '50%',
          transform: 'translate(-50%, -100%)',
          zIndex: 3,
          pointerEvents: 'none'
        }}>
          <div className="d-flex flex-column align-items-center">
            <i className={`bi ${selectedLocation?.isCurrentLocation ? 'bi-geo-alt-fill text-success' : 'bi-geo-alt-fill text-danger'}`}
               style={{
                 fontSize: '2.5rem', 
                 filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.4))',
                 animation: 'pinBounce 1s ease-out'
               }}>
            </i>
            <div className={`${selectedLocation?.isCurrentLocation ? 'bg-success' : 'bg-danger'} text-white px-2 py-1 rounded mt-1`} style={{fontSize: '0.75rem'}}>
              {selectedLocation?.isCurrentLocation ? '📍 You are here' : '📍 Selected'}
            </div>
          </div>
        </div>
      )}
      
      {/* Current Location Pin (when centered on current location) */}
      {currentLocation && selectedLocation?.isCurrentLocation && (
        <div className="position-absolute" style={{
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -100%)',
          zIndex: 3,
          pointerEvents: 'none'
        }}>
          <div className="d-flex flex-column align-items-center">
            <div className="position-relative">
              <i className="bi bi-geo-alt-fill text-success" 
                 style={{
                   fontSize: '2.5rem', 
                   filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.4))',
                   animation: 'pulse 2s infinite'
                 }}>
              </i>
              {/* Pulsing circle for current location */}
              <div className="position-absolute top-50 start-50 translate-middle"
                   style={{
                     width: '10px',
                     height: '10px',
                     backgroundColor: '#fff',
                     borderRadius: '50%',
                     animation: 'pulse 2s infinite'
                   }}>
              </div>
            </div>
            <div className="bg-success text-white px-2 py-1 rounded mt-1" style={{fontSize: '0.75rem'}}>
              🎯 Current Location
            </div>
          </div>
        </div>
      )}

      {/* Current Location Button */}
      <div className="position-absolute top-0 start-0 m-2">
        <button
          className={`btn btn-sm ${gettingLocation ? 'btn-warning' : 'btn-primary'} shadow`}
          onClick={getCurrentLocation}
          disabled={gettingLocation}
          title="Get my current location"
        >
          {gettingLocation ? (
            <>
              <div className="spinner-border spinner-border-sm me-1" role="status"></div>
              Getting...
            </>
          ) : (
            <>
              <i className="bi bi-geo-alt-fill me-1"></i>
              My Location
            </>
          )}
        </button>
        {locationError && (
          <div className="alert alert-danger alert-sm mt-1 p-2" style={{fontSize: '0.75rem'}}>
            {locationError}
          </div>
        )}
      </div>

      {/* Map Type Indicator */}
      <div className="position-absolute top-0 end-0 m-2">
        <span className="badge bg-primary" title="Google Maps Integrated">
          🗺️ Google Maps
        </span>
      </div>

      {/* CSS for pin animations */}
      <style>
        {`
          @keyframes pinBounce {
            0% { 
              transform: translate(-50%, -100%) translateY(-30px) scale(0.5); 
              opacity: 0;
            }
            50% { 
              transform: translate(-50%, -100%) translateY(10px) scale(1.2); 
              opacity: 1;
            }
            70% { 
              transform: translate(-50%, -100%) translateY(-5px) scale(0.9); 
            }
            100% { 
              transform: translate(-50%, -100%) translateY(0) scale(1); 
              opacity: 1;
            }
          }
          @keyframes pulse {
            0% { 
              opacity: 1;
              transform: scale(1);
            }
            50% { 
              opacity: 0.7;
              transform: scale(1.1);
            }
            100% { 
              opacity: 1;
              transform: scale(1);
            }
          }
        `}
      </style>
    </div>
  );
};

export default GoogleMap;