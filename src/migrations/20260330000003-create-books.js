'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Books', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      title: {
        type: Sequelize.STRING(500),
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      isbn: {
        type: Sequelize.STRING(32),
        allowNull: true,
        unique: true,
      },
      publishedYear: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      pageCount: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      language: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },
      coverImageUrl: {
        type: Sequelize.STRING(2048),
        allowNull: true,
      },
      authorId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Authors', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
    await queryInterface.addIndex('Books', ['authorId']);
    await queryInterface.addIndex('Books', ['publishedYear']);
    await queryInterface.addIndex('Books', ['title']);
    await queryInterface.addIndex('Books', ['isbn']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Books');
  },
};
