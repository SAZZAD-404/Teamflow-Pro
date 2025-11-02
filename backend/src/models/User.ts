import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export enum UserRole {
  PUBLISHER = 'publisher',
  ADVERTISER = 'advertiser',
  ADMIN = 'admin'
}

export enum UserStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  BANNED = 'banned'
}

export interface UserAttributes {
  id: string;
  email: string;
  password_hash: string;
  role: UserRole;
  status: UserStatus;
  first_name?: string;
  last_name?: string;
  company_name?: string;
  current_balance: number;
  pending_balance: number;
  created_at?: Date;
  updated_at?: Date;
  last_login_at?: Date;
}

export interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'status' | 'current_balance' | 'pending_balance' | 'created_at' | 'updated_at' | 'last_login_at'> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public email!: string;
  public password_hash!: string;
  public role!: UserRole;
  public status!: UserStatus;
  public first_name?: string;
  public last_name?: string;
  public company_name?: string;
  public current_balance!: number;
  public pending_balance!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
  public last_login_at?: Date;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM(...Object.values(UserRole)),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM(...Object.values(UserStatus)),
      defaultValue: UserStatus.ACTIVE,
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
  },
  {
    sequelize,
    tableName: 'users',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['email']
      },
      {
        fields: ['role']
      },
      {
        fields: ['status']
      }
    ]
  }
);

export default User;
