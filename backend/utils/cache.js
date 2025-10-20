// utils/cache.js - In-Memory Caching System
import NodeCache from 'node-cache';
import { logger } from '../middleware/errorHandler.js';

class CacheManager {
    constructor() {
        // Default cache: 10 minutes TTL, check every 2 minutes
        this.cache = new NodeCache({
            stdTTL: 600,
            checkperiod: 120,
            useClones: false
        });

        // Stats cache: 5 minutes TTL
        this.statsCache = new NodeCache({
            stdTTL: 300,
            checkperiod: 60
        });

        // Search cache: 2 minutes TTL
        this.searchCache = new NodeCache({
            stdTTL: 120,
            checkperiod: 30
        });

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.cache.on('set', (key, value) => {
            logger.debug(`Cache SET: ${key}`);
        });

        this.cache.on('del', (key, value) => {
            logger.debug(`Cache DEL: ${key}`);
        });

        this.cache.on('expired', (key, value) => {
            logger.debug(`Cache EXPIRED: ${key}`);
        });
    }

    // Generic cache methods
    get(key) {
        const value = this.cache.get(key);
        if (value !== undefined) {
            logger.debug(`Cache HIT: ${key}`);
            return value;
        }
        logger.debug(`Cache MISS: ${key}`);
        return null;
    }

    set(key, value, ttl = null) {
        const success = this.cache.set(key, value, ttl);
        logger.debug(`Cache SET ${success ? 'SUCCESS' : 'FAILED'}: ${key}`);
        return success;
    }

    del(key) {
        const count = this.cache.del(key);
        logger.debug(`Cache DEL: ${key} (${count} keys deleted)`);
        return count;
    }

    // Stats cache methods
    getStats(key) {
        return this.statsCache.get(key);
    }

    setStats(key, value, ttl = null) {
        return this.statsCache.set(key, value, ttl);
    }

    // Search cache methods
    getSearch(key) {
        return this.searchCache.get(key);
    }

    setSearch(key, value, ttl = null) {
        return this.searchCache.set(key, value, ttl);
    }

    // Cache invalidation patterns
    invalidatePattern(pattern) {
        const keys = this.cache.keys();
        const matchingKeys = keys.filter(key => key.includes(pattern));

        if (matchingKeys.length > 0) {
            this.cache.del(matchingKeys);
            logger.info(`Cache invalidated ${matchingKeys.length} keys matching pattern: ${pattern}`);
        }

        return matchingKeys.length;
    }

    // Clear all caches
    flush() {
        this.cache.flushAll();
        this.statsCache.flushAll();
        this.searchCache.flushAll();
        logger.info('All caches flushed');
    }

    // Get cache statistics
    getStatistics() {
        return {
            main: this.cache.getStats(),
            stats: this.statsCache.getStats(),
            search: this.searchCache.getStats()
        };
    }

    // Cache warming for frequently accessed data
    async warmCache() {
        try {
            logger.info('Starting cache warming...');

            // Add cache warming logic here
            // Example: Pre-load frequently accessed knowledge cards

            logger.info('Cache warming completed');
        } catch (error) {
            logger.error('Cache warming failed:', error);
        }
    }
}

// Cache middleware
export const cacheMiddleware = (keyGenerator, ttl = 600, cacheType = 'main') => {
    return (req, res, next) => {
        const key = typeof keyGenerator === 'function' ? keyGenerator(req) : keyGenerator;

        let cachedData;
        switch (cacheType) {
            case 'stats':
                cachedData = cacheManager.getStats(key);
                break;
            case 'search':
                cachedData = cacheManager.getSearch(key);
                break;
            default:
                cachedData = cacheManager.get(key);
        }

        if (cachedData) {
            return res.json(cachedData);
        }

        // Store original json method
        const originalJson = res.json;

        // Override json method to cache response
        res.json = function (data) {
            switch (cacheType) {
                case 'stats':
                    cacheManager.setStats(key, data, ttl);
                    break;
                case 'search':
                    cacheManager.setSearch(key, data, ttl);
                    break;
                default:
                    cacheManager.set(key, data, ttl);
            }

            return originalJson.call(this, data);
        };

        next();
    };
};

// Create singleton instance
const cacheManager = new CacheManager();

export default cacheManager;