const LOCATIONIQ_API_KEY = process.env.EXPO_PUBLIC_LOCATIONIQ_API_KEY ?? '';

// Rate limiting helper
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Fetch with timeout helper
const fetchWithTimeout = async (url: string, timeoutMs: number = 20000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  
  try {
    const response = await fetch(url, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
};

export interface GeocodeResult {
  lat: number;
  lon: number;
  display_name: string;
}

// Major NJ counties ordered by population and importance
const MAJOR_NJ_COUNTIES = [
  'Bergen County', 'Middlesex County', 'Essex County', 'Hudson County',
  'Monmouth County', 'Ocean County', 'Union County', 'Passaic County',
  'Morris County', 'Somerset County', 'Camden County', 'Burlington County',
  'Mercer County', 'Gloucester County', 'Atlantic County', 'Cumberland County'
];

// Known problematic towns that need special handling
const TOWN_SPECIAL_CASES = {
  'Marlboro': {
    preferredCounty: 'Monmouth County',
    alternativeQueries: [
      'Marlboro Township, Monmouth County, New Jersey',
      'Marlboro Township, New Jersey',
      'Marlboro, Monmouth County, NJ'
    ]
  },
  'Franklin': {
    preferredCounty: 'Somerset County', // Most populous Franklin Township
    alternativeQueries: [
      'Franklin Township, Somerset County, New Jersey',
      'Franklin Township, NJ',
      'Franklin, Somerset County, NJ'
    ]
  },
  'Hamilton': {
    preferredCounty: 'Mercer County', // Most populous Hamilton Township
    alternativeQueries: [
      'Hamilton Township, Mercer County, New Jersey',
      'Hamilton, Mercer County, NJ',
      'Hamilton Township, NJ'
    ]
  },
  'Ocean': {
    preferredCounty: 'Monmouth County', // Ocean Township is most commonly referenced
    alternativeQueries: [
      'Ocean Township, Monmouth County, New Jersey',
      'Ocean Township, New Jersey',
      'Ocean, Monmouth County, NJ'
    ]
  },
  'Washington': {
    preferredCounty: 'Morris County', // Washington Township, Morris County
    alternativeQueries: [
      'Washington Township, Morris County, New Jersey',
      'Washington, Morris County, NJ',
      'Washington Township, NJ'
    ]
  },
  'Union': {
    preferredCounty: 'Union County', // Union Township in Union County
    alternativeQueries: [
      'Union Township, Union County, New Jersey',
      'Union, Union County, NJ',
      'Union City, NJ' // Also handle Union City
    ]
  },
  'Monroe': {
    preferredCounty: 'Middlesex County', // Monroe Township, Middlesex is largest
    alternativeQueries: [
      'Monroe Township, Middlesex County, New Jersey',
      'Monroe, Middlesex County, NJ',
      'Monroe Township, NJ'
    ]
  },
  'Howell': {
    preferredCounty: 'Monmouth County',
    alternativeQueries: [
      'Howell Township, Monmouth County, New Jersey',
      'Howell, Monmouth County, NJ'
    ]
  },
  'Jackson': {
    preferredCounty: 'Ocean County', // Jackson Township, Ocean County
    alternativeQueries: [
      'Jackson Township, Ocean County, New Jersey',
      'Jackson Township, Ocean County, NJ',
      'Jackson Township, NJ 08527',
      'Jackson, Ocean County, New Jersey'
    ]
  },
  'Manchester': {
    preferredCounty: 'Ocean County', // Manchester Township, Ocean County
    alternativeQueries: [
      'Manchester Township, Ocean County, New Jersey',
      'Manchester, Ocean County, NJ'
    ]
  },
  'Middletown': {
    preferredCounty: 'Monmouth County',
    alternativeQueries: [
      'Middletown Township, Monmouth County, New Jersey',
      'Middletown, Monmouth County, NJ'
    ]
  },
  'Freehold': {
    preferredCounty: 'Monmouth County',
    alternativeQueries: [
      'Freehold Township, Monmouth County, New Jersey',
      'Freehold Borough, Monmouth County, New Jersey',
      'Freehold, Monmouth County, NJ'
    ]
  },
  'Lawrence': {
    preferredCounty: 'Mercer County',
    alternativeQueries: [
      'Lawrence Township, Mercer County, New Jersey',
      'Lawrence, Mercer County, NJ'
    ]
  },
  'Brick': {
    preferredCounty: 'Ocean County',
    alternativeQueries: [
      'Brick Township, Ocean County, New Jersey',
      'Brick, Ocean County, NJ'
    ]
  },
  'Toms River': {
    preferredCounty: 'Ocean County',
    alternativeQueries: [
      'Toms River Township, Ocean County, New Jersey',
      'Toms River, Ocean County, NJ'
    ]
  },
  // Additional towns based on debugging results
  'Neptune': {
    preferredCounty: 'Monmouth County',
    alternativeQueries: [
      'Neptune Township, Monmouth County, New Jersey',
      'Neptune, Monmouth County, NJ'
    ]
  },
  'Somerville': {
    preferredCounty: 'Somerset County',
    alternativeQueries: [
      'Somerville Borough, Somerset County, New Jersey',
      'Somerville, Somerset County, NJ'
    ]
  },
  'Summit': {
    preferredCounty: 'Union County',
    alternativeQueries: [
      'Summit City, Union County, New Jersey',
      'Summit, Union County, NJ'
    ]
  },
  'Montclair': {
    preferredCounty: 'Essex County',
    alternativeQueries: [
      'Montclair Township, Essex County, New Jersey',
      'Montclair, Essex County, NJ'
    ]
  },
  'Edison': {
    preferredCounty: 'Middlesex County',
    alternativeQueries: [
      'Edison Township, Middlesex County, New Jersey',
      'Edison, Middlesex County, NJ'
    ]
  },
  'Jersey City': {
    preferredCounty: 'Hudson County',
    alternativeQueries: [
      'Jersey City, Hudson County, New Jersey'
    ]
  },
  'Trenton': {
    preferredCounty: 'Mercer County',
    alternativeQueries: [
      'Trenton City, Mercer County, New Jersey',
      'Trenton, Mercer County, NJ'
    ]
  },
  'Camden': {
    preferredCounty: 'Camden County',
    alternativeQueries: [
      'Camden City, Camden County, New Jersey',
      'Camden, Camden County, NJ'
    ]
  },
  'South Plainfield': {
    preferredCounty: 'Middlesex County',
    alternativeQueries: [
      'South Plainfield Borough, Middlesex County, New Jersey',
      'South Plainfield, Middlesex County, NJ'
    ]
  },
  'Cherry Hill': {
    preferredCounty: 'Camden County',
    alternativeQueries: [
      'Cherry Hill Township, Camden County, New Jersey',
      'Cherry Hill, Camden County, NJ'
    ]
  },
  'Westfield': {
    preferredCounty: 'Union County',
    alternativeQueries: [
      'Westfield Town, Union County, New Jersey',
      'Westfield, Union County, NJ'
    ]
  },
  'Elizabeth': {
    preferredCounty: 'Union County',
    alternativeQueries: [
      'Elizabeth City, Union County, New Jersey',
      'Elizabeth, Union County, NJ'
    ]
  },
  'Madison': {
    preferredCounty: 'Morris County',
    alternativeQueries: [
      'Madison Borough, Morris County, New Jersey',
      'Madison, Morris County, NJ'
    ]
  },
  'North Branch': {
    preferredCounty: 'Somerset County',
    alternativeQueries: [
      'North Branch, Bridgewater Township, Somerset County, New Jersey',
      'North Branch, Somerset County, NJ'
    ]
  },
  'Eatontown': {
    preferredCounty: 'Monmouth County',
    alternativeQueries: [
      'Eatontown Borough, Monmouth County, New Jersey',
      'Eatontown, Monmouth County, NJ'
    ]
  },
  'Tinton Falls': {
    preferredCounty: 'Monmouth County',
    alternativeQueries: [
      'Tinton Falls Borough, Monmouth County, New Jersey',
      'Tinton Falls, Monmouth County, NJ'
    ]
  },
  'Oakland': {
    preferredCounty: 'Bergen County',
    alternativeQueries: [
      'Oakland Borough, Bergen County, New Jersey',
      'Oakland, Bergen County, NJ'
    ]
  },
  'Woodbridge': {
    preferredCounty: 'Middlesex County',
    alternativeQueries: [
      'Woodbridge Township, Middlesex County, New Jersey',
      'Woodbridge, Middlesex County, NJ'
    ]
  },
  'Livingston': {
    preferredCounty: 'Essex County',
    alternativeQueries: [
      'Livingston Township, Essex County, New Jersey',
      'Livingston, Essex County, NJ'
    ]
  },
  'Highlands': {
    preferredCounty: 'Monmouth County',
    alternativeQueries: [
      'Highlands Borough, Monmouth County, New Jersey',
      'Highlands, Monmouth County, NJ'
    ]
  },
  'North Brunswick': {
    preferredCounty: 'Middlesex County',
    alternativeQueries: [
      'North Brunswick Township, Middlesex County, New Jersey',
      'North Brunswick, Middlesex County, NJ'
    ]
  },
  'Stillwater': {
    preferredCounty: 'Sussex County',
    alternativeQueries: [
      'Stillwater Township, Sussex County, New Jersey',
      'Stillwater, Sussex County, NJ'
    ]
  },
  'Montvale': {
    preferredCounty: 'Bergen County',
    alternativeQueries: [
      'Montvale Borough, Bergen County, New Jersey',
      'Montvale, Bergen County, NJ'
    ]
  },
  'Southampton': {
    preferredCounty: 'Burlington County',
    alternativeQueries: [
      'Southampton Township, Burlington County, New Jersey',
      'Southampton, Burlington County, NJ'
    ]
  },
  'Scotch Plains': {
    preferredCounty: 'Union County',
    alternativeQueries: [
      'Scotch Plains Township, Union County, New Jersey',
      'Scotch Plains, Union County, NJ'
    ]
  },
  'Colts Neck': {
    preferredCounty: 'Monmouth County',
    alternativeQueries: [
      'Colts Neck Township, Monmouth County, New Jersey',
      'Colts Neck, Monmouth County, NJ'
    ]
  },
  'Whippany': {
    preferredCounty: 'Morris County',
    alternativeQueries: [
      'Whippany, Hanover Township, Morris County, New Jersey',
      'Whippany, Morris County, NJ'
    ]
  },
  'Randolph': {
    preferredCounty: 'Morris County',
    alternativeQueries: [
      'Randolph Township, Morris County, New Jersey',
      'Randolph, Morris County, NJ'
    ]
  },
  'Chatham': {
    preferredCounty: 'Morris County',
    alternativeQueries: [
      'Chatham Borough, Morris County, New Jersey',
      'Chatham Township, Morris County, New Jersey',
      'Chatham, Morris County, NJ'
    ]
  },
  'Westampton': {
    preferredCounty: 'Burlington County',
    alternativeQueries: [
      'Westampton Township, Burlington County, New Jersey',
      'Westampton, Burlington County, NJ'
    ]
  },
  'Marlton': {
    preferredCounty: 'Burlington County',
    alternativeQueries: [
      'Marlton, Evesham Township, Burlington County, New Jersey',
      'Marlton, Burlington County, NJ'
    ]
  },
  'Old Bridge': {
    preferredCounty: 'Middlesex County',
    alternativeQueries: [
      'Old Bridge Township, Middlesex County, New Jersey',
      'Old Bridge, Middlesex County, NJ'
    ]
  },
  'Hoboken': {
    preferredCounty: 'Hudson County',
    alternativeQueries: [
      'Hoboken City, Hudson County, New Jersey',
      'Hoboken, Hudson County, NJ'
    ]
  }
};

function scoreResult(result: any, townName: string): number {
  let score = 0;
  
  if (!result.address) return score;
  
  const county = result.address.county;
  const state = result.address.state;
  const displayName = result.display_name || '';
  
  // Must be in New Jersey
  if (state !== 'New Jersey' && state !== 'NJ') return -1000;
  
  // Heavily penalize county-level results when looking for municipalities
  if (displayName.includes('County') && !displayName.includes('Township') && !displayName.includes('Borough')) {
    score -= 500; // Heavy penalty for county-level results
  }
  
  // Special handling for known problematic towns
  const specialCase = TOWN_SPECIAL_CASES[townName];
  if (specialCase && county === specialCase.preferredCounty) {
    score += 1000; // Very high priority for correct county
  }
  
  // Prefer major counties for general searches
  const countyIndex = MAJOR_NJ_COUNTIES.indexOf(county);
  if (countyIndex >= 0) {
    score += (MAJOR_NJ_COUNTIES.length - countyIndex) * 10;
  }
  
  // Strongly prefer municipal-level results (Township, Borough, City)
  if (displayName.includes('Township')) {
    score += 100; // High preference for townships
  } else if (displayName.includes('Borough')) {
    score += 90;  // High preference for boroughs
  } else if (displayName.includes('City')) {
    score += 80;  // High preference for cities
  }
  
  // Prefer results that match the town name exactly in address fields
  if (result.address.city === townName || result.address.town === townName) {
    score += 50;
  }
  
  // Additional preference for exact township name matches
  if (displayName.includes(`${townName} Township`)) {
    score += 75;
  }
  
  // Penalty for vague or generic location names
  if (displayName.includes('Unincorporated') || displayName.includes('Census Designated Place')) {
    score -= 50;
  }
  
  return score;
}

export async function geocodeTown(town: string): Promise<GeocodeResult | null> {
  console.log(`[Geocoding] Starting geocode for: "${town}"`);
  
  const specialCase = TOWN_SPECIAL_CASES[town];
  
  // If this town has special cases, try those first with high priority
  if (specialCase) {
    console.log(`[Geocoding] Using special case handling for: "${town}"`);
    
    for (const specialQuery of specialCase.alternativeQueries) {
      try {
        const url = `https://us1.locationiq.com/v1/search?key=${LOCATIONIQ_API_KEY}&q=${encodeURIComponent(specialQuery)}&format=json&limit=3&countrycodes=us&addressdetails=1`;
        
        console.log(`[Geocoding] Trying special query: "${specialQuery}"`);
        
        const response = await fetchWithTimeout(url, 10000);
        
        if (response.status === 429) {
          console.log(`[Geocoding] Rate limited on special query, waiting 1s...`);
          await delay(1000);
          continue;
        }
        
        if (!response.ok) {
          continue;
        }
        
        const data = await response.json();
        
        if (Array.isArray(data) && data.length > 0) {
          // Check for results in the preferred county
          const preferredResults = data.filter(result => 
            result.address?.county === specialCase.preferredCounty &&
            (result.address?.state === 'New Jersey' || result.address?.state === 'NJ')
          );
          
          if (preferredResults.length > 0) {
            const bestResult = preferredResults[0];
            const result = {
              lat: parseFloat(bestResult.lat),
              lon: parseFloat(bestResult.lon),
              display_name: bestResult.display_name,
            };
            
            console.log(`[Geocoding] ✅ Found special case result for "${town}" in ${specialCase.preferredCounty}:`, result);
            
            // Validate coordinates are within reasonable NJ bounds
            if (result.lat >= 38.9 && result.lat <= 41.4 && 
                result.lon >= -75.6 && result.lon <= -73.9) {
              return result;
            }
          }
        }
      } catch (error) {
        if (error.name === 'AbortError') {
          console.log(`[Geocoding] Request timed out for special query "${specialQuery}"`);
        } else {
          console.error(`[Geocoding] Error with special query "${specialQuery}":`, error);
        }
      }
      
      // Small delay between requests to avoid rate limiting
      await delay(200);
    }
    
    console.log(`[Geocoding] No suitable special case results found for "${town}", falling back to general search...`);
  }
  
  // Fallback to general queries - prioritize Township/Borough for ambiguous names
  const queries = [
    `${town} Township, New Jersey, USA`,
    `${town} Borough, New Jersey, USA`,
    `${town}, New Jersey, USA`,
    `${town}, NJ, USA`,
  ];
  
  let allResults: any[] = [];
  
  for (const query of queries) {
    try {
      const url = `https://us1.locationiq.com/v1/search?key=${LOCATIONIQ_API_KEY}&q=${encodeURIComponent(query)}&format=json&limit=5&countrycodes=us&addressdetails=1`;
      
      console.log(`[Geocoding] Trying query: "${query}"`);
      
      const response = await fetchWithTimeout(url, 10000);
      
      if (response.status === 429) {
        console.log(`[Geocoding] Rate limited, waiting 1s before continuing...`);
        await delay(1000);
        continue;
      }
      
      if (!response.ok) {
        continue;
      }
      
      const data = await response.json();
      
      if (Array.isArray(data) && data.length > 0) {
        allResults.push(...data);
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log(`[Geocoding] Request timed out for query "${query}"`);
      } else {
        console.error(`[Geocoding] Error with query "${query}":`, error);
      }
    }
    
    // Small delay between requests to avoid rate limiting
    await delay(200);
  }
  
  if (allResults.length === 0) {
    console.error(`[Geocoding] No results found for: "${town}"`);
    return null;
  }
  
  // Score and sort all results
  const scoredResults = allResults
    .map(result => ({
      ...result,
      score: scoreResult(result, town)
    }))
    .filter(result => result.score > -1000) // Remove invalid results
    .sort((a, b) => b.score - a.score); // Sort by score descending
  
  if (scoredResults.length === 0) {
    console.error(`[Geocoding] No valid NJ results for: "${town}"`);
    return null;
  }
  
  const bestResult = scoredResults[0];
  
  const result = {
    lat: parseFloat(bestResult.lat),
    lon: parseFloat(bestResult.lon),
    display_name: bestResult.display_name,
  };
  
  console.log(`[Geocoding] Best result for "${town}" (score: ${bestResult.score}):`, result);
  console.log(`[Geocoding] County: ${bestResult.address?.county || 'Unknown'}`);
  
  // Validate coordinates are within reasonable NJ bounds
  if (result.lat >= 38.9 && result.lat <= 41.4 && 
      result.lon >= -75.6 && result.lon <= -73.9) {
    return result;
  } else {
    console.warn(`[Geocoding] Best result outside NJ bounds:`, result);
    return null;
  }
}

// Test function to validate geocoding fixes
export async function testGeocodingAccuracy(): Promise<void> {
  console.log('[Geocoding Test] Testing accuracy of problematic town names...');
  
  const testTowns = [
    { name: 'Marlboro', expectedCounty: 'Monmouth County', expectedLat: 40.315, expectedLon: -74.246 },
    { name: 'Ocean', expectedCounty: 'Monmouth County', expectedLat: 40.258, expectedLon: -74.103 },
    { name: 'Franklin', expectedCounty: 'Somerset County', expectedLat: 40.497, expectedLon: -74.481 },
    { name: 'Hamilton', expectedCounty: 'Mercer County', expectedLat: 40.221, expectedLon: -74.699 },
    { name: 'Jackson', expectedCounty: 'Ocean County', expectedLat: 40.108, expectedLon: -74.357 }
  ];
  
  for (const testTown of testTowns) {
    try {
      console.log(`\n[Testing] ${testTown.name}...`);
      const result = await geocodeTown(testTown.name);
      
      if (result) {
        const latDiff = Math.abs(result.lat - testTown.expectedLat);
        const lonDiff = Math.abs(result.lon - testTown.expectedLon);
        
        if (latDiff < 0.1 && lonDiff < 0.1) {
          console.log(`✅ ${testTown.name}: Geocoding looks accurate!`);
        } else {
          console.warn(`⚠️ ${testTown.name}: Coordinates may be off by ${latDiff.toFixed(3)}, ${lonDiff.toFixed(3)}`);
        }
      } else {
        console.error(`❌ ${testTown.name}: Failed to geocode!`);
      }
    } catch (error) {
      console.error(`❌ ${testTown.name}: Error during geocoding:`, error);
    }
  }
  
  console.log('\n[Geocoding Test] Complete! Check above for any issues.');
} 
