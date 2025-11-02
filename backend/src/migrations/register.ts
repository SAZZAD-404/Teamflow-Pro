import { migrationRunner } from './index';
import { createCoreTables } from './001-create-core-tables';
import { createOfferManagementTables } from './002-create-offer-management-tables';
import { createPaymentTables } from './003-create-payment-tables';

// Register all migrations in order
migrationRunner.register(createCoreTables);
migrationRunner.register(createOfferManagementTables);
migrationRunner.register(createPaymentTables);

export { migrationRunner };
