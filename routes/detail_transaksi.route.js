const express = require('express');
const router = express.Router();
const detailTransaksiController = require('../controllers/detail_transaksi.controller');
const { authorize } = require('../controllers/auth.controller');
const { IsSiswa, IsStan } = require('../middlewares/role-validation');

// All detail transaksi
router.get('/', authorize, IsStan, detailTransaksiController.getAllDetailTransaksi);

// Histori transaksi siswa per bulan
router.get('/histori-siswa/:id_siswa', authorize, IsSiswa, detailTransaksiController.getHistoriTransaksiByBulan);

// Histori transaksi stan per bulan
router.get('/histori-stan/:id_stan', authorize, IsStan, detailTransaksiController.getHistoriTransaksiStanByBulan);

router.get('/rekap-pemasukan/:id_stan', authorize, IsStan, detailTransaksiController.getRekapPemasukanStanByBulan);

// Get detail transaksi by ID
router.get('/detail/:id', detailTransaksiController.getDetailTransaksiById);

// Search detail transaksi by keyword
router.get('/search/:key', detailTransaksiController.findDetailTransaksi);

// Create, update, delete
router.post('/', detailTransaksiController.addDetailTransaksi);
router.put('/:id_detail_transaksi', authorize, IsStan, detailTransaksiController.updateDetailTransaksi);
router.delete('/:id_detail_transaksi', authorize, IsStan, detailTransaksiController.deleteDetailTransaksi);

router.get('/cetak-nota/:id', detailTransaksiController.cetakNota);

module.exports = router;
