'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Book extends Model {
    static associate(models) {
      Book.belongsTo(models.Author, { foreignKey: 'authorId', as: 'author' });
      Book.belongsToMany(models.Category, {
        through: models.BookCategory,
        foreignKey: 'bookId',
        otherKey: 'categoryId',
        as: 'categories',
      });
    }
  }
  Book.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      title: {
        type: DataTypes.STRING(500),
        allowNull: false,
        validate: { notEmpty: true, len: [1, 500] },
      },
      description: { type: DataTypes.TEXT, allowNull: true },
      isbn: {
        type: DataTypes.STRING(32),
        allowNull: true,
        unique: true,
        validate: { len: [0, 32] },
      },
      publishedYear: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          min: 1000,
          max: new Date().getFullYear() + 1,
        },
      },
      pageCount: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: { min: 1 },
      },
      language: { type: DataTypes.STRING(50), allowNull: true },
      coverImageUrl: { type: DataTypes.STRING(2048), allowNull: true },
      authorId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Authors', key: 'id' },
      },
    },
    {
      sequelize,
      modelName: 'Book',
      tableName: 'Books',
    }
  );
  return Book;
};
