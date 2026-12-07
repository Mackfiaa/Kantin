'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('detail_transaksis', {
      id_detail_transaksi: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      id_transaksi: {
        type: Sequelize.INTEGER,
        references: {
          model: 'transaksis',
          key: 'id_transaksi'
        },
        allowNull: false
      },
      id_menu_diskon: {
        type: Sequelize.INTEGER,
        references: {
          model: 'menu_diskons',
          key: 'id_menu_diskon'
        },
        allowNull: false
      },
      qty: {
        type: Sequelize.INTEGER
      },
      harga_beli: {
        type: Sequelize.DOUBLE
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
    await queryInterface.dropTable('detail_transaksis');
  }
};