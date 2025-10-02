// Enhanced geocoding service for getting exact addresses
const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';

// Get exact address from coordinates using OpenStreetMap Nominatim API
export const getExactAddress = async (lat, lng) => {
  try {
    const response = await fetch(
      `${NOMINATIM_BASE_URL}/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'AMBuilders/1.0'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error('Geocoding API request failed');
    }
    
    const data = await response.json();
    
    if (data && data.display_name) {
      // Parse the address components
      const address = data.address || {};
      
      // Build a clean Pakistani address format
      let formattedAddress = '';
      
      if (address.house_number && address.road) {
        formattedAddress += `${address.house_number} ${address.road}, `;
      } else if (address.road) {
        formattedAddress += `${address.road}, `;
      } else if (address.neighbourhood) {
        formattedAddress += `${address.neighbourhood}, `;
      }
      
      if (address.suburb) {
        formattedAddress += `${address.suburb}, `;
      }
      
      if (address.city || address.town) {
        formattedAddress += `${address.city || address.town}, `;
      }
      
      if (address.state) {
        formattedAddress += `${address.state}, `;
      }
      
      if (address.country) {
        formattedAddress += address.country;
      }
      
      // Clean up the address
      formattedAddress = formattedAddress.replace(/, $/, '');
      
      return {
        success: true,
        formatted_address: formattedAddress || data.display_name,
        exact_address: data.display_name,
        components: address,
        coordinates: { lat, lng }
      };
    }
    
    throw new Error('No address found for these coordinates');
    
  } catch (error) {
    console.warn('Exact geocoding failed:', error);
    
    // Fallback to basic address format
    return {
      success: true,
      formatted_address: `Location at ${lat.toFixed(6)}, ${lng.toFixed(6)}`,
      exact_address: `Coordinates: ${lat.toFixed(6)}, ${lng.toFixed(6)}`,
      fallback: true,
      coordinates: { lat, lng }
    };
  }
};

// Search for addresses using OpenStreetMap Nominatim
export const searchAddress = async (query) => {
  try {
    const response = await fetch(
      `${NOMINATIM_BASE_URL}/search?format=json&q=${encodeURIComponent(query)}&countrycodes=pk&limit=5&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'AMBuilders/1.0'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error('Address search failed');
    }
    
    const data = await response.json();
    
    if (data && data.length > 0) {
      return data.map(result => ({
        formatted_address: result.display_name,
        lat: parseFloat(result.lat),
        lng: parseFloat(result.lon),
        components: result.address,
        importance: result.importance
      }));
    }
    
    return [];
    
  } catch (error) {
    console.warn('Address search failed:', error);
    return [];
  }
};

// Get user's precise current location with high accuracy
export const getPreciseLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }
    
    const options = {
      enableHighAccuracy: true,  // Use GPS if available
      timeout: 15000,           // Wait up to 15 seconds
      maximumAge: 0             // Don't use cached location
    };
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        resolve({
          lat: latitude,
          lng: longitude,
          accuracy: accuracy, // Accuracy in meters
          timestamp: position.timestamp
        });
      },
      (error) => {
        let errorMessage = 'Unable to get location';
        
        switch(error.code) {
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
        
        reject(new Error(errorMessage));
      },
      options
    );
  });
};