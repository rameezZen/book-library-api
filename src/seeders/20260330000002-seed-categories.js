'use strict';

const { Op } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const rows = [
      ['c0000001-0000-4000-8000-000000000001', 'Fiction', 'Novels and stories'],
      ['c0000002-0000-4000-8000-000000000002', 'Non-Fiction', 'Essays, biography, ideas'],
      ['c0000003-0000-4000-8000-000000000003', 'Science', 'Natural and formal sciences'],
      ['c0000004-0000-4000-8000-000000000004', 'History', 'Past events and societies'],
      ['c0000005-0000-4000-8000-000000000005', 'Fantasy', 'Magic and imaginary worlds'],
      ['c0000006-0000-4000-8000-000000000006', 'Mystery', 'Crime and detective fiction'],
      ['c0000007-0000-4000-8000-000000000007', 'Poetry', 'Verse and collections'],
      ['c0000008-0000-4000-8000-000000000008', 'Biography', 'Lives of real people'],
      ['c0000009-0000-4000-8000-000000000009', 'Philosophy', 'Ethics, logic, metaphysics'],
      ['c0000010-0000-4000-8000-000000000010', 'Short Stories', 'Compact narrative fiction'],
    ].map(([id, name, description]) => ({
      id,
      name,
      description,
      createdAt: now,
      updatedAt: now,
    }));

    await queryInterface.bulkInsert('Categories', rows, {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Categories', {
      id: {
        [Op.in]: [
          'c0000001-0000-4000-8000-000000000001',
          'c0000002-0000-4000-8000-000000000002',
          'c0000003-0000-4000-8000-000000000003',
          'c0000004-0000-4000-8000-000000000004',
          'c0000005-0000-4000-8000-000000000005',
          'c0000006-0000-4000-8000-000000000006',
          'c0000007-0000-4000-8000-000000000007',
          'c0000008-0000-4000-8000-000000000008',
          'c0000009-0000-4000-8000-000000000009',
          'c0000010-0000-4000-8000-000000000010',
        ],
      },
    });
  },
};
