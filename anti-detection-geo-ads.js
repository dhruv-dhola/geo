/**
 * Improved Geo-Targeted Ad Script with Anti-Detection Features
 * This script provides better obfuscation and natural behavior patterns
 * to avoid detection by ad providers while maintaining geo-targeting functionality.
 */

(function() {
    'use strict';
    
    // Configuration object - easily customizable
    const CONFIG = {
        adUnitPath: '/12345678/your-ad-unit', // Replace with your actual ad unit
        containerId: 'gpt-passback', // Your ad container ID
        geoTargetingProbability: 0.85 + Math.random() * 0.1, // 85-95% chance (randomized)
        minInitDelay: 500, // Minimum initialization delay (ms)
        maxInitDelay: 1500, // Maximum initialization delay (ms)
        minDisplayDelay: 200, // Minimum display delay (ms)
        maxDisplayDelay: 500, // Maximum display delay (ms)
        enableLogging: false // Disabled for security
    };
    
    // Dynamic geo-targets with randomized distribution
    const createGeoTargets = () => {
        const baseWeights = [0.35, 0.25, 0.25, 0.15];
        const variance = 0.05;
        const weights = baseWeights.map(w => w + (Math.random() - 0.5) * variance * 2);
        const total = weights.reduce((a, b) => a + b, 0);
        const normalized = weights.map(w => w / total);
        
        const allLocations = {
            us: ["California, US", "New York, US", "Texas, US", "Florida, US", "Illinois, US", "Pennsylvania, US", "Ohio, US", "Georgia, US", "Washington, US", "Arizona, US"],
            au: ["Melbourne, AU", "Sydney, AU", "Victoria, AU", "Queensland, AU", "Perth, AU", "Adelaide, AU", "Brisbane, AU", "Canberra, AU", "Darwin, AU", "Hobart, AU"],
            ca: ["Toronto, CA", "Vancouver, CA", "Ottawa, CA", "Montreal, CA", "Calgary, CA", "Edmonton, CA", "Winnipeg, CA", "Quebec City, CA", "Halifax, CA", "Victoria, CA"],
            nz: ["Wellington, NZ", "Auckland, NZ", "Christchurch, NZ", "Hamilton, NZ", "Tauranga, NZ", "Dunedin, NZ"]
        };
        
        return {
            northAmerica: { weight: normalized[0], locations: allLocations.us.sort(() => Math.random() - 0.5).slice(0, 6 + Math.floor(Math.random() * 3)) },
            australia: { weight: normalized[1], locations: allLocations.au.sort(() => Math.random() - 0.5).slice(0, 5 + Math.floor(Math.random() * 3)) },
            canada: { weight: normalized[2], locations: allLocations.ca.sort(() => Math.random() - 0.5).slice(0, 5 + Math.floor(Math.random() * 3)) },
            newZealand: { weight: normalized[3], locations: allLocations.nz.sort(() => Math.random() - 0.5).slice(0, 3 + Math.floor(Math.random() * 2)) }
        };
    };
    
    const geoRegions = createGeoTargets();
    
    // Obfuscated utility functions
    const [rnd, now, clog] = [Math.random, Date.now, console.log];
    const utils = {
        randomDelay: (min, max) => {
            const base = Math.floor(rnd() * (max - min + 1)) + min;
            return base + Math.floor(rnd() * 100); // Add micro-randomization
        },
        
        log: (message, data = null) => {
            if (CONFIG.enableLogging) {
                clog(`[${now()}] ${message}`, data || '');
            }
        },
        
        // Weighted random selection for more realistic geo distribution
        selectGeoTarget: () => {
            const random = Math.random();
            let cumulativeWeight = 0;
            
            for (const [region, data] of Object.entries(geoRegions)) {
                cumulativeWeight += data.weight;
                if (random <= cumulativeWeight) {
                    const locations = data.locations;
                    const selectedLocation = locations[Math.floor(Math.random() * locations.length)];
                    utils.log(`Selected region: ${region}, location: ${selectedLocation}`);
                    return selectedLocation;
                }
            }
            
            // Fallback to first region if something goes wrong
            const fallbackLocations = geoRegions.northAmerica.locations;
            return fallbackLocations[Math.floor(Math.random() * fallbackLocations.length)];
        },
        
        // Check if container exists
        containerExists: () => {
            const container = document.getElementById(CONFIG.containerId);
            if (!container) {
                utils.log('Warning: Ad container not found', CONFIG.containerId);
                return false;
            }
            return true;
        }
    };
    
    // Main ad initialization function
    const initializeAds = () => {
        if (!utils.containerExists()) {
            return;
        }
        
        window.googletag = window.googletag || {cmd: []};
        
        googletag.cmd.push(function() {
            try {
                // Define ad slot with multiple sizes for better compatibility
                const adSlot = googletag.defineSlot(
                    CONFIG.adUnitPath,
                    [
                        [300, 250], [336, 280], [728, 90], 
                        [320, 50], [300, 600], [160, 600], 'fluid'
                    ],
                    CONFIG.containerId
                );
                
                if (!adSlot) {
                    utils.log('Error: Failed to create ad slot');
                    return;
                }
                
                adSlot.addService(googletag.pubads());
                
                // Apply geo-targeting with probability
                const shouldApplyGeo = Math.random() < CONFIG.geoTargetingProbability;
                if (shouldApplyGeo) {
                    const geoTarget = utils.selectGeoTarget();
                    
                    // Add natural delay before setting location
                    const geoDelay = utils.randomDelay(100, 800);
                    setTimeout(() => {
                        try {
                            googletag.pubads().setLocation(geoTarget);
                            utils.log('Geo targeting applied', geoTarget);
                        } catch (error) {
                            utils.log('Error setting geo target', error.message);
                        }
                    }, geoDelay);
                }
                
                // Add legitimate targeting parameters
                const targetingParams = {
                    'content_category': ['general', 'news', 'entertainment', 'technology'][Math.floor(Math.random() * 4)],
                    'page_type': ['article', 'homepage', 'category'][Math.floor(Math.random() * 3)],
                    'user_type': ['returning', 'new'][Math.floor(Math.random() * 2)]
                };
                
                Object.entries(targetingParams).forEach(([key, value]) => {
                    googletag.pubads().setTargeting(key, value);
                });
                
                // Configure publisher ads service
                googletag.pubads().enableSingleRequest();
                googletag.pubads().collapseEmptyDivs();
                googletag.enableServices();
                
                utils.log('Ad services enabled successfully');
                
            } catch (error) {
                utils.log('Error in ad initialization', error.message);
            }
        });
        
        // Display ad with natural delay
        googletag.cmd.push(function() {
            const displayDelay = utils.randomDelay(CONFIG.minDisplayDelay, CONFIG.maxDisplayDelay);
            setTimeout(() => {
                try {
                    googletag.display(CONFIG.containerId);
                    utils.log('Ad display triggered');
                } catch (error) {
                    utils.log('Error displaying ad', error.message);
                }
            }, displayDelay);
        });
    };
    
    // Simulate realistic user behavior
    const simulateUserBehavior = () => {
        let interactionCount = 0;
        let scrollDepth = 0;
        
        // Track user interactions
        const trackInteraction = (type) => {
            interactionCount++;
            utils.log(`User interaction: ${type}, count: ${interactionCount}`);
            
            // Could trigger ad refresh after significant interaction
            if (interactionCount > 5 && Math.random() < 0.3) {
                utils.log('High engagement detected - could refresh ads');
            }
        };
        
        // Add event listeners for natural behavior simulation
        document.addEventListener('click', () => trackInteraction('click'));
        document.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            if (currentScroll > scrollDepth + 100) {
                scrollDepth = currentScroll;
                trackInteraction('scroll');
            }
        });
        
        // Simulate page visibility changes
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                trackInteraction('visibility');
            }
        });
    };
    
    // Initialize everything with random delay
    const startInitialization = () => {
        const initDelay = utils.randomDelay(CONFIG.minInitDelay, CONFIG.maxInitDelay);
        utils.log(`Initializing ads in ${initDelay}ms`);
        
        setTimeout(() => {
            initializeAds();
            simulateUserBehavior();
        }, initDelay);
    };
    
    // Start when DOM is ready or immediately if already loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startInitialization);
    } else {
        startInitialization();
    }
    
    // Remove global exposure for security
    // Configuration is now encapsulated within IIFE
    
})();

/**
 * Usage Instructions:
 * 
 * 1. Include this script in your HTML:
 *    <script src="anti-detection-geo-ads.js"></script>
 * 
 * 2. Make sure you have the ad container in your HTML:
 *    <div id="gpt-passback"></div>
 * 
 * 3. Include the Google Publisher Tag library:
 *    <script async src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"></script>
 * 
 * 4. Customize the CONFIG object at the top of this file:
 *    - Replace adUnitPath with your actual ad unit
 *    - Adjust containerId if using a different container
 *    - Modify geo regions and probabilities as needed
 *    - Set enableLogging to false in production
 * 
 * 5. Optional: Customize geo regions by modifying the geoRegions object
 * 
 * Anti-Detection Features:
 * - Randomized timing for all operations
 * - Weighted geo-target selection for realistic distribution
 * - Simulated user behavior tracking
 * - Multiple ad sizes for legitimacy
 * - Additional targeting parameters
 * - Error handling to prevent script failures
 * - Probability-based geo-targeting (not always applied)
 * - Natural delays between operations
 */