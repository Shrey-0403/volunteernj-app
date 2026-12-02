/**
 * Link Verification System for Volunteer Opportunities
 * 
 * This utility provides functions to verify and validate website links
 * in the volunteer opportunities database for ongoing maintenance.
 */

import rawOpportunities from '../data/opportunities_with_coords.json';

export interface LinkCheckResult {
  title: string;
  website: string;
  status: 'working' | 'broken' | 'redirect' | 'timeout' | 'error';
  statusCode?: number;
  responseTime?: number;
  redirectUrl?: string;
  errorMessage?: string;
  lastChecked: Date;
}

export interface VerificationSummary {
  totalLinks: number;
  workingLinks: number;
  brokenLinks: number;
  redirectLinks: number;
  timeoutLinks: number;
  errorLinks: number;
  results: LinkCheckResult[];
}

/**
 * Check if a URL is accessible and working
 */
export const checkSingleLink = async (url: string, timeout: number = 10000): Promise<Omit<LinkCheckResult, 'title' | 'lastChecked'>> => {
  const startTime = Date.now();
  
  try {
    // Create a timeout promise
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Timeout')), timeout);
    });

    // Create the fetch promise
    const fetchPromise = fetch(url, {
      method: 'HEAD', // Use HEAD to minimize data transfer
      headers: {
        'User-Agent': 'VolunteerNJ-LinkChecker/1.0'
      }
    });

    // Race between fetch and timeout
    const response = await Promise.race([fetchPromise, timeoutPromise]);
    const responseTime = Date.now() - startTime;

    if (response.ok) {
      return {
        website: url,
        status: 'working',
        statusCode: response.status,
        responseTime
      };
    } else if (response.status >= 300 && response.status < 400) {
      // Handle redirects
      const redirectUrl = response.headers.get('location');
      return {
        website: url,
        status: 'redirect',
        statusCode: response.status,
        responseTime,
        redirectUrl: redirectUrl || undefined
      };
    } else {
      return {
        website: url,
        status: 'broken',
        statusCode: response.status,
        responseTime
      };
    }
  } catch (error: any) {
    const responseTime = Date.now() - startTime;
    
    if (error.message === 'Timeout') {
      return {
        website: url,
        status: 'timeout',
        responseTime,
        errorMessage: 'Request timed out'
      };
    }
    
    return {
      website: url,
      status: 'error',
      responseTime,
      errorMessage: error.message || 'Unknown error'
    };
  }
};

/**
 * Verify all links in the opportunities database
 */
export const verifyAllLinks = async (
  concurrency: number = 5,
  timeout: number = 10000,
  onProgress?: (completed: number, total: number, currentUrl: string) => void
): Promise<VerificationSummary> => {
  const opportunities = rawOpportunities.filter((opp: any) => opp.website);
  const results: LinkCheckResult[] = [];
  
  console.log(`Starting verification of ${opportunities.length} links...`);
  
  // Process links in batches to control concurrency
  for (let i = 0; i < opportunities.length; i += concurrency) {
    const batch = opportunities.slice(i, i + concurrency);
    
    const batchPromises = batch.map(async (opp: any) => {
      if (onProgress) {
        onProgress(i + batch.indexOf(opp), opportunities.length, opp.website);
      }
      
      const linkResult = await checkSingleLink(opp.website, timeout);
      const fullResult: LinkCheckResult = {
        title: opp.title,
        lastChecked: new Date(),
        ...linkResult
      };
      
      console.log(`✓ Checked: ${opp.title} - ${linkResult.status}`);
      return fullResult;
    });
    
    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);
  }
  
  // Generate summary
  const summary: VerificationSummary = {
    totalLinks: results.length,
    workingLinks: results.filter(r => r.status === 'working').length,
    brokenLinks: results.filter(r => r.status === 'broken').length,
    redirectLinks: results.filter(r => r.status === 'redirect').length,
    timeoutLinks: results.filter(r => r.status === 'timeout').length,
    errorLinks: results.filter(r => r.status === 'error').length,
    results
  };
  
  console.log('Link verification complete:', summary);
  return summary;
};

/**
 * Get organizations with broken or problematic links
 */
export const getBrokenLinks = (verificationResults: VerificationSummary): LinkCheckResult[] => {
  return verificationResults.results.filter(result => 
    result.status === 'broken' || result.status === 'timeout' || result.status === 'error'
  );
};

/**
 * Get organizations with redirect links (may need updating)
 */
export const getRedirectLinks = (verificationResults: VerificationSummary): LinkCheckResult[] => {
  return verificationResults.results.filter(result => result.status === 'redirect');
};

