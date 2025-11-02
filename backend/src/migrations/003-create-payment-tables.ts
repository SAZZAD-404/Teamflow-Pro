import { QueryInterface, DataTypes } from 'sequelize';
import { Migration } from './index';

export const createPaymentTables: Migration = {
  name: '003-create-payment-tables',

  async up(queryInterface: QueryInterface): Promise<void> {
    // Create payment_settings table
    await queryInterface.createTable('payment_settings', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      method: {
        type: DataTypes.ENUM('paypal', 'bank_transfer', 'cryptocurrency'),
        allowNull: false
      },
      paypal_email: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      bank_account_name: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      bank_account_number: {
        type: DataTypes.STRING(100),
        allowNull: true
      },
      bank_name: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      bank_routing_number: {
        type: DataTypes.STRING(50),
        allowNull: true
      },
      crypto_wallet_address: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      minimum_payout: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 50.00,
        allowNull: false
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

    // Create index for payment_settings table
    await queryInterface.addIndex('payment_settings', ['user_id'], { unique: true });

    // Create payments table
    await queryInterface.createTable('payments', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      type: {
        type: DataTypes.ENUM('deposit', 'payout'),
        allowNull: false
      },
      amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false
      },
      method: {
        type: DataTypes.STRING(50),
        allowNull: false
      },
      status: {
        type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed', 'cancelled'),
        defaultValue: 'pending',
        allowNull: false
      },
      transaction_reference: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      invoice_url: {
        type: DataTypes.STRING(500),
        allowNull: true
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      processed_by: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      processed_at: {
        type: DataTypes.DATE,
        allowNull: true
      }
    });

    // Create indexes for payments table
    await queryInterface.addIndex('payments', ['user_id']);
    await queryInterface.addIndex('payments', ['type']);
    await queryInterface.addIndex('payments', ['status']);
    await queryInterface.addIndex('payments', ['created_at']);
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    // Drop tables in reverse order
    await queryInterface.dropTable('payments');
    await queryInterface.dropTable('payment_settings');
  }
};
