import dotenv from 'dotenv';
import { connectDatabase } from '../config/database';
import { migrationRunner } from '../migrations/register';
import { logger } from '../utils/logger';

// Load environment variables
dotenv.config();

const command = process.argv[2];

const runMigrations = async () => {
  try {
    await connectDatabase();
    
    if (command === 'up') {
      logger.info('Running migrations...');
      await migrationRunner.runMigrations();
      logger.info('All migrations completed successfully');
    } else if (command === 'down') {
      logger.info('Rolling back last migration...');
      await migrationRunner.rollbackLastMigration();
      logger.info('Rollback completed successfully');
    } else {
      logger.error('Invalid command. Use "up" or "down"');
      process.exit(1);
    }
    
    process.exit(0);
  } catch (error) {
    logger.error('Migration failed:', error);
    process.exit(1);
  }
};

runMigrations();
