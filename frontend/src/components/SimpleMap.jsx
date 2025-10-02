import React, { useState, useEffect } from 'react';
import { getPreciseLocation, getExactAddress } from '../utils/preciseGeocoding.js';

const SimpleMap = ({ 
  selectedLocation, 
  onLocationSelect, 
  center = { lat: 33.6844, lng: 73.0479 }
}) => {
  const [clickPosition, setClickPosition] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  // Get user's precise current location with exact address
  const getCurrentLocation = async () => {
    setIsLoadingLocation(true);
    
    try {
      // Get precise coordinates
      const location = await getPreciseLocation();
      const { lat, lng, accuracy } = location;
      
      setCurrentLocation({ lat, lng, accuracy });
      
      // Immediately show location with coordinates while getting address
      if (onLocationSelect) {
        onLocationSelect({
          name: `Getting your exact address... (${lat.toFixed(6)}, ${lng.toFixed(6)})`,
          lat: lat,
          lng: lng,
          isCurrent: true,
          accuracy: accuracy
        });
      }
      
      // Get exact address for the coordinates
      try {
        const addressResult = await getExactAddress(lat, lng);
        
        if (addressResult.success && onLocationSelect) {
          onLocationSelect({
            name: `📍 ${addressResult.formatted_address}`,
            exact_address: addressResult.exact_address,
            lat: lat,
            lng: lng,
            isCurrent: true,
            accuracy: accuracy
          });
        }
      } catch (addressError) {
        console.warn('Failed to get exact address:', addressError);
        // Keep the coordinates if address lookup fails
        if (onLocationSelect) {
          onLocationSelect({
            name: `Your Current Location (Accuracy: ${Math.round(accuracy)}m)`,
            lat: lat,
            lng: lng,
            isCurrent: true,
            accuracy: accuracy
          });
        }
      }
      
    } catch (error) {
      console.error('Error getting precise location:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Handle map click with exact address lookup
  const handleMapClick = async (e) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Store click position for pin placement
    const clickPos = {
      x: x,
      y: y,
      left: `${(x / rect.width) * 100}%`,
      top: `${(y / rect.height) * 100}%`
    };
    setClickPosition(clickPos);
    
    // Calculate coordinates based on click position
    const baseCenter = currentLocation || selectedLocation || center;
    const latRange = 0.02; // About 2km range
    const lngRange = 0.02;
    
    const lat = baseCenter.lat + ((rect.height / 2 - y) / rect.height) * latRange;
    const lng = baseCenter.lng + ((x - rect.width / 2) / rect.width) * lngRange;
    
    // Immediately show coordinates while getting exact address
    if (onLocationSelect) {
      onLocationSelect({
        name: `Getting exact address for this location...`,
        lat: lat,
        lng: lng,
        clickPosition: clickPos
      });
    }
    
    // Get exact address for clicked location
    try {
      const addressResult = await getExactAddress(lat, lng);
      
      if (addressResult.success && onLocationSelect) {
        onLocationSelect({
          name: addressResult.formatted_address,
          exact_address: addressResult.exact_address,
          lat: lat,
          lng: lng,
          clickPosition: clickPos
        });
      }
    } catch (error) {
      console.warn('Failed to get exact address for clicked location:', error);
      const nearestCity = getNearestCity(lat, lng);
      if (onLocationSelect) {
        onLocationSelect({
          name: `Selected location near ${nearestCity} (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          lat: lat,
          lng: lng,
          clickPosition: clickPos
        });
      }
    }
  };

  // Simple function to get nearest Pakistani city
  const getNearestCity = (lat, lng) => {
    const cities = {
      'Islamabad': { lat: 33.6844, lng: 73.0479 },
      'Karachi': { lat: 24.8607, lng: 67.0011 },
      'Lahore': { lat: 31.5497, lng: 74.3436 },
      'Rawalpindi': { lat: 33.5651, lng: 73.0169 },
      'Faisalabad': { lat: 31.4504, lng: 73.1350 },
      'Multan': { lat: 30.1575, lng: 71.5249 }
    };
    
    let nearestCity = 'Islamabad';
    let minDistance = Infinity;
    
    for (const [city, coords] of Object.entries(cities)) {
      const distance = Math.sqrt(
        Math.pow(lat - coords.lat, 2) + Math.pow(lng - coords.lng, 2)
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearestCity = city;
      }
    }
    
    return nearestCity;
  };

  // Get map center for display
  const getMapCenter = () => {
    if (selectedLocation) return selectedLocation;
    if (currentLocation) return currentLocation;
    return center;
  };

  const mapCenter = getMapCenter();
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${mapCenter.lng - 0.01},${mapCenter.lat - 0.01},${mapCenter.lng + 0.01},${mapCenter.lat + 0.01}&layer=mapnik`;

  return (
    <div className="position-relative">
      {/* Current Location Button */}
      <div className="position-absolute top-0 start-0 m-2" style={{ zIndex: 10 }}>
        <button
          className={`btn btn-sm ${currentLocation ? 'btn-success' : 'btn-outline-primary'}`}
          onClick={getCurrentLocation}
          disabled={isLoadingLocation}
          title={currentLocation ? `Accuracy: ${Math.round(currentLocation.accuracy)}m` : "Get my precise current location"}
        >
          {isLoadingLocation ? (
            <><span className="spinner-border spinner-border-sm me-1"></span>Getting Precise...</>
          ) : currentLocation ? (
            <><i className="bi bi-geo-alt-fill me-1"></i>📍 Found ({Math.round(currentLocation.accuracy)}m)</>
          ) : (
            <><i className="bi bi-crosshair me-1"></i>📍 Find My Exact Location</>
          )}
        </button>
      </div>

      {/* Map Container */}
      <div className="ratio ratio-4x3 rounded shadow">
        <iframe
          src={mapUrl}
          width="100%" 
          height="100%" 
          style={{ border: 0 }} 
          allowFullScreen="" 
          loading="lazy" 
          title="Interactive Map"
        />
      </div>
      
      {/* Click Overlay */}
      <div 
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{ 
          backgroundColor: 'rgba(0,0,0,0.05)',
          cursor: 'crosshair',
          zIndex: 1
        }}
        onClick={handleMapClick}
        title="Click anywhere to select location"
      >
        {/* Instructions */}
        {!selectedLocation && !currentLocation && (
          <div className="d-flex align-items-center justify-content-center h-100">
            <div className="text-center bg-white bg-opacity-90 px-4 py-3 rounded shadow">
              <i className="bi bi-cursor-fill text-primary mb-2" style={{fontSize: '1.5rem'}}></i>
              <div className="fw-bold text-primary">Click to Select Location</div>
              <small className="text-muted">Click anywhere on the map or use "Find Me" button</small>
            </div>
          </div>
        )}
      </div>
      
      {/* Selected Location Pin */}
      {(selectedLocation || currentLocation) && (
        <div 
          className="position-absolute" 
          style={{
            top: selectedLocation?.clickPosition?.top || '50%',
            left: selectedLocation?.clickPosition?.left || '50%',
            transform: 'translate(-50%, -100%)',
            zIndex: 2,
            pointerEvents: 'none'
          }}
        >
          <div className="d-flex flex-column align-items-center">
            <i 
              className={`bi ${selectedLocation?.isCurrent ? 'bi-geo-alt-fill text-success' : 'bi-geo-alt-fill text-danger'}`}
              style={{
                fontSize: '2.5rem', 
                filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.4))',
                animation: 'pinDrop 0.6s ease-out'
              }}
            />
            <div 
              className={`text-white px-2 py-1 rounded mt-1 ${selectedLocation?.isCurrent ? 'bg-success' : 'bg-danger'}`}
              style={{fontSize: '0.75rem'}}
            >
              {selectedLocation?.isCurrent ? (
                selectedLocation?.accuracy ? 
                  `📍 You (±${Math.round(selectedLocation.accuracy)}m)` : 
                  '📍 You are here'
              ) : '📍 Selected'}
            </div>
          </div>
        </div>
      )}

      {/* CSS Animation */}
      <style>
        {`
          @keyframes pinDrop {
            0% { 
              transform: translate(-50%, -100%) scale(0.5) translateY(-20px); 
              opacity: 0;
            }
            50% { 
              transform: translate(-50%, -100%) scale(1.1) translateY(5px); 
              opacity: 1;
            }
            100% { 
              transform: translate(-50%, -100%) scale(1) translateY(0); 
              opacity: 1;
            }
          }
        `}
      </style>
    </div>
  );
};

export default SimpleMap;