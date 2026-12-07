const express = require('express');
const app = express();
app.use(express.json());

const transaksiController = require('../controllers/transaksi.controller');
const { authorize } = require('../controllers/auth.controller');
const { IsSiswa, IsStan } = require('../middlewares/role-validation');

app.get('/', transaksiController.getAllTransaksi);
app.get('/search/:key', transaksiController.findTransaksi);
app.post('/', transaksiController.addTransaksi);
app.put('/:id_transaksi', authorize, IsStan,transaksiController.updateTransaksi);
app.get('/siswa', authorize, IsStan, transaksiController.getTransaksiBySiswa);

module.exports = app;
