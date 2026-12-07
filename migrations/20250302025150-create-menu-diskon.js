'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('menu_diskons', {
      id_menu_diskon: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      id_menu: {
        type: Sequelize.INTEGER,
        references: {
          model: 'menus',
          key: 'id_menu'
        },
        allowNull: false
      },
      id_diskon: {
        type: Sequelize.INTEGER,
        references: {
          model: 'diskons',
          key: 'id_diskon'
        },
        allowNull: false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('menu_diskons');
  }
};