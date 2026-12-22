/**
 * Scheduler for running Python scrapers on a schedule
 * Uses node-cron to run scrapers every 24 hours
 */

const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const cron = require('node-cron');
const logger = require('./logger');

// Keep track of last scrape time and results
let lastScrapeTime = null;
let lastScrapeResults = null;

/**
 * Run the Python scraper
 */
function runScraper() {
  logger.info('🤖 Starting scheduled price scraper...');

  const scraperScript = path.join(__dirname, 'scrapers', 'run.sh');

  exec(scraperScript, (error, stdout, stderr) => {
    lastScrapeTime = new Date();

    if (error) {
      logger.error(`Scraper error: ${error.message}`);
      logger.error(`stderr: ${stderr}`);
      return;
    }

    logger.info('✓ Scraper completed successfully');

    // Try to read results file
    try {
      const resultsPath = path.join(__dirname, 'scrapers', 'scraper_results.json');
      if (fs.existsSync(resultsPath)) {
        lastScrapeResults = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
        logger.info('✓ Scraper results saved');
      }
    } catch (e) {
      logger.error(`Could not read scraper results: ${e.message}`);
    }
  });
}

/**
 * Initialize scheduler (call from server.js)
 * Runs scraper on startup and every 24 hours
 */
function initializeScheduler() {
  logger.info('⏰ Initializing price scraper scheduler...');

  // Run immediately on startup
  runScraper();

  // Schedule to run every 24 hours (at 2 AM UTC)
  // Format: "0 2 * * *" (minute, hour, day, month, day of week)
  const job = cron.schedule('0 2 * * *', () => {
    logger.info('⏰ Running scheduled scraper...');
    runScraper();
  });

  logger.info('✓ Scraper scheduled for daily runs at 2:00 AM UTC');

  return job;
}

/**
 * Get last scrape status
 */
function getLastScrapeStatus() {
  return {
    last_run: lastScrapeTime,
    results: lastScrapeResults,
    is_healthy: lastScrapeTime && (Date.now() - lastScrapeTime.getTime()) < (25 * 60 * 60 * 1000) // Less than 25 hours old
  };
}

module.exports = {
  initializeScheduler,
  getLastScrapeStatus,
  runScraper
};
