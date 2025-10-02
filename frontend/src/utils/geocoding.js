// Geocoding utilities for address search
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// Common Pakistan cities and their coordinates for fallback
const PAKISTAN_CITIES = {
  'islamabad': { lat: 33.6844, lng: 73.0479 },
  'karachi': { lat: 24.8607, lng: 67.0011 },
  'lahore': { lat: 31.5497, lng: 74.3436 },
  'rawalpindi': { lat: 33.5651, lng: 73.0169 },
  'faisalabad': { lat: 31.4504, lng: 73.1350 },
  'multan': { lat: 30.1575, lng: 71.5249 },
  'peshawar': { lat: 34.0151, lng: 71.5249 },
  'quetta': { lat: 30.1798, lng: 66.9750 },
  'sialkot': { lat: 32.4945, lng: 74.5229 },
  'gujranwala lahore': { lat: 32.1877, lng: 74.1945 },
  'bahawalpur': { lat: 29.4013, lng: 71.6683 },
  'sargodha': { lat: 32.0836, lng: 72.6711 },
  'sukkur': { lat: 27.7025, lng: 68.8519 },
  'larkana': { lat: 27.5590, lng: 68.2123 },
  'hyderabad': { lat: 25.3960, lng: 68.3578 },
  'mardan': { lat: 34.1989, lng: 72.0402 },
  'mingora': { lat: 35.0194, lng: 72.3608 },
  'dera ghazi khan': { lat: 30.0561, lng: 70.6403 },
  'sahiwal': { lat: 30.6638, lng: 73.1114 },
  'okara': { lat: 30.8081, lng: 73.4453 }
};

// Geocode address using Google Maps API
export const geocodeAddress = async (address) => {
  if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY === '') {
    return geocodeAddressFallback(address);
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_MAPS_API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error('Geocoding API request failed');
    }
    
    const data = await response.json();
    
    if (data.status === 'OK' && data.results.length > 0) {
      const result = data.results[0];
      return {
        lat: result.geometry.location.lat,
        lng: result.geometry.location.lng,
        formatted_address: result.formatted_address,
        success: true
      };
    } else {
      // Fallback to local geocoding
      return geocodeAddressFallback(address);
    }
  } catch (error) {
    console.warn('Google Geocoding failed, using fallback:', error);
    return geocodeAddressFallback(address);
  }
};

// Fallback geocoding using local city database
export const geocodeAddressFallback = (address) => {
  if (!address || typeof address !== 'string') {
    return { success: false, error: 'Invalid address' };
  }

  const addressLower = address.toLowerCase();
  
  // Check for exact city matches
  for (const [city, coords] of Object.entries(PAKISTAN_CITIES)) {
    if (addressLower.includes(city)) {
      return {
        lat: coords.lat + (Math.random() - 0.5) * 0.01, // Add small random offset
        lng: coords.lng + (Math.random() - 0.5) * 0.01,
        formatted_address: address,
        success: true,
        fallback: true
      };
    }
  }
  
  // If no city found, default to Islamabad with random offset
  return {
    lat: 33.6844 + (Math.random() - 0.5) * 0.1,
    lng: 73.0479 + (Math.random() - 0.5) * 0.1,
    formatted_address: address,
    success: true,
    fallback: true,
    note: 'Location approximated - please verify on map'
  };
};

// Reverse geocode coordinates to address (simplified)
export const reverseGeocode = async (lat, lng) => {
  if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY === '') {
    return reverseGeocodeFallback(lat, lng);
  }

  try {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_MAPS_API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error('Reverse geocoding API request failed');
    }
    
    const data = await response.json();
    
    if (data.status === 'OK' && data.results.length > 0) {
      return {
        formatted_address: data.results[0].formatted_address,
        success: true
      };
    } else {
      return reverseGeocodeFallback(lat, lng);
    }
  } catch (error) {
    console.warn('Reverse geocoding failed, using fallback:', error);
    return reverseGeocodeFallback(lat, lng);
  }
};

// Fallback reverse geocoding using approximate location matching
export const reverseGeocodeFallback = (lat, lng) => {
  // Find the nearest city based on coordinates
  let nearestCity = 'Unknown Area';
  let minDistance = Infinity;
  let nearestCoords = null;
  
  for (const [city, coords] of Object.entries(PAKISTAN_CITIES)) {
    const distance = Math.sqrt(
      Math.pow(lat - coords.lat, 2) + Math.pow(lng - coords.lng, 2)
    );
    
    if (distance < minDistance) {
      minDistance = distance;
      nearestCity = city.charAt(0).toUpperCase() + city.slice(1);
      nearestCoords = coords;
    }
  }
  
  // Create a more descriptive address based on distance and location
  let address;
  
  if (minDistance < 0.02) {
    // Very close to city center
    address = `${nearestCity} City Center, Pakistan`;
  } else if (minDistance < 0.05) {
    // Within city
    const sectors = ['G', 'F', 'I', 'E', 'H'];
    const randomSector = sectors[Math.floor(Math.random() * sectors.length)];
    const sectorNum = Math.floor(Math.random() * 15) + 1;
    address = `${randomSector}-${sectorNum}, ${nearestCity}, Pakistan`;
  } else if (minDistance < 0.1) {
    // Nearby area
    address = `${nearestCity} Vicinity, Pakistan`;
  } else if (minDistance < 0.3) {
    // Same district/region
    address = `Near ${nearestCity}, Pakistan`;
  } else {
    // Far location
    address = `Location in Pakistan (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  }
  
  return {
    formatted_address: address,
    success: true,
    fallback: true,
    note: 'Location approximated based on nearest city'
  };
};