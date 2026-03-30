'use strict';

const { Op } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
const BOOK_IDS = [
  'b0000001-0000-4000-8000-000000000001',
  'b0000002-0000-4000-8000-000000000002',
  'b0000003-0000-4000-8000-000000000003',
  'b0000004-0000-4000-8000-000000000004',
  'b0000005-0000-4000-8000-000000000005',
  'b0000006-0000-4000-8000-000000000006',
  'b0000007-0000-4000-8000-000000000007',
  'b0000008-0000-4000-8000-000000000008',
  'b0000009-0000-4000-8000-000000000009',
  'b0000010-0000-4000-8000-000000000010',
  'b0000011-0000-4000-8000-000000000011',
  'b0000012-0000-4000-8000-000000000012',
  'b0000013-0000-4000-8000-000000000013',
  'b0000014-0000-4000-8000-000000000014',
  'b0000015-0000-4000-8000-000000000015',
  'b0000016-0000-4000-8000-000000000016',
  'b0000017-0000-4000-8000-000000000017',
  'b0000018-0000-4000-8000-000000000018',
  'b0000019-0000-4000-8000-000000000019',
  'b0000020-0000-4000-8000-000000000020',
];

const AUTHORS = [
  'a0000001-0000-4000-8000-000000000001',
  'a0000002-0000-4000-8000-000000000002',
  'a0000003-0000-4000-8000-000000000003',
  'a0000004-0000-4000-8000-000000000004',
  'a0000005-0000-4000-8000-000000000005',
];

const TITLES = [
  'Things Fall Apart',
  'The Left Hand of Darkness',
  'Kafka on the Shore',
  'Beloved',
  'Ficciones',
  'Arrow of God',
  'The Dispossessed',
  'Norwegian Wood',
  'Song of Solomon',
  'Labyrinths',
  'No Longer at Ease',
  'A Wizard of Earthsea',
  '1Q84',
  'The Bluest Eye',
  'The Aleph',
  'Anthills of the Savannah',
  'The Lathe of Heaven',
  'After Dark',
  'Sula',
  'The Book of Sand',
];

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const rows = TITLES.map((title, i) => ({
      id: BOOK_IDS[i],
      title,
      description: `Sample library entry for ${title}.`,
      isbn: `978000000${String(1000 + i)}`,
      publishedYear: 1960 + (i % 50),
      pageCount: 200 + i * 7,
      language: i % 3 === 0 ? 'English' : i % 3 === 1 ? 'Japanese' : 'Spanish',
      coverImageUrl: null,
      authorId: AUTHORS[i % AUTHORS.length],
      createdAt: now,
      updatedAt: now,
    }));

    await queryInterface.bulkInsert('Books', rows, {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Books', { id: { [Op.in]: BOOK_IDS } });
  },
};
