import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export enum CreativeType {
  BANNER = 'banner',
  LANDING_PAGE = 'landing_page',
  EMAIL = 'email'
}

export interface OfferCreativeAttributes {
  id: string;
  offer_id: string;
  type: CreativeType;
  name?: string;
  url: string;
  dimensions?: string;
  created_at?: Date;
}

export interface OfferCreativeCreationAttributes extends Optional<OfferCreativeAttributes, 'id' | 'created_at'> {}

class OfferCreative extends Model<OfferCreativeAttributes, OfferCreativeCreationAttributes> implements OfferCreativeAttributes {
  public id!: string;
  public offer_id!: string;
  public type!: CreativeType;
  public name?: string;
  public url!: string;
  public dimensions?: string;
  public readonly created_at!: Date;

  // Association properties
  public readonly offer?: any;
}

OfferCreative.init(
  {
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
      onDelete: 'CASCADE'
    },
    type: {
      type: DataTypes.ENUM(...Object.values(CreativeType)),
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
  },
  {
    sequelize,
    tableName: 'offer_creatives',
    timestamps: false,
    underscored: true,
    indexes: [
      {
        fields: ['offer_id']
      }
    ]
  }
);

export default OfferCreative;
