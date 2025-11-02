import { QueryInterface, DataTypes } from 'sequelize';
import { Migration } from './index';

export const createCoreTables: Migration = {
  name: '001-create-core-tables',

  async up(queryInterface: QueryInterface): Promise<void> {
    // Create users table
    await queryInterface.createTable('users', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true
      },
      password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      role: {
        type: DataTypes.ENUM('publisher', 'advertiser', 'admin'),
        allowNull: false
      },
      status: {
        type: DataTypes.ENUM('active', 'suspended', 'banned'),
        defaultValue: 'active',
        allowNull: false
      },
      first_name: {
        type: DataTypes.STRING(100),
        allowNull: true
      },
      last_name: {
        type: DataTypes.STRING(100),
        allowNull: true
      },
      company_name: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      current_balance: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.00,
        allowNull: false
      },
      pending_balance: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.00,
        allowNull: false
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      last_login_at: {
        type: DataTypes.DATE,
        allowNull: true
      }
    });

    // Create indexes for users table
    await queryInterface.addIndex('users', ['email'], { unique: true });
    await queryInterface.addIndex('users', ['role']);
    await queryInterface.addIndex('users', ['status']);

    // Create offers table
    await queryInterface.createTable('offers', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      advertiser_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      offer_type: {
        type: DataTypes.STRING(50),
        allowNull: false
      },
      payout_type: {
        type: DataTypes.ENUM('cpa', 'cpl', 'cpi', 'cps'),
        allowNull: false
      },
      payout_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },
      daily_cap: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      status: {
        type: DataTypes.ENUM('pending', 'active', 'paused', 'rejected'),
        defaultValue: 'pending',
        allowNull: false
      },
      allowed_countries: {
        type: DataTypes.ARRAY(DataTypes.STRING),
        allowNull: true
      },
      allowed_traffic_sources: {
        type: DataTypes.ARRAY(DataTypes.STRING),
        allowNull: true
      },
      terms_and_conditions: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });

    // Create indexes for offers table
    await queryInterface.addIndex('offers', ['advertiser_id']);
    await queryInterface.addIndex('offers', ['status']);
    await queryInterface.addIndex('offers', ['payout_type']);

    // Create clicks table
    await queryInterface.createTable('clicks', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      offer_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'offers',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      publisher_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      click_fingerprint: {
        type: DataTypes.STRING(64),
        allowNull: true
      },
      ip_address: {
        type: DataTypes.INET,
        allowNull: true
      },
      user_agent: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      referrer: {
        type: DataTypes.STRING(500),
        allowNull: true
      },
      country: {
        type: DataTypes.STRING(2),
        allowNull: true
      },
      state: {
        type: DataTypes.STRING(100),
        allowNull: true
      },
      device_type: {
        type: DataTypes.STRING(20),
        allowNull: true
      },
      os: {
        type: DataTypes.STRING(50),
        allowNull: true
      },
      browser: {
        type: DataTypes.STRING(50),
        allowNull: true
      },
      sub_id_1: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      sub_id_2: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      sub_id_3: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      sub_id_4: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      sub_id_5: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });

    // Create indexes for clicks table
    await queryInterface.addIndex('clicks', ['offer_id', 'publisher_id']);
    await queryInterface.addIndex('clicks', ['click_fingerprint']);
    await queryInterface.addIndex('clicks', ['created_at']);
    await queryInterface.addIndex('clicks', ['country']);

    // Create conversions table
    await queryInterface.createTable('conversions', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      click_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'clicks',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      offer_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'offers',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      publisher_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      advertiser_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      transaction_id: {
        type: DataTypes.STRING(255),
        allowNull: true,
        unique: true
      },
      payout_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
      },
      status: {
        type: DataTypes.ENUM('pending', 'approved', 'cancelled', 'reversed'),
        defaultValue: 'pending',
        allowNull: false
      },
      ip_address: {
        type: DataTypes.INET,
        allowNull: true
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });

    // Create indexes for conversions table
    await queryInterface.addIndex('conversions', ['click_id']);
    await queryInterface.addIndex('conversions', ['offer_id']);
    await queryInterface.addIndex('conversions', ['publisher_id']);
    await queryInterface.addIndex('conversions', ['advertiser_id']);
    await queryInterface.addIndex('conversions', ['transaction_id'], { unique: true });
    await queryInterface.addIndex('conversions', ['status']);
    await queryInterface.addIndex('conversions', ['created_at']);

    // Create login_history table
    await queryInterface.createTable('login_history', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      ip_address: {
        type: DataTypes.INET,
        allowNull: true
      },
      user_agent: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      status: {
        type: DataTypes.ENUM('success', 'failed'),
        allowNull: false
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });

    // Create indexes for login_history table
    await queryInterface.addIndex('login_history', ['user_id']);
    await queryInterface.addIndex('login_history', ['created_at']);
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    // Drop tables in reverse order to respect foreign key constraints
    await queryInterface.dropTable('login_history');
    await queryInterface.dropTable('conversions');
    await queryInterface.dropTable('clicks');
    await queryInterface.dropTable('offers');
    await queryInterface.dropTable('users');
  }
};
