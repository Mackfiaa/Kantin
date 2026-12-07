'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class menu_diskon extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.hasMany(models.menu_diskon,{
        foreignKey: "id_menu_diskon", as:"menu_diskonDetail_transaksi"
      })
      this.belongsTo(models.menu, { foreignKey: 'id_menu'});
      this.belongsTo(models.diskon, { foreignKey: 'id_diskon'});
      // define association here
    }
  }
  menu_diskon.init({
    id_menu_diskon: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    id_menu: DataTypes.INTEGER,
    id_diskon: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'menu_diskon',
  });
  return menu_diskon;
};