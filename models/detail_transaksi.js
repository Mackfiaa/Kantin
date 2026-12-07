'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class detail_transaksi extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.transaksi, { foreignKey: 'id_transaksi'});
      this.belongsTo(models.menu_diskon, { foreignKey: 'id_menu_diskon'});
      // define association here
    }
  }
  detail_transaksi.init({
    id_detail_transaksi: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.STRING
    },
    id_transaksi: DataTypes.INTEGER,
    id_menu_diskon: DataTypes.INTEGER,
    qty: DataTypes.INTEGER,
    harga_beli: DataTypes.DOUBLE
  }, {
    sequelize,
    modelName: 'detail_transaksi',
  });
  return detail_transaksi;
};