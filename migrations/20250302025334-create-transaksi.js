'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('transaksis', {
      id_transaksi: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      tanggal: {
        type: Sequelize.DATE
      },
      id_stan: {
        type: Sequelize.INTEGER,
        references: {
          model: 'stans',
          key: 'id_stan'
        },
        allowNull: false
      },
      id_siswa: {
        type: Sequelize.INTEGER,
        references: {
          model: 'siswas',
          key: 'id_siswa'
        },
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('belum dikonfirm','dimasak','diantar','sampai')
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
    await queryInterface.dropTable('transaksis');
  }
};