'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class menu extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.hasMany(models.menu_diskon,{
        foreignKey: "id_menu", as:"menuMenu_diskon"
      })
      this.hasMany(models.detail_transaksi,{
        foreignKey: "id_menu", as:"menuDetail_transaksi"
      })
      this.belongsTo(models.stan, { foreignKey: 'id_stan'});
      // define association here
    }
  }
  menu.init({
    id_menu: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    nama_makanan: DataTypes.STRING,
    harga: DataTypes.DOUBLE,
    jenis: DataTypes.ENUM('makanan','minuman'),
    foto: DataTypes.STRING,
    deskripsi: DataTypes.STRING,
    id_stan: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'menu',
  });
  return menu;
};