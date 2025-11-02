import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export enum PaymentType {
  DEPOSIT = 'deposit',
  PAYOUT = 'payout'
}

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export interface PaymentAttributes {
  id: string;
  user_id: string;
  type: PaymentType;
  amount: number;
  method: string;
  status: PaymentStatus;
  transaction_reference?: string;
  invoice_url?: string;
  notes?: string;
  processed_by?: string;
  created_at?: Date;
  processed_at?: Date;
}

export interface PaymentCreationAttributes 
  extends Optional<PaymentAttributes, 'id' | 'status' | 'created_at'> {}

class Payment extends Model<PaymentAttributes, PaymentCreationAttributes> 
  implements PaymentAttributes {
  public id!: string;
  public user_id!: string;
  public type!: PaymentType;
  public amount!: number;
  public method!: string;
  public status!: PaymentStatus;
  public transaction_reference?: string;
  public invoice_url?: string;
  public notes?: string;
  public processed_by?: string;
  public readonly created_at!: Date;
  public processed_at?: Date;
}

Payment.init(
  {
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
      }
    },
    type: {
      type: DataTypes.ENUM(...Object.values(PaymentType)),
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
      type: DataTypes.ENUM(...Object.values(PaymentStatus)),
      defaultValue: PaymentStatus.PENDING,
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
      }
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false
    },
    processed_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'payments',
    timestamps: false,
    underscored: true,
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['type']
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

export default Payment;
