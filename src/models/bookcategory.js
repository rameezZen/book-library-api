'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class BookCategory extends Model {
    static associate() {}
  }
  BookCategory.init(
    {
      bookId: {
        type: DataTypes.UUID,
        allowNull: false,
        primaryKey: true,
        references: { model: 'Books', key: 'id' },
      },
      categoryId: {
        type: DataTypes.UUID,
        allowNull: false,
        primaryKey: true,
        references: { model: 'Categories', key: 'id' },
      },
    },
    {
      sequelize,
      modelName: 'BookCategory',
      tableName: 'BookCategories',
      timestamps: true,
    }
  );
  return BookCategory;
};
