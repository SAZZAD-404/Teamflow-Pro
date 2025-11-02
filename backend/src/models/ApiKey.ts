import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface ApiKeyAttributes {
  id: string;
  user_id: string;
  key_hash: string;
  name?: string;
  last_used_at?: Date;
  created_at?: Date;
  expires_at?: Date;
}

export interface ApiKeyCreationAttributes 
  extends Optional<ApiKeyAttributes, 'id' | 'created_at' | 'last_used_at' | 'expires_at'> {}

class ApiKey extends Model<ApiKeyAttributes, ApiKeyCreationAttributes> 
  implements ApiKeyAttributes {
  public id!: string;
  public user_id!: string;
  public key_hash!: string;
  public name?: string;
  public last_used_at?: Date;
  public readonly created_at!: Date;
  public expires_at?: Date;
}

ApiKey.init(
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
    key_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    last_used_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'api_keys',
    timestamps: false,
    underscored: true,
    indexes: [
      {
        fields: ['user_id']
      },
      {
        unique: true,
        fields: ['key_hash']
      }
    ]
  }
);

export default ApiKey;
