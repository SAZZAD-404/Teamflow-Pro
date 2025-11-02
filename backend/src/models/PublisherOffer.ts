import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export enum PublisherOfferStatus {
  REQUESTED = 'requested',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export interface PublisherOfferAttributes {
  id: string;
  publisher_id: string;
  offer_id: string;
  status: PublisherOfferStatus;
  tracking_link?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface PublisherOfferCreationAttributes extends Optional<PublisherOfferAttributes, 'id' | 'status' | 'created_at' | 'updated_at'> {}

class PublisherOffer extends Model<PublisherOfferAttributes, PublisherOfferCreationAttributes> implements PublisherOfferAttributes {
  public id!: string;
  public publisher_id!: string;
  public offer_id!: string;
  public status!: PublisherOfferStatus;
  public tracking_link?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Association properties
  public readonly offer?: any;
  public readonly publisher?: any;
}

PublisherOffer.init(
  {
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
    status: {
      type: DataTypes.ENUM(...Object.values(PublisherOfferStatus)),
      defaultValue: PublisherOfferStatus.REQUESTED,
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
  },
  {
    sequelize,
    tableName: 'publisher_offers',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['publisher_id']
      },
      {
        fields: ['offer_id']
      },
      {
        fields: ['status']
      },
      {
        unique: true,
        fields: ['publisher_id', 'offer_id']
      }
    ]
  }
);

export default PublisherOffer;
