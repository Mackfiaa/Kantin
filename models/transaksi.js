'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class transaksi extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.hasMany(models.detail_transaksi,{
        foreignKey: "id_transaksi", as:"transaksiDetail_transaksi"
      })
      this.belongsTo(models.stan, { foreignKey: 'id_stan'});
      this.belongsTo(models.siswa, {foreignKey: 'id_siswa'});
      // define association here
    }
  }
  transaksi.init({
    id_transaksi: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    tanggal: DataTypes.DATE,
    id_stan: DataTypes.INTEGER,
    id_siswa: DataTypes.INTEGER,
    status: DataTypes.ENUM('belum dikonfirm','dimasak','diantar','sampai')
  }, {
    sequelize,
    modelName: 'transaksi',
  });
  return transaksi;
};