const fs = require('fs');
const path = require('path');

// Read the opportunities data
const dataPath = path.join(__dirname, 'MobileApp', 'src', 'data', 'opportunities_with_coords.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

console.log('=== DATA QUALITY ANALYSIS ===\n');
console.log('Total opportunities:', data.length);
console.log('Sample entry structure:');
console.log(JSON.stringify(data[0], null, 2));

// Check for duplicates
const titles = data.map(d => d.title);
const uniqueTitles = new Set(titles);
console.log('\n=== DUPLICATE ANALYSIS ===');
console.log('Total titles:', titles.length);
console.log('Unique titles:', uniqueTitles.size);
console.log('Duplicates found:', titles.length - uniqueTitles.size);

// Find and show duplicates
const duplicateTitles = [];
const titleCounts = {};
titles.forEach(title => {
  titleCounts[title] = (titleCounts[title] || 0) + 1;
});

Object.entries(titleCounts).forEach(([title, count]) => {
  if (count > 1) {
    duplicateTitles.push({ title, count });
  }
});

if (duplicateTitles.length > 0) {
  console.log('\nDuplicate titles:');
  duplicateTitles.forEach(dup => {
    console.log(`- "${dup.title}" appears ${dup.count} times`);
  });
}

// Check for missing required fields
let missingFields = {
  title: 0,
  address: 0,
  website: 0,
  lat: 0,
  lon: 0,
  categories: 0,
  age: 0,
  contact: 0
};

data.forEach(opp => {
  if (!opp.title) missingFields.title++;
  if (!opp.address) missingFields.address++;
  if (!opp.website) missingFields.website++;
  if (opp.lat === null || opp.lat === undefined) missingFields.lat++;
  if (opp.lon === null || opp.lon === undefined) missingFields.lon++;
  if (!opp.categories || opp.categories.length === 0) missingFields.categories++;
  if (!opp.age) missingFields.age++;
  if (!opp.contact) missingFields.contact++;
});

console.log('\n=== MISSING FIELD ANALYSIS ===');
Object.entries(missingFields).forEach(([field, count]) => {
  const percentage = ((count/data.length)*100).toFixed(1);
  console.log(`${field}: ${count} missing (${percentage}%)`);
});

// Check coordinate validity
console.log('\n=== COORDINATE ANALYSIS ===');
let invalidCoords = 0;
let validCoords = 0;
let coordRanges = {
  latMin: 999, latMax: -999,
  lonMin: 999, lonMax: -999
};

data.forEach(opp => {
  if (opp.lat !== null && opp.lon !== null && 
      typeof opp.lat === 'number' && typeof opp.lon === 'number' &&
      !isNaN(opp.lat) && !isNaN(opp.lon)) {
    validCoords++;
    if (opp.lat < coordRanges.latMin) coordRanges.latMin = opp.lat;
    if (opp.lat > coordRanges.latMax) coordRanges.latMax = opp.lat;
    if (opp.lon < coordRanges.lonMin) coordRanges.lonMin = opp.lon;
    if (opp.lon > coordRanges.lonMax) coordRanges.lonMax = opp.lon;
  } else {
    invalidCoords++;
  }
});

console.log(`Valid coordinates: ${validCoords} (${((validCoords/data.length)*100).toFixed(1)}%)`);
console.log(`Invalid coordinates: ${invalidCoords} (${((invalidCoords/data.length)*100).toFixed(1)}%)`);
console.log(`Coordinate ranges:`);
console.log(`  Latitude: ${coordRanges.latMin.toFixed(4)} to ${coordRanges.latMax.toFixed(4)}`);
console.log(`  Longitude: ${coordRanges.lonMin.toFixed(4)} to ${coordRanges.lonMax.toFixed(4)}`);

// New Jersey coordinate bounds check
const NJ_BOUNDS = {
  latMin: 38.9, latMax: 41.4,
  lonMin: -75.6, lonMax: -73.9
};

let outsideNJ = 0;
data.forEach(opp => {
  if (opp.lat !== null && opp.lon !== null) {
    if (opp.lat < NJ_BOUNDS.latMin || opp.lat > NJ_BOUNDS.latMax ||
        opp.lon < NJ_BOUNDS.lonMin || opp.lon > NJ_BOUNDS.lonMax) {
      outsideNJ++;
      console.log(`Outside NJ bounds: ${opp.title} (${opp.lat}, ${opp.lon})`);
    }
  }
});

console.log(`\nOpportunities outside NJ bounds: ${outsideNJ}`);

// Category analysis
console.log('\n=== CATEGORY ANALYSIS ===');
const allCategories = [];
data.forEach(opp => {
  if (opp.categories) {
    allCategories.push(...opp.categories);
  }
});

const categoryCounts = {};
allCategories.forEach(cat => {
  categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
});

console.log('Category distribution:');
Object.entries(categoryCounts)
  .sort((a, b) => b[1] - a[1])
  .forEach(([cat, count]) => {
    console.log(`  ${cat}: ${count}`);
  });