// utils/healthCheck.js - Application Health Monitoring
import { sequelize } from '../config/database.js';
import { logger } from '../middleware/errorHandler.js';
import cacheManager from './cache.js';
import fs from 'fs/promises';
import path from 'path';

class HealthChecker {
    constructor() {
        this.checks = new Map();
        this.setupChecks();
    }

    setupChecks() {
        // Database health check
        this.checks.set('database', async () => {
            try {
                await sequelize.authenticate();
                const result = await sequelize.query('SELECT 1 as test');
                return {
                    status: 'healthy',
                    message: 'Database connection successful',
                    responseTime: Date.now()
                };
            } catch (error) {
                return {
                    status: 'unhealthy',
                    message: error.message,
                    responseTime: Date.now()
                };
            }
        });

        // Cache health check
        this.checks.set('cache', async () => {
            try {
                const testKey = 'health_check_test';
                const testValue = { timestamp: Date.now() };

                cacheManager.set(testKey, testValue, 10);
                const retrieved = cacheManager.get(testKey);
                cacheManager.del(testKey);

                if (retrieved && retrieved.timestamp === testValue.timestamp) {
                    return {
                        status: 'healthy',
                        message: 'Cache working properly',
                        stats: cacheManager.getStatistics()
                    };
                } else {
                    return {
                        status: 'unhealthy',
                        message: 'Cache test failed'
                    };
                }
            } catch (error) {
                return {
                    status: 'unhealthy',
                    message: error.message
                };
            }
        });

        // File system health check
        this.checks.set('filesystem', async () => {
            try {
                const testDir = path.join(process.cwd(), 'temp');
                const testFile = path.join(testDir, 'health_check.txt');

                // Ensure temp directory exists
                try {
                    await fs.access(testDir);
                } catch {
                    await fs.mkdir(testDir, { recursive: true });
                }

                // Test write
                await fs.writeFile(testFile, 'health check test');

                // Test read
                const content = await fs.readFile(testFile, 'utf8');

                // Cleanup
                await fs.unlink(testFile);

                if (content === 'health check test') {
                    return {
                        status: 'healthy',
                        message: 'File system read/write successful'
                    };
                } else {
                    return {
                        status: 'unhealthy',
                        message: 'File system test failed'
                    };
                }
            } catch (error) {
                return {
                    status: 'unhealthy',
                    message: error.message
                };
            }
        });

        // Memory usage check
        this.checks.set('memory', async () => {
            try {
                const usage = process.memoryUsage();
                const totalMB = Math.round(usage.rss / 1024 / 1024);
                const heapUsedMB = Math.round(usage.heapUsed / 1024 / 1024);
                const heapTotalMB = Math.round(usage.heapTotal / 1024 / 1024);

                const memoryThreshold = 500; // MB
                const status = totalMB > memoryThreshold ? 'warning' : 'healthy';

                return {
                    status,
                    message: `Memory usage: ${totalMB}MB`,
                    details: {
                        rss: `${totalMB}MB`,
                        heapUsed: `${heapUsedMB}MB`,
                        heapTotal: `${heapTotalMB}MB`,
                        external: `${Math.round(usage.external / 1024 / 1024)}MB`
                    }
                };
            } catch (error) {
                return {
                    status: 'unhealthy',
                    message: error.message
                };
            }
        });

        // Disk space check
        this.checks.set('disk', async () => {
            try {
                const stats = await fs.stat(process.cwd());
                return {
                    status: 'healthy',
                    message: 'Disk accessible',
                    details: {
                        path: process.cwd(),
                        accessible: true
                    }
                };
            } catch (error) {
                return {
                    status: 'unhealthy',
                    message: error.message
                };
            }
        });
    }

    async runCheck(checkName) {
        const startTime = Date.now();

        try {
            const check = this.checks.get(checkName);
            if (!check) {
                return {
                    status: 'unknown',
                    message: `Check '${checkName}' not found`
                };
            }

            const result = await check();
            const responseTime = Date.now() - startTime;

            return {
                ...result,
                responseTime: `${responseTime}ms`,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            return {
                status: 'error',
                message: error.message,
                responseTime: `${Date.now() - startTime}ms`,
                timestamp: new Date().toISOString()
            };
        }
    }

    async runAllChecks() {
        const results = {};
        const startTime = Date.now();

        for (const [checkName] of this.checks) {
            results[checkName] = await this.runCheck(checkName);
        }

        const overallStatus = this.determineOverallStatus(results);
        const totalTime = Date.now() - startTime;

        return {
            status: overallStatus,
            timestamp: new Date().toISOString(),
            totalResponseTime: `${totalTime}ms`,
            checks: results,
            version: process.env.npm_package_version || '1.0.0',
            uptime: `${Math.floor(process.uptime())}s`,
            environment: process.env.NODE_ENV || 'development'
        };
    }

    determineOverallStatus(results) {
        const statuses = Object.values(results).map(result => result.status);

        if (statuses.includes('unhealthy') || statuses.includes('error')) {
            return 'unhealthy';
        }

        if (statuses.includes('warning')) {
            return 'warning';
        }

        return 'healthy';
    }

    // Continuous health monitoring
    startMonitoring(intervalMs = 60000) {
        setInterval(async () => {
            try {
                const health = await this.runAllChecks();

                if (health.status === 'unhealthy') {
                    logger.error('Health check failed:', health);
                } else if (health.status === 'warning') {
                    logger.warn('Health check warning:', health);
                } else {
                    logger.debug('Health check passed:', { status: health.status, uptime: health.uptime });
                }
            } catch (error) {
                logger.error('Health monitoring error:', error);
            }
        }, intervalMs);

        logger.info(`Health monitoring started (interval: ${intervalMs}ms)`);
    }
}

const healthChecker = new HealthChecker();

export default healthChecker;