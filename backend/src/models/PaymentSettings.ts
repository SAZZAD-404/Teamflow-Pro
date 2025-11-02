import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export enum PaymentMethod {
  PAYPAL = 'paypal',
  BANK_TRANSFER = 'bank_transfer',
  CRYPTOCURRENCY = 'cryptocurrency'
}

export interface PaymentSettingsAttributes {
  id: string;
  user_id: string;
  method: PaymentMethod;
  paypal_email?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  bank_name?: string;
  bank_routing_number?: string;
  crypto_wallet_address?: string;
  minimum_payout: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface PaymentSettingsCreationAttributes 
  extends Optional<PaymentSettingsAttributes, 'id' | 'minimum_payout' | 'created_at' | 'updated_at'> {}

class PaymentSettings extends Model<PaymentSettingsAttributes, PaymentSettingsCreationAttributes> 
  implements PaymentSettingsAttributes {
  public id!: string;
  public user_id!: string;
  public method!: PaymentMethod;
  public paypal_email?: string;
  public bank_account_name?: string;
  public bank_account_number?: string;
  public bank_name?: string;
  public bank_routing_number?: string;
  public crypto_wallet_address?: string;
  public minimum_payout!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

PaymentSettings.init(
  {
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
      }
    },
    method: {
      type: DataTypes.ENUM(...Object.values(PaymentMethod)),
      allowNull: false
    },
    paypal_email: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        isEmail: true
      }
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
  },
  {
    sequelize,
    tableName: 'payment_settings',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id']
      }
    ]
  }
);

export default PaymentSettings;
