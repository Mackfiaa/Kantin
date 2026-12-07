'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class diskon extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.hasOne(models.menu_diskon,{
        foreignKey: "id_diskon", as:"diskonMenu_diskon"
      })
      this.belongsTo(models.stan, { foreignKey: 'id_stan'});
      // define association here
    }
  }
  diskon.init({
    id_diskon: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    nama_diskon: DataTypes.STRING,
    presentase_diskon: DataTypes.DOUBLE,
    tanggal_awal: DataTypes.DATE,
    tanggal_akhir: DataTypes.DATE,
    id_stan: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'diskon',
  });
  return diskon;
};