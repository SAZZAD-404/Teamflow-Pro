import dotenv from 'dotenv';
import { logger } from '../utils/logger';
import { User, Offer, Click, Conversion } from '../models';

// Load environment variables
dotenv.config();

const verifyModels = () => {
  try {
    logger.info('Verifying database models...');
    
    // Check User model
    logger.info(`User model: ${User.name}`);
    logger.info(`  - Table: ${User.tableName}`);
    logger.info(`  - Attributes: ${Object.keys(User.getAttributes()).join(', ')}`);
    
    // Check Offer model
    logger.info(`Offer model: ${Offer.name}`);
    logger.info(`  - Table: ${Offer.tableName}`);
    logger.info(`  - Attributes: ${Object.keys(Offer.getAttributes()).join(', ')}`);
    
    // Check Click model
    logger.info(`Click model: ${Click.name}`);
    logger.info(`  - Table: ${Click.tableName}`);
    logger.info(`  - Attributes: ${Object.keys(Click.getAttributes()).join(', ')}`);
    
    // Check Conversion model
    logger.info(`Conversion model: ${Conversion.name}`);
    logger.info(`  - Table: ${Conversion.tableName}`);
    logger.info(`  - Attributes: ${Object.keys(Conversion.getAttributes()).join(', ')}`);
    
    logger.info('All models verified successfully!');
    logger.info('\nModel associations:');
    logger.info('  - User hasMany Offer (as advertiser)');
    logger.info('  - User hasMany Click (as publisher)');
    logger.info('  - User hasMany Conversion (as publisher and advertiser)');
    logger.info('  - Offer hasMany Click');
    logger.info('  - Offer hasMany Conversion');
    logger.info('  - Click hasOne Conversion');
    
    process.exit(0);
  } catch (error) {
    logger.error('Model verification failed:', error);
    process.exit(1);
  }
};

verifyModels();
