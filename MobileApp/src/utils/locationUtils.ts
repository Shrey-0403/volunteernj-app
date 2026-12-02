import { haversineDistance } from './haversine';
import { geocodeTown } from './geocode';

export interface LocationData {
  lat: number;
  lon: number;
}

export interface OpportunityWithDistance {
  [key: string]: any;
  distance?: number;
  distanceMiles?: number;
}

export interface TownWithCoords {
  name: string;
  lat: number | null;
  lon: number | null;
  display_name?: string;
  county?: string;
}

/**
 * Calculate distance between user location and opportunities
 * @param userLocation User's coordinates
 * @param opportunities Array of opportunities with coordinates
 * @returns Array of opportunities sorted by distance with distance fields added
 */
export function calculateDistancesToOpportunities(
  userLocation: LocationData,
  opportunities: any[]
): OpportunityWithDistance[] {
  console.log(`[LocationUtils] Calculating distances from user location: ${userLocation.lat.toFixed(3)}, ${userLocation.lon.toFixed(3)}`);
  
  const opportunitiesWithDistance = opportunities
    .map(opportunity => {
      // Skip opportunities without coordinates
      if (!opportunity.lat || !opportunity.lon || 
          opportunity.lat === null || opportunity.lon === null) {
        return {
          ...opportunity,
          distance: Infinity,
          distanceMiles: Infinity
        };
      }
      
      const distanceKm = haversineDistance(
        userLocation.lat,
        userLocation.lon,
        opportunity.lat,
        opportunity.lon
      );
      
      const distanceMiles = distanceKm * 0.621371;
      
      return {
        ...opportunity,
        distance: distanceKm,
        distanceMiles: distanceMiles
      };
    })
    .sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity));
  
  console.log(`[LocationUtils] Sorted ${opportunitiesWithDistance.length} opportunities by distance`);
  
  return opportunitiesWithDistance;
}

/**
 * Get user location from town name using geocoding
 * @param townName Name of the town
 * @returns Promise with user coordinates or null if geocoding fails
 */
export async function getUserLocationFromTown(townName: string): Promise<LocationData | null> {
  console.log(`[LocationUtils] Getting coordinates for town: ${townName}`);
  
  try {
    const geocodeResult = await geocodeTown(townName);
    
    if (geocodeResult && geocodeResult.lat && geocodeResult.lon) {
      const location = {
        lat: geocodeResult.lat,
        lon: geocodeResult.lon
      };
      
      console.log(`[LocationUtils] Successfully geocoded ${townName}:`, location);
      return location;
    } else {
      console.warn(`[LocationUtils] Failed to geocode town: ${townName}`);
      return null;
    }
  } catch (error) {
    console.error(`[LocationUtils] Error geocoding town ${townName}:`, error);
    return null;
  }
}

/**
 * Format distance for display
 * @param distanceMiles Distance in miles
 * @returns Formatted distance string
 */
export function formatDistance(distanceMiles: number): string {
  if (distanceMiles === Infinity || isNaN(distanceMiles)) {
    return 'Distance unavailable';
  }
  
  if (distanceMiles < 1) {
    return `${(distanceMiles * 5280).toFixed(0)} ft`;
  } else if (distanceMiles < 10) {
    return `${distanceMiles.toFixed(1)} mi`;
  } else {
    return `${distanceMiles.toFixed(0)} mi`;
  }
}

/**
 * Find the shortest and longest distances from a user location to opportunities
 * @param userLocation User's coordinates
 * @param opportunities Array of opportunities with coordinates
 * @returns Object with shortest and longest distances
 */
export function getDistanceRange(
  userLocation: LocationData,
  opportunities: any[]
): {
  shortest: { distance: number; distanceMiles: number; opportunity: any } | null;
  longest: { distance: number; distanceMiles: number; opportunity: any } | null;
} {
  console.log(`[LocationUtils] Calculating distance range for ${opportunities.length} opportunities`);
  
  let shortest: { distance: number; distanceMiles: number; opportunity: any } | null = null;
  let longest: { distance: number; distanceMiles: number; opportunity: any } | null = null;
  
  for (const opportunity of opportunities) {
    // Skip opportunities without coordinates
    if (!opportunity.lat || !opportunity.lon || 
        opportunity.lat === null || opportunity.lon === null) {
      continue;
    }
    
    const distanceKm = haversineDistance(
      userLocation.lat,
      userLocation.lon,
      opportunity.lat,
      opportunity.lon
    );
    
    const distanceMiles = distanceKm * 0.621371;
    
    const distanceData = {
      distance: distanceKm,
      distanceMiles: distanceMiles,
      opportunity: opportunity
    };
    
    if (!shortest || distanceKm < shortest.distance) {
      shortest = distanceData;
    }
    
    if (!longest || distanceKm > longest.distance) {
      longest = distanceData;
    }
  }
  
  if (shortest && longest) {
    console.log(`[LocationUtils] Distance range: ${formatDistance(shortest.distanceMiles)} to ${formatDistance(longest.distanceMiles)}`);
  }
  
  return { shortest, longest };
}

/**
 * Load towns with coordinates from the geocoded towns file
 * @returns Promise with array of towns with coordinates
 */
export async function loadTownsWithCoords(): Promise<TownWithCoords[]> {
  try {
    // This would typically be imported as JSON, but for dynamic loading:
    const townsWithCoordsModule = await import('../data/towns_with_coords.json');
    return townsWithCoordsModule.default || townsWithCoordsModule;
  } catch (error) {
    console.error('[LocationUtils] Error loading towns with coordinates:', error);
    console.log('[LocationUtils] Make sure to run the geocoding script first: node geocode-towns.js');
    return [];
  }
}

/**
 * Filter opportunities within a certain radius from user location
 * @param userLocation User's coordinates
 * @param opportunities Array of opportunities with coordinates
 * @param radiusMiles Maximum distance in miles
 * @returns Filtered array of opportunities within radius
 */
export function filterOpportunitiesByRadius(
  userLocation: LocationData,
  opportunities: any[],
  radiusMiles: number
): OpportunityWithDistance[] {
  console.log(`[LocationUtils] Filtering opportunities within ${radiusMiles} miles`);
  
  const filtered = opportunities
    .map(opportunity => {
      // Skip opportunities without coordinates
      if (!opportunity.lat || !opportunity.lon || 
          opportunity.lat === null || opportunity.lon === null) {
        return null;
      }
      
      const distanceKm = haversineDistance(
        userLocation.lat,
        userLocation.lon,
        opportunity.lat,
        opportunity.lon
      );
      
      const distanceMiles = distanceKm * 0.621371;
      
      if (distanceMiles <= radiusMiles) {
        return {
          ...opportunity,
          distance: distanceKm,
          distanceMiles: distanceMiles
        };
      }
      
      return null;
    })
    .filter((item): item is OpportunityWithDistance => item !== null)
    .sort((a, b) => (a.distance || 0) - (b.distance || 0));
  
  console.log(`[LocationUtils] Found ${filtered.length} opportunities within ${radiusMiles} miles`);
  
  return filtered;
}