import { 
  calculateDistancesToOpportunities,
  getUserLocationFromTown,
  formatDistance,
  getDistanceRange,
  LocationData,
  OpportunityWithDistance
} from './locationUtils';
import { haversineDistance } from './haversine';

export interface SearchResult {
  opportunities: OpportunityWithDistance[];
  searchMetadata: {
    userLocation: LocationData | null;
    userTown: string | null;
    totalOpportunities: number;
    filteredCount: number;
    sortedByDistance: boolean;
    distanceRange?: {
      shortest: { distanceMiles: number; opportunityTitle: string } | null;
      longest: { distanceMiles: number; opportunityTitle: string } | null;
    };
  };
}

/**
 * Enhanced search function that supports distance-based sorting
 * @param opportunities Array of opportunities with coordinates
 * @param searchQuery Text search query
 * @param selectedTown User's town for distance calculation
 * @param selectedCategories Array of selected category filters
 * @param selectedAgeGroups Array of selected age group filters
 * @param maxDistance Maximum distance in miles (optional)
 * @returns Promise with search results and metadata
 */
export async function enhancedSearch(
  opportunities: any[],
  searchQuery: string = '',
  selectedTown: string | null = null,
  selectedCategories: string[] = [],
  selectedAgeGroups: string[] = [],
  maxDistance?: number
): Promise<SearchResult> {
  console.log(`[EnhancedSearch] Starting search with query: "${searchQuery}", town: "${selectedTown}"`);
  
  let filteredOpportunities = [...opportunities];
  let userLocation: LocationData | null = null;
  let sortedByDistance = false;
  
  // Step 1: Get user location if town is provided
  if (selectedTown && selectedTown.trim()) {
    console.log(`[EnhancedSearch] Geocoding user location: ${selectedTown}`);
    userLocation = await getUserLocationFromTown(selectedTown.trim());
    
    if (userLocation) {
      console.log(`[EnhancedSearch] User location found: ${userLocation.lat.toFixed(3)}, ${userLocation.lon.toFixed(3)}`);
    } else {
      console.warn(`[EnhancedSearch] Could not geocode town: ${selectedTown}`);
    }
  }
  
  // Step 2: Apply text search filter
  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase().trim();
    filteredOpportunities = filteredOpportunities.filter(opportunity => {
      return (
        opportunity.title?.toLowerCase().includes(query) ||
        opportunity.address?.toLowerCase().includes(query) ||
        opportunity.categories?.some((cat: string) => cat.toLowerCase().includes(query)) ||
        opportunity.age?.toLowerCase().includes(query)
      );
    });
    console.log(`[EnhancedSearch] Text filter applied: ${filteredOpportunities.length} opportunities match "${searchQuery}"`);
  }
  
  // Step 3: Apply category filters
  if (selectedCategories.length > 0) {
    filteredOpportunities = filteredOpportunities.filter(opportunity => {
      return opportunity.categories?.some((cat: string) => 
        selectedCategories.includes(cat)
      );
    });
    console.log(`[EnhancedSearch] Category filter applied: ${filteredOpportunities.length} opportunities match categories`);
  }
  
  // Step 4: Apply age group filters
  if (selectedAgeGroups.length > 0) {
    filteredOpportunities = filteredOpportunities.filter(opportunity => {
      const oppAge = opportunity.age?.toLowerCase() || '';
      return selectedAgeGroups.some(ageGroup => {
        const age = ageGroup.toLowerCase();
        return oppAge.includes(age) || 
               (age.includes('teen') && oppAge.includes('teen')) ||
               (age.includes('adult') && oppAge.includes('adult')) ||
               (age.includes('senior') && oppAge.includes('senior'));
      });
    });
    console.log(`[EnhancedSearch] Age filter applied: ${filteredOpportunities.length} opportunities match age groups`);
  }
  
  // Step 5: Calculate distances and sort by distance if user location is available
  let opportunitiesWithDistance: OpportunityWithDistance[] = [];
  let distanceRange: { shortest: any; longest: any } | undefined;
  
  if (userLocation) {
    console.log(`[EnhancedSearch] Calculating distances and sorting by distance`);
    
    // Apply distance filter if specified
    if (maxDistance) {
      filteredOpportunities = filteredOpportunities.filter(opportunity => {
        if (!opportunity.lat || !opportunity.lon) return false;
        
        const distanceKm = haversineDistance(
          userLocation!.lat,
          userLocation!.lon,
          opportunity.lat,
          opportunity.lon
        );
        const distanceMiles = distanceKm * 0.621371;
        return distanceMiles <= maxDistance;
      });
      console.log(`[EnhancedSearch] Distance filter applied (${maxDistance} mi): ${filteredOpportunities.length} opportunities within range`);
    }
    
    // Calculate distances and sort
    opportunitiesWithDistance = calculateDistancesToOpportunities(userLocation, filteredOpportunities);
    sortedByDistance = true;
    
    // Get distance range for metadata
    const range = getDistanceRange(userLocation, filteredOpportunities);
    if (range.shortest && range.longest) {
      distanceRange = {
        shortest: {
          distanceMiles: range.shortest.distanceMiles,
          opportunityTitle: range.shortest.opportunity.title
        },
        longest: {
          distanceMiles: range.longest.distanceMiles,
          opportunityTitle: range.longest.opportunity.title
        }
      };
    }
  } else {
    // No distance sorting, just add empty distance fields
    opportunitiesWithDistance = filteredOpportunities.map(opp => ({
      ...opp,
      distance: undefined,
      distanceMiles: undefined
    }));
  }
  
  const searchResult: SearchResult = {
    opportunities: opportunitiesWithDistance,
    searchMetadata: {
      userLocation,
      userTown: selectedTown,
      totalOpportunities: opportunities.length,
      filteredCount: opportunitiesWithDistance.length,
      sortedByDistance,
      distanceRange
    }
  };
  
  console.log(`[EnhancedSearch] Search complete: ${searchResult.searchMetadata.filteredCount} results, sorted by distance: ${sortedByDistance}`);
  
  return searchResult;
}

/**
 * Helper function to get search result summary for display
 * @param searchResult Search result object
 * @returns Human-readable summary string
 */
export function getSearchResultSummary(searchResult: SearchResult): string {
  const { searchMetadata } = searchResult;
  
  let summary = `Found ${searchMetadata.filteredCount} of ${searchMetadata.totalOpportunities} opportunities`;
  
  if (searchMetadata.userTown) {
    summary += ` near ${searchMetadata.userTown}`;
  }
  
  if (searchMetadata.sortedByDistance && searchMetadata.distanceRange) {
    const { shortest, longest } = searchMetadata.distanceRange;
    if (shortest && longest) {
      summary += ` (${formatDistance(shortest.distanceMiles)} - ${formatDistance(longest.distanceMiles)})`;
    }
  }
  
  return summary;
}