/**
 * Generate a report of all link statuses
 */
export const generateLinkReport = (verificationResults: VerificationSummary): string => {
  const { totalLinks, workingLinks, brokenLinks, redirectLinks, timeoutLinks, errorLinks } = verificationResults;
  
  let report = `# Volunteer Link Verification Report\n`;
  report += `Generated: ${new Date().toISOString()}\n\n`;
  
  report += `## Summary\n`;
  report += `- Total Links: ${totalLinks}\n`;
  report += `- Working Links: ${workingLinks} (${((workingLinks / totalLinks) * 100).toFixed(1)}%)\n`;
  report += `- Broken Links: ${brokenLinks} (${((brokenLinks / totalLinks) * 100).toFixed(1)}%)\n`;
  report += `- Redirect Links: ${redirectLinks} (${((redirectLinks / totalLinks) * 100).toFixed(1)}%)\n`;
  report += `- Timeout Links: ${timeoutLinks} (${((timeoutLinks / totalLinks) * 100).toFixed(1)}%)\n`;
  report += `- Error Links: ${errorLinks} (${((errorLinks / totalLinks) * 100).toFixed(1)}%)\n\n`;
  
  if (brokenLinks > 0 || timeoutLinks > 0 || errorLinks > 0) {
    report += `## Problematic Links\n`;
    const problematicLinks = getBrokenLinks(verificationResults);
    problematicLinks.forEach(link => {
      report += `- **${link.title}**: ${link.website} (${link.status}`;
      if (link.statusCode) report += ` - ${link.statusCode}`;
      if (link.errorMessage) report += ` - ${link.errorMessage}`;
      report += `)\n`;
    });
    report += `\n`;
  }
  
  if (redirectLinks > 0) {
    report += `## Redirect Links (Consider Updating)\n`;
    const redirects = getRedirectLinks(verificationResults);
    redirects.forEach(link => {
      report += `- **${link.title}**: ${link.website} → ${link.redirectUrl || 'Unknown'}\n`;
    });
    report += `\n`;
  }
  
  report += `## All Results\n`;
  verificationResults.results.forEach(result => {
    const statusIcon = {
      'working': '✅',
      'broken': '❌',
      'redirect': '↩️',
      'timeout': '⏰',
      'error': '⚠️'
    }[result.status];
    
    report += `${statusIcon} **${result.title}**: ${result.website} (${result.status}`;
    if (result.responseTime) report += ` - ${result.responseTime}ms`;
    report += `)\n`;
  });
  
  return report;
};

/**
 * Export verification results to JSON
 */
export const exportVerificationResults = (verificationResults: VerificationSummary): string => {
  return JSON.stringify(verificationResults, null, 2);
};

/**
 * Quick check for a specific organization
 */
export const checkOrganizationLink = async (organizationTitle: string): Promise<LinkCheckResult | null> => {
  const org = rawOpportunities.find((opp: any) => opp.title === organizationTitle);
  
  if (!org || !org.website) {
    return null;
  }
  
  const linkResult = await checkSingleLink(org.website);
  return {
    title: org.title,
    lastChecked: new Date(),
    ...linkResult
  };
};

/**
 * Utility to run link verification with progress logging
 */
export const runLinkVerification = async (): Promise<void> => {
  console.log('🔍 Starting comprehensive link verification...');
  
  const results = await verifyAllLinks(3, 15000, (completed, total, currentUrl) => {
    console.log(`Progress: ${completed + 1}/${total} - Checking: ${currentUrl}`);
  });
  
  console.log('\n📊 Verification Results:');
  console.log(`✅ Working: ${results.workingLinks}/${results.totalLinks}`);
  console.log(`❌ Broken: ${results.brokenLinks}/${results.totalLinks}`);
  console.log(`↩️  Redirects: ${results.redirectLinks}/${results.totalLinks}`);
  console.log(`⏰ Timeouts: ${results.timeoutLinks}/${results.totalLinks}`);
  console.log(`⚠️  Errors: ${results.errorLinks}/${results.totalLinks}`);
  
  if (results.brokenLinks > 0 || results.timeoutLinks > 0 || results.errorLinks > 0) {
    console.log('\n🚨 Problematic Links:');
    getBrokenLinks(results).forEach(link => {
      console.log(`   ${link.title}: ${link.website} (${link.status})`);
    });
  }
  
  // Generate and save report
  const report = generateLinkReport(results);
  console.log('\n📄 Full report generated.');
  console.log('Use generateLinkReport() to get the full report text.');
  
  return;
};

// Export types for external use
export type { LinkCheckResult, VerificationSummary };