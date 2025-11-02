import { QueryInterface } from 'sequelize';
import { sequelize } from '../config/database';
import { logger } from '../utils/logger';

export interface Migration {
  name: string;
  up: (queryInterface: QueryInterface) => Promise<void>;
  down: (queryInterface: QueryInterface) => Promise<void>;
}

class MigrationRunner {
  private migrations: Migration[] = [];

  register(migration: Migration): void {
    this.migrations.push(migration);
  }

  async runMigrations(): Promise<void> {
    const queryInterface = sequelize.getQueryInterface();

    // Create migrations table if it doesn't exist
    await this.createMigrationsTable(queryInterface);

    // Get executed migrations
    const executedMigrations = await this.getExecutedMigrations(queryInterface);

    // Run pending migrations
    for (const migration of this.migrations) {
      if (!executedMigrations.includes(migration.name)) {
        logger.info(`Running migration: ${migration.name}`);
        try {
          await migration.up(queryInterface);
          await this.recordMigration(queryInterface, migration.name);
          logger.info(`Migration completed: ${migration.name}`);
        } catch (error) {
          logger.error(`Migration failed: ${migration.name}`, error);
          throw error;
        }
      }
    }
  }

  async rollbackLastMigration(): Promise<void> {
    const queryInterface = sequelize.getQueryInterface();
    const executedMigrations = await this.getExecutedMigrations(queryInterface);

    if (executedMigrations.length === 0) {
      logger.info('No migrations to rollback');
      return;
    }

    const lastMigrationName = executedMigrations[executedMigrations.length - 1];
    const migration = this.migrations.find(m => m.name === lastMigrationName);

    if (!migration) {
      throw new Error(`Migration not found: ${lastMigrationName}`);
    }

    logger.info(`Rolling back migration: ${migration.name}`);
    try {
      await migration.down(queryInterface);
      await this.removeMigration(queryInterface, migration.name);
      logger.info(`Rollback completed: ${migration.name}`);
    } catch (error) {
      logger.error(`Rollback failed: ${migration.name}`, error);
      throw error;
    }
  }

  private async createMigrationsTable(queryInterface: QueryInterface): Promise<void> {
    const tableExists = await queryInterface.showAllTables().then(tables => 
      tables.includes('migrations')
    );

    if (!tableExists) {
      await queryInterface.createTable('migrations', {
        id: {
          type: 'INTEGER',
          primaryKey: true,
          autoIncrement: true
        },
        name: {
          type: 'VARCHAR(255)',
          allowNull: false,
          unique: true
        },
        executed_at: {
          type: 'TIMESTAMP',
          allowNull: false,
          defaultValue: sequelize.literal('CURRENT_TIMESTAMP')
        }
      });
    }
  }

  private async getExecutedMigrations(queryInterface: QueryInterface): Promise<string[]> {
    const [results] = await queryInterface.sequelize.query(
      'SELECT name FROM migrations ORDER BY id ASC'
    );
    return (results as any[]).map(row => row.name);
  }

  private async recordMigration(queryInterface: QueryInterface, name: string): Promise<void> {
    await queryInterface.sequelize.query(
      'INSERT INTO migrations (name) VALUES (?)',
      { replacements: [name] }
    );
  }

  private async removeMigration(queryInterface: QueryInterface, name: string): Promise<void> {
    await queryInterface.sequelize.query(
      'DELETE FROM migrations WHERE name = ?',
      { replacements: [name] }
    );
  }
}

export const migrationRunner = new MigrationRunner();
