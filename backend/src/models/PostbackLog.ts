import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export enum PostbackStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
  PENDING = 'pending'
}

export interface PostbackLogAttributes {
  id: string;
  publisher_id: string;
  conversion_id: string;
  url: string;
  request_params?: string;
  response_code?: number;
  response_body?: string;
  status: PostbackStatus;
  retry_count: number;
  created_at?: Date;
}

export interface PostbackLogCreationAttributes 
  extends Optional<PostbackLogAttributes, 'id' | 'retry_count' | 'created_at'> {}

class PostbackLog extends Model<PostbackLogAttributes, PostbackLogCreationAttributes> 
  implements PostbackLogAttributes {
  public id!: string;
  public publisher_id!: string;
  public conversion_id!: string;
  public url!: string;
  public request_params?: string;
  public response_code?: number;
  public response_body?: string;
  public status!: PostbackStatus;
  public retry_count!: number;
  public readonly created_at!: Date;
}

PostbackLog.init(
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
    conversion_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'conversions',
        key: 'id'
      }
    },
    url: {
      type: DataTypes.STRING(500),
      allowNull: false
    },
    request_params: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    response_code: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    response_body: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM(...Object.values(PostbackStatus)),
      allowNull: false
    },
    retry_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false
    }
  },
  {
    sequelize,
    tableName: 'postback_logs',
    timestamps: false,
    underscored: true,
    indexes: [
      {
        fields: ['publisher_id']
      },
      {
        fields: ['conversion_id']
      },
      {
        fields: ['created_at']
      }
    ]
  }
);

export default PostbackLog;
