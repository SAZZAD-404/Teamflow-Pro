import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export enum ConversionStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  CANCELLED = 'cancelled',
  REVERSED = 'reversed'
}

export interface ConversionAttributes {
  id: string;
  click_id: string;
  offer_id: string;
  publisher_id: string;
  advertiser_id: string;
  transaction_id?: string;
  payout_amount: number;
  status: ConversionStatus;
  ip_address?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface ConversionCreationAttributes extends Optional<ConversionAttributes, 'id' | 'status' | 'created_at' | 'updated_at'> {}

class Conversion extends Model<ConversionAttributes, ConversionCreationAttributes> implements ConversionAttributes {
  public id!: string;
  public click_id!: string;
  public offer_id!: string;
  public publisher_id!: string;
  public advertiser_id!: string;
  public transaction_id?: string;
  public payout_amount!: number;
  public status!: ConversionStatus;
  public ip_address?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Conversion.init(
  {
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
      }
    },
    offer_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'offers',
        key: 'id'
      }
    },
    publisher_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    advertiser_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    transaction_id: {
      type: DataTypes.STRING(255),
      allowNull: true,
      unique: true
    },
    payout_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    status: {
      type: DataTypes.ENUM(...Object.values(ConversionStatus)),
      defaultValue: ConversionStatus.PENDING,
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
  },
  {
    sequelize,
    tableName: 'conversions',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['click_id']
      },
      {
        fields: ['offer_id']
      },
      {
        fields: ['publisher_id']
      },
      {
        fields: ['advertiser_id']
      },
      {
        unique: true,
        fields: ['transaction_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['created_at']
      }
    ]
  }
);

export default Conversion;
