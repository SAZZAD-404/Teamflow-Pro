import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export enum LoginStatus {
  SUCCESS = 'success',
  FAILED = 'failed'
}

export interface LoginHistoryAttributes {
  id: string;
  user_id?: string;
  ip_address?: string;
  user_agent?: string;
  status: LoginStatus;
  created_at?: Date;
}

export interface LoginHistoryCreationAttributes extends Optional<LoginHistoryAttributes, 'id' | 'created_at'> {}

class LoginHistory extends Model<LoginHistoryAttributes, LoginHistoryCreationAttributes> implements LoginHistoryAttributes {
  public id!: string;
  public user_id?: string;
  public ip_address?: string;
  public user_agent?: string;
  public status!: LoginStatus;
  public readonly created_at!: Date;
}

LoginHistory.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    ip_address: {
      type: DataTypes.INET,
      allowNull: true
    },
    user_agent: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM(...Object.values(LoginStatus)),
      allowNull: false
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false
    }
  },
  {
    sequelize,
    tableName: 'login_history',
    timestamps: true,
    updatedAt: false,
    underscored: true,
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['created_at']
      }
    ]
  }
);

export default LoginHistory;
