'use strict';

const { Op } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'Authors',
      [
        {
          id: 'a0000001-0000-4000-8000-000000000001',
          name: 'Chinua Achebe',
          bio: 'Nigerian novelist celebrated for African literature.',
          birthDate: '1930-11-16',
          nationality: 'Nigerian',
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'a0000002-0000-4000-8000-000000000002',
          name: 'Ursula K. Le Guin',
          bio: 'American author of speculative fiction and essays.',
          birthDate: '1929-10-21',
          nationality: 'American',
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'a0000003-0000-4000-8000-000000000003',
          name: 'Haruki Murakami',
          bio: 'Japanese writer known for surreal, lyrical fiction.',
          birthDate: '1949-01-12',
          nationality: 'Japanese',
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'a0000004-0000-4000-8000-000000000004',
          name: 'Toni Morrison',
          bio: 'Nobel laureate; novels on African American life.',
          birthDate: '1931-02-18',
          nationality: 'American',
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'a0000005-0000-4000-8000-000000000005',
          name: 'Jorge Luis Borges',
          bio: 'Argentine short-story writer, poet, and librarian.',
          birthDate: '1899-08-24',
          nationality: 'Argentine',
          deletedAt: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
      {}
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Authors', {
      id: {
        [Op.in]: [
          'a0000001-0000-4000-8000-000000000001',
          'a0000002-0000-4000-8000-000000000002',
          'a0000003-0000-4000-8000-000000000003',
          'a0000004-0000-4000-8000-000000000004',
          'a0000005-0000-4000-8000-000000000005',
        ],
      },
    });
  },
};
