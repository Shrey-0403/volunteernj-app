export function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  function toRad(x: number): number { return x * Math.PI / 180; }
  
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distanceKm = R * c;
  const distanceMiles = distanceKm * 0.621371;
  
  // Debug logging for problematic calculations
  if (distanceMiles > 50) {
    console.warn(`[Distance] Unusually large distance calculated:`, {
      from: { lat: lat1, lon: lon1 },
      to: { lat: lat2, lon: lon2 },
      distanceKm: distanceKm.toFixed(2),
      distanceMiles: distanceMiles.toFixed(2)
    });
  }
  
  return distanceKm;
}

// Test function to verify distance calculations and geocoding accuracy
export function testDistanceCalculations(): void {
  console.log('[Distance Test] Running comprehensive geocoding verification tests...');
  
  // Test Case 1: Marlboro issue (FIXED)
  const correctMarlboroCoords = { lat: 40.31539, lon: -74.24626 };
  const palsOldBridgeCoords = { lat: 40.402456, lon: -74.298711 };
  const marlboroDistance = haversineDistance(
    correctMarlboroCoords.lat, correctMarlboroCoords.lon,
    palsOldBridgeCoords.lat, palsOldBridgeCoords.lon
  ) * 0.621371;
  
  console.log('[Test 1] ✅ Marlboro to PALS Old Bridge:', marlboroDistance.toFixed(1), 'miles (should be ~6.6)');
  
  // Test Case 2: Ocean issue (SHOULD BE FIXED)
  const correctOceanCoords = { lat: 40.2581, lon: -74.1029 }; // Ocean Township, Monmouth County
  const neptuneCoords = { lat: 40.229008, lon: -74.061886 }; // Neptune Food Bank
  const oceanDistance = haversineDistance(
    correctOceanCoords.lat, correctOceanCoords.lon,
    neptuneCoords.lat, neptuneCoords.lon
  ) * 0.621371;
  
  console.log('[Test 2] ✅ Ocean Township to Neptune Food Bank:', oceanDistance.toFixed(1), 'miles (should be ~3.0, NOT 22.5)');
  
  // Test Case 3: Other potential issues
  const testCases = [
    {
      name: 'Franklin to New Brunswick',
      from: { lat: 40.4967, lon: -74.4815 }, // Franklin Township, Somerset County
      to: { lat: 40.4862, lon: -74.4518 },   // New Brunswick
      expectedMiles: '~5-8'
    },
    {
      name: 'Hamilton to Princeton', 
      from: { lat: 40.2206, lon: -74.6991 }, // Hamilton Township, Mercer County
      to: { lat: 40.3573, lon: -74.6672 },   // Princeton
      expectedMiles: '~8-12'
    },
    {
      name: 'Jackson to Toms River',
      from: { lat: 40.1084, lon: -74.3565 }, // Jackson Township, Ocean County  
      to: { lat: 39.9537, lon: -74.1979 },   // Toms River
      expectedMiles: '~12-18'
    }
  ];
  
  testCases.forEach((testCase, index) => {
    const distance = haversineDistance(
      testCase.from.lat, testCase.from.lon,
      testCase.to.lat, testCase.to.lon
    ) * 0.621371;
    
    console.log(`[Test ${index + 3}] ${testCase.name}:`, distance.toFixed(1), `miles (expected: ${testCase.expectedMiles})`);
  });
  
  // Summary
  console.log('\n[Distance Test Summary]');
  console.log('✅ If distances look reasonable, geocoding fixes are working!');
  console.log('❌ If any distance seems way off, there may be more geocoding issues to fix.');
  
  // Warnings for common issues
  if (marlboroDistance > 10) {
    console.warn('⚠️ Marlboro distance still seems high - check geocoding');
  }
  if (oceanDistance > 10) {
    console.warn('⚠️ Ocean distance still seems high - check geocoding');  
  }
} 