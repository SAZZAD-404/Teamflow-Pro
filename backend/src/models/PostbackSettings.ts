import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export enum PostbackMethod {
  GET = 'GET',
  POST = 'POST'
}

export interface PostbackSettingsAttributes {
  id: string;
  publisher_id: string;
  postback_url: string;
  method: PostbackMethod;
  enabled: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface PostbackSettingsCreationAttributes 
  extends Optional<PostbackSettingsAttributes, 'id' | 'method' | 'enabled' | 'created_at' | 'updated_at'> {}

class PostbackSettings extends Model<PostbackSettingsAttributes, PostbackSettingsCreationAttributes> 
  implements PostbackSettingsAttributes {
  public id!: string;
  public publisher_id!: string;
  public postback_url!: string;
  public method!: PostbackMethod;
  public enabled!: boolean;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

PostbackSettings.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    publisher_id: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    postback_url: {
      type: DataTypes.STRING(500),
      allowNull: false,
      validate: {
        isUrl: true
      }
    },
    method: {
      type: DataTypes.ENUM(...Object.values(PostbackMethod)),
      defaultValue: PostbackMethod.GET,
      allowNull: false
    },
    enabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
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
    tableName: 'postback_settings',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['publisher_id']
      }
    ]
  }
);

export default PostbackSettings;
