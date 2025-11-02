import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface ClickAttributes {
  id: string;
  offer_id: string;
  publisher_id: string;
  click_fingerprint?: string;
  ip_address?: string;
  user_agent?: string;
  referrer?: string;
  country?: string;
  state?: string;
  device_type?: string;
  os?: string;
  browser?: string;
  sub_id_1?: string;
  sub_id_2?: string;
  sub_id_3?: string;
  sub_id_4?: string;
  sub_id_5?: string;
  created_at?: Date;
}

export interface ClickCreationAttributes extends Optional<ClickAttributes, 'id' | 'created_at'> {}

class Click extends Model<ClickAttributes, ClickCreationAttributes> implements ClickAttributes {
  public id!: string;
  public offer_id!: string;
  public publisher_id!: string;
  public click_fingerprint?: string;
  public ip_address?: string;
  public user_agent?: string;
  public referrer?: string;
  public country?: string;
  public state?: string;
  public device_type?: string;
  public os?: string;
  public browser?: string;
  public sub_id_1?: string;
  public sub_id_2?: string;
  public sub_id_3?: string;
  public sub_id_4?: string;
  public sub_id_5?: string;
  public readonly created_at!: Date;
}

Click.init(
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
  },
  {
    sequelize,
    tableName: 'clicks',
    timestamps: false,
    underscored: true,
    indexes: [
      {
        fields: ['offer_id', 'publisher_id']
      },
      {
        fields: ['click_fingerprint']
      },
      {
        fields: ['created_at']
      },
      {
        fields: ['country']
      }
    ]
  }
);

export default Click;
