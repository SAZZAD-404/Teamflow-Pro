import { QueryInterface, DataTypes } from 'sequelize';
import { Migration } from './index';

export const createOfferManagementTables: Migration = {
  name: '002-create-offer-management-tables',

  async up(queryInterface: QueryInterface): Promise<void> {
    // Create publisher_offers table (many-to-many relationship)
    await queryInterface.createTable('publisher_offers', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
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
      status: {
        type: DataTypes.ENUM('requested', 'approved', 'rejected'),
        defaultValue: 'requested',
        allowNull: false
      },
      tracking_link: {
        type: DataTypes.STRING(500),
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

    // Create indexes for publisher_offers table
    await queryInterface.addIndex('publisher_offers', ['publisher_id']);
    await queryInterface.addIndex('publisher_offers', ['offer_id']);
    await queryInterface.addIndex('publisher_offers', ['status']);
    await queryInterface.addIndex('publisher_offers', ['publisher_id', 'offer_id'], { 
      unique: true,
      name: 'publisher_offers_unique_idx'
    });

    // Create offer_creatives table
    await queryInterface.createTable('offer_creatives', {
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
      type: {
        type: DataTypes.ENUM('banner', 'landing_page', 'email'),
        allowNull: false
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: true
      },
      url: {
        type: DataTypes.STRING(500),
        allowNull: false
      },
      dimensions: {
        type: DataTypes.STRING(20),
        allowNull: true
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });

    // Create indexes for offer_creatives table
    await queryInterface.addIndex('offer_creatives', ['offer_id']);
  },

  async down(queryInterface: QueryInterface): Promise<void> {
    // Drop tables in reverse order
    await queryInterface.dropTable('offer_creatives');
    await queryInterface.dropTable('publisher_offers');
  }
};
