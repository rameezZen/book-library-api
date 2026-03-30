'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Author extends Model {
    static associate(models) {
      Author.hasMany(models.Book, { foreignKey: 'authorId', as: 'books' });
    }
  }
  Author.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: { notEmpty: true, len: [1, 255] },
      },
      bio: { type: DataTypes.TEXT, allowNull: true },
      birthDate: { type: DataTypes.DATEONLY, allowNull: true },
      nationality: { type: DataTypes.STRING(100), allowNull: true },
    },
    {
      sequelize,
      modelName: 'Author',
      tableName: 'Authors',
      paranoid: true,
      deletedAt: 'deletedAt',
    }
  );
  return Author;
};
