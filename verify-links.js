const fs = require('fs');
const https = require('https');
const http = require('http');
const { URL } = require('url');

// Read the opportunities JSON file
const opportunitiesPath = './MobileApp/src/data/opportunities_with_coords.json';
let opportunities;

try {
  const data = fs.readFileSync(opportunitiesPath, 'utf8');
  opportunities = JSON.parse(data);
  console.log(`✅ Loaded ${opportunities.length} opportunities to check`);
} catch (error) {
  console.error('❌ Error reading opportunities file:', error.message);
  process.exit(1);
}

// Function to check if a URL is accessible
function checkUrl(url, timeout = 10000) {
  return new Promise((resolve) => {
    try {
      const parsedUrl = new URL(url);
      const client = parsedUrl.protocol === 'https:' ? https : http;
      
      const request = client.request({
        hostname: parsedUrl.hostname,
        port: parsedUrl.port,
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'HEAD', // Use HEAD to avoid downloading full content
        timeout: timeout,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      }, (response) => {
        const statusCode = response.statusCode;
        if (statusCode >= 200 && statusCode < 400) {
          resolve({ success: true, status: statusCode, redirect: response.headers.location });
        } else {
          resolve({ success: false, status: statusCode, error: `HTTP ${statusCode}` });
        }
      });

      request.on('error', (error) => {
        resolve({ success: false, status: 0, error: error.message });
      });

      request.on('timeout', () => {
        request.destroy();
        resolve({ success: false, status: 0, error: 'Request timeout' });
      });

      request.setTimeout(timeout);
      request.end();
    } catch (error) {
      resolve({ success: false, status: 0, error: `Invalid URL: ${error.message}` });
    }
  });
}

// Function to add delay between requests
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Main verification function
async function verifyAllLinks() {
  console.log('\n🔍 Starting link verification...\n');
  
  const results = {
    working: [],
    broken: [],
    redirected: [],
    noWebsite: []
  };
  
  let processed = 0;
  const total = opportunities.length;
  
  for (const opportunity of opportunities) {
    processed++;
    const progress = `[${processed}/${total}]`;
    
    // Skip if no website
    if (!opportunity.website || 
        opportunity.website.toLowerCase().includes('contact') || 
        opportunity.website.toLowerCase() === 'n/a' ||
        opportunity.website.toLowerCase() === 'none') {
      console.log(`${progress} ⚠️  No website: ${opportunity.title}`);
      results.noWebsite.push({
        title: opportunity.title,
        website: opportunity.website || 'None provided'
      });
      continue;
    }
    
    console.log(`${progress} Checking: ${opportunity.title}`);
    console.log(`          URL: ${opportunity.website}`);
    
    const result = await checkUrl(opportunity.website);
    
    if (result.success) {
      if (result.redirect) {
        console.log(`          ✅ Working (redirected to: ${result.redirect})`);
        results.redirected.push({
          title: opportunity.title,
          original: opportunity.website,
          redirected: result.redirect,
          status: result.status
        });
      } else {
        console.log(`          ✅ Working (${result.status})`);
        results.working.push({
          title: opportunity.title,
          website: opportunity.website,
          status: result.status
        });
      }
    } else {
      console.log(`          ❌ Broken: ${result.error}`);
      results.broken.push({
        title: opportunity.title,
        website: opportunity.website,
        error: result.error,
        status: result.status
      });
    }
    
    // Add small delay to avoid overwhelming servers
    await delay(500);
  }
  
  return results;
}

// Generate report
function generateReport(results) {
  console.log('\n' + '='.repeat(60));
  console.log('📊 LINK VERIFICATION REPORT');
  console.log('='.repeat(60));
  
  console.log(`\n✅ Working Links: ${results.working.length}`);
  console.log(`🔄 Redirected Links: ${results.redirected.length}`);
  console.log(`❌ Broken Links: ${results.broken.length}`);
  console.log(`⚠️  No Website: ${results.noWebsite.length}`);
  console.log(`📊 Total Checked: ${results.working.length + results.redirected.length + results.broken.length + results.noWebsite.length}`);
  
  // Broken links details
  if (results.broken.length > 0) {
    console.log('\n❌ BROKEN LINKS:');
    console.log('-'.repeat(40));
    results.broken.forEach((item, index) => {
      console.log(`${index + 1}. ${item.title}`);
      console.log(`   URL: ${item.website}`);
      console.log(`   Error: ${item.error}`);
      console.log('');
    });
  }
  
  // Redirected links details
  if (results.redirected.length > 0) {
    console.log('\n🔄 REDIRECTED LINKS:');
    console.log('-'.repeat(40));
    results.redirected.forEach((item, index) => {
      console.log(`${index + 1}. ${item.title}`);
      console.log(`   Original: ${item.original}`);
      console.log(`   Redirected to: ${item.redirected}`);
      console.log('');
    });
  }
  
  // No website entries
  if (results.noWebsite.length > 0) {
    console.log('\n⚠️  NO WEBSITE PROVIDED:');
    console.log('-'.repeat(40));
    results.noWebsite.forEach((item, index) => {
      console.log(`${index + 1}. ${item.title} - ${item.website}`);
    });
  }
  
  // Save detailed report to file
  const reportData = {
    timestamp: new Date().toISOString(),
    summary: {
      working: results.working.length,
      redirected: results.redirected.length,
      broken: results.broken.length,
      noWebsite: results.noWebsite.length,
      total: results.working.length + results.redirected.length + results.broken.length + results.noWebsite.length
    },
    details: results
  };
  
  try {
    fs.writeFileSync('./link-verification-report.json', JSON.stringify(reportData, null, 2));
    console.log('\n💾 Detailed report saved to: link-verification-report.json');
  } catch (error) {
    console.error('❌ Error saving report:', error.message);
  }
}

// Run the verification
async function main() {
  try {
    const results = await verifyAllLinks();
    generateReport(results);
    
    // Summary
    console.log('\n🎉 Link verification completed!');
    if (results.broken.length > 0) {
      console.log(`⚠️  Found ${results.broken.length} broken links that need attention.`);
    } else {
      console.log('✅ All links are working properly!');
    }
  } catch (error) {
    console.error('❌ Error during verification:', error.message);
    process.exit(1);
  }
}

// Start the process
console.log('🚀 Starting automated link verification...');
main();