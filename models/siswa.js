'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class siswa extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.hasMany(models.transaksi,{
        foreignKey: "id_siswa", as:"siswaTransaksi"
      })
      this.belongsTo(models.user, { foreignKey: 'id_user'});
      // define association here
    }
  }
  siswa.init({
    id_siswa: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    nama_siswa: DataTypes.STRING,
    alamat: DataTypes.STRING,
    telp: DataTypes.STRING,
    id_user: DataTypes.INTEGER,
    foto: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'siswa',
  });
  return siswa;
};