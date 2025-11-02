import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export enum OfferPayoutType {
  CPA = 'cpa',
  CPL = 'cpl',
  CPI = 'cpi',
  CPS = 'cps'
}

export enum OfferStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  PAUSED = 'paused',
  REJECTED = 'rejected'
}

export interface OfferAttributes {
  id: string;
  advertiser_id: string;
  name: string;
  description?: string;
  offer_type: string;
  payout_type: OfferPayoutType;
  payout_amount: number;
  daily_cap?: number;
  status: OfferStatus;
  allowed_countries?: string[];
  allowed_traffic_sources?: string[];
  terms_and_conditions?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface OfferCreationAttributes extends Optional<OfferAttributes, 'id' | 'status' | 'created_at' | 'updated_at'> {}

class Offer extends Model<OfferAttributes, OfferCreationAttributes> implements OfferAttributes {
  public id!: string;
  public advertiser_id!: string;
  public name!: string;
  public description?: string;
  public offer_type!: string;
  public payout_type!: OfferPayoutType;
  public payout_amount!: number;
  public daily_cap?: number;
  public status!: OfferStatus;
  public allowed_countries?: string[];
  public allowed_traffic_sources?: string[];
  public terms_and_conditions?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Offer.init(
  {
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
      }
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
      type: DataTypes.ENUM(...Object.values(OfferPayoutType)),
      allowNull: false
    },
    payout_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0.01
      }
    },
    daily_cap: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 1
      }
    },
    status: {
      type: DataTypes.ENUM(...Object.values(OfferStatus)),
      defaultValue: OfferStatus.PENDING,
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
  },
  {
    sequelize,
    tableName: 'offers',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['advertiser_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['payout_type']
      }
    ]
  }
);

export default Offer;
