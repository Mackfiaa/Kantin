const { 
    detail_transaksi: detailTransaksiModel, 
    transaksi: transaksiModel, 
    menu: menuModel, 
    menu_diskon: menuDiskonModel, 
    diskon: diskonModel, 
    stan: stanModel
} = require('../models');
const { Op } = require('sequelize');
const PDFDocument = require('pdfkit');
const fs = require('fs');

// Get all detail transaksi dengan data transaksi dan info menu diskon (hanya nama menu, harga sebelum & sesudah diskon, nama diskon, serta total)
exports.getAllDetailTransaksi = async (req, res) => {
    try {
        let detailTransaksi = await detailTransaksiModel.findAll({
            attributes: ['id_detail_transaksi', 'qty'], // ambil field dasar detail_transaksi
            include: [
                {
                    model: transaksiModel,
                    as: 'transaksi', // alias harus sesuai dengan definisi model
                    attributes: ['id_transaksi', 'tanggal', 'status', 'id_stan', 'id_siswa']
                },
                {
                    model: menuDiskonModel,
                    as: 'menu_diskon',
                    attributes: ['id_menu_diskon'],
                    include: [
                        {
                            model: menuModel,
                            as: 'menu',
                            attributes: ['id_menu', 'nama_makanan', 'harga'] // hanya ambil yang diperlukan
                        },
                        {
                            model: diskonModel,
                            as: 'diskon',
                            attributes: ['nama_diskon', 'presentase_diskon']
                        }
                    ]
                }
            ]
        });

        // Transform data untuk menghasilkan output yang diinginkan:
        // - Tampilkan transaksi secara utuh
        // - Dari menu_diskon, tampilkan: nama makanan, harga sebelum diskon, harga setelah diskon (dihitung), dan nama diskon.
        // - Tambahkan field "total" yang merupakan (harga setelah diskon * qty)
        let result = detailTransaksi.map(item => {
            const transaksi = item.transaksi;
            const qty = item.qty;
            const menuDiskon = item.menu_diskon;
            const menu = menuDiskon.menu;
            const diskon = menuDiskon.diskon;

            // Harga sebelum diskon berasal dari menu.harga
            const hargaSebelum = menu.harga;
            // Harga setelah diskon dihitung dengan rumus:
            // harga_setelah = harga_sblm - (harga_sblm * presentase_diskon/100)
            const hargaSetelah = Math.round(hargaSebelum - (hargaSebelum * diskon.presentase_diskon / 100));
            // Total harga untuk detail ini:
            const total = hargaSetelah * qty;

            return {
                id_detail_transaksi: item.id_detail_transaksi,
                transaksi, // memuat id_transaksi, tanggal, status, dll.
                menu: {
                    id_menu: menu.id_menu,
                    nama_makanan: menu.nama_makanan,
                    harga_sebelum_diskon: hargaSebelum,
                    harga_setelah_diskon: hargaSetelah,
                    nama_diskon: diskon.nama_diskon
                },
                qty,
                total
            };
        });

        return res.json({ success: true, data: result, message: 'All detail transaksi have been loaded' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

// Get histori transaksi siswa berdasarkan bulan dan tahun
exports.getHistoriTransaksiByBulan = async (req, res) => {
    try {
        const { id_siswa } = req.params;
        const { bulan, tahun } = req.query;

        if (!bulan || !tahun) {
            return res.json({ success: false, message: 'Parameter bulan dan tahun wajib diisi' });
        }

        const detailTransaksi = await detailTransaksiModel.findAll({
            attributes: ['id_detail_transaksi', 'qty'],
            include: [
                {
                    model: transaksiModel,
                    as: 'transaksi',
                    attributes: ['id_transaksi', 'tanggal', 'status', 'id_stan', 'id_siswa'],
                    where: {
                        id_siswa,
                        tanggal: {
                            [Op.and]: [
                                { [Op.gte]: new Date(`${tahun}-${bulan}-01`) },
                                { [Op.lt]: new Date(`${tahun}-${parseInt(bulan) + 1}-01`) }
                            ]
                        }
                    }
                },
                {
                    model: menuDiskonModel,
                    as: 'menu_diskon',
                    attributes: ['id_menu_diskon'],
                    include: [
                        {
                            model: menuModel,
                            as: 'menu',
                            attributes: ['id_menu', 'nama_makanan', 'harga']
                        },
                        {
                            model: diskonModel,
                            as: 'diskon',
                            attributes: ['nama_diskon', 'presentase_diskon']
                        }
                    ]
                }
            ]
        });

        const result = detailTransaksi.map(item => {
            const transaksi = item.transaksi;
            const qty = item.qty;
            const menu = item.menu_diskon.menu;
            const diskon = item.menu_diskon.diskon;

            const hargaSebelum = menu.harga;
            const hargaSetelah = Math.round(hargaSebelum - (hargaSebelum * diskon.presentase_diskon / 100));
            const total = hargaSetelah * qty;

            return {
                id_detail_transaksi: item.id_detail_transaksi,
                transaksi,
                menu: {
                    id_menu: menu.id_menu,
                    nama_makanan: menu.nama_makanan,
                    harga_sebelum_diskon: hargaSebelum,
                    harga_setelah_diskon: hargaSetelah,
                    nama_diskon: diskon.nama_diskon
                },
                qty,
                total
            };
        });

        return res.json({ success: true, data: result, message: 'Histori transaksi berhasil dimuat' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

// Get histori transaksi berdasarkan id_stan, bulan, dan tahun
exports.getHistoriTransaksiStanByBulan = async (req, res) => {
    try {
        const { id_stan } = req.params;
        const { bulan, tahun } = req.query;

        if (!bulan || !tahun) {
            return res.json({ success: false, message: 'Parameter bulan dan tahun wajib diisi' });
        }

        const detailTransaksi = await detailTransaksiModel.findAll({
            attributes: ['id_detail_transaksi', 'qty'],
            include: [
                {
                    model: transaksiModel,
                    as: 'transaksi',
                    attributes: ['id_transaksi', 'tanggal', 'status', 'id_stan', 'id_siswa'],
                    where: {
                        id_stan,
                        tanggal: {
                            [Op.and]: [
                                { [Op.gte]: new Date(`${tahun}-${bulan}-01`) },
                                { [Op.lt]: new Date(`${tahun}-${parseInt(bulan) + 1}-01`) }
                            ]
                        }
                    }
                },
                {
                    model: menuDiskonModel,
                    as: 'menu_diskon',
                    attributes: ['id_menu_diskon'],
                    include: [
                        {
                            model: menuModel,
                            as: 'menu',
                            attributes: ['id_menu', 'nama_makanan', 'harga']
                        },
                        {
                            model: diskonModel,
                            as: 'diskon',
                            attributes: ['nama_diskon', 'presentase_diskon']
                        }
                    ]
                }
            ]
        });

        const result = detailTransaksi.map(item => {
            const transaksi = item.transaksi;
            const qty = item.qty;
            const menu = item.menu_diskon.menu;
            const diskon = item.menu_diskon.diskon;

            const hargaSebelum = menu.harga;
            const hargaSetelah = Math.round(hargaSebelum - (hargaSebelum * diskon.presentase_diskon / 100));
            const total = hargaSetelah * qty;

            return {
                id_detail_transaksi: item.id_detail_transaksi,
                transaksi,
                menu: {
                    id_menu: menu.id_menu,
                    nama_makanan: menu.nama_makanan,
                    harga_sebelum_diskon: hargaSebelum,
                    harga_setelah_diskon: hargaSetelah,
                    nama_diskon: diskon.nama_diskon
                },
                qty,
                total
            };
        });

        return res.json({ success: true, data: result, message: 'Histori transaksi stan berhasil dimuat' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};


// Get detail transaksi by ID
exports.getDetailTransaksiById = async (req, res) => {
    try {
        let { id } = req.params;
        let item = await detailTransaksiModel.findOne({
            where: { id_detail_transaksi: id },
            attributes: ['id_detail_transaksi', 'qty'],
            include: [
                {
                    model: transaksiModel,
                    as: 'transaksi',
                    attributes: ['id_transaksi', 'tanggal', 'status', 'id_stan', 'id_siswa']
                },
                {
                    model: menuDiskonModel,
                    as: 'menu_diskon',
                    attributes: ['id_menu_diskon'],
                    include: [
                        {
                            model: menuModel,
                            as: 'menu',
                            attributes: ['id_menu', 'nama_makanan', 'harga']
                        },
                        {
                            model: diskonModel,
                            as: 'diskon',
                            attributes: ['nama_diskon', 'presentase_diskon']
                        }
                    ]
                }
            ]
        });

        if (!item) {
            return res.json({ success: false, message: 'Detail transaksi not found' });
        }

        const transaksi = item.transaksi;
        const qty = item.qty;
        const menuDiskon = item.menu_diskon;
        const menu = menuDiskon.menu;
        const diskon = menuDiskon.diskon;

        const hargaSebelum = menu.harga;
        const hargaSetelah = Math.round(hargaSebelum - (hargaSebelum * diskon.presentase_diskon / 100));
        const total = hargaSetelah * qty;

        let result = {
            id_detail_transaksi: item.id_detail_transaksi,
            transaksi,
            menu: {
                id_menu: menu.id_menu,
                nama_makanan: menu.nama_makanan,
                harga_sebelum_diskon: hargaSebelum,
                harga_setelah_diskon: hargaSetelah,
                nama_diskon: diskon.nama_diskon
            },
            qty,
            total
        };

        return res.json({ success: true, data: result, message: 'Detail transaksi has been loaded' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};


// Get recap pemasukan stan per bulan
exports.getRekapPemasukanStanByBulan = async (req, res) => {
    try {
        const { id_stan } = req.params;
        const { bulan, tahun } = req.query;

        if (!bulan || !tahun) {
            return res.json({ success: false, message: 'Parameter bulan dan tahun wajib diisi' });
        }

        const detailTransaksi = await detailTransaksiModel.findAll({
            attributes: ['qty'],
            include: [
                {
                    model: transaksiModel,
                    as: 'transaksi',
                    attributes: ['tanggal'],
                    where: {
                        id_stan,
                        tanggal: {
                            [Op.and]: [
                                { [Op.gte]: new Date(`${tahun}-${bulan}-01`) },
                                { [Op.lt]: new Date(`${tahun}-${parseInt(bulan) + 1}-01`) }
                            ]
                        }
                    }
                },
                {
                    model: menuDiskonModel,
                    as: 'menu_diskon',
                    include: [
                        {
                            model: menuModel,
                            as: 'menu',
                            attributes: ['harga']
                        },
                        {
                            model: diskonModel,
                            as: 'diskon',
                            attributes: ['presentase_diskon']
                        }
                    ]
                }
            ]
        });

        let totalPemasukan = 0;

        detailTransaksi.forEach(item => {
            const harga = item.menu_diskon.menu.harga;
            const diskon = item.menu_diskon.diskon.presentase_diskon;
            const qty = item.qty;
            const hargaSetelahDiskon = Math.round(harga - (harga * diskon / 100));
            totalPemasukan += hargaSetelahDiskon * qty;
        });

        return res.json({ 
            success: true, 
            data: { 
                id_stan, 
                bulan, 
                tahun, 
                total_pemasukan: totalPemasukan 
            }, 
            message: 'Rekap pemasukan stan berhasil dimuat' 
        });

    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};


// Find detail transaksi by keyword
exports.findDetailTransaksi = async (req, res) => {
    try {
        let keyword = req.params.key;
        let detailTransaksi = await detailTransaksiModel.findAll({
            attributes: ['id_detail_transaksi', 'id_transaksi', 'id_menu_diskon', 'qty', 'harga_beli'],
            where: {
                [Op.or]: [
                    { id_detail_transaksi: { [Op.substring]: keyword } },
                    { qty: { [Op.substring]: keyword } },
                    { harga_beli: { [Op.substring]: keyword } }
                ]
            },
            include: [
                {
                    model: transaksiModel,
                    as: 'transaksi',
                    attributes: ['id_transaksi', 'tanggal', 'status', 'id_stan', 'id_siswa']
                },
                {
                    model: menuDiskonModel,
                    as: 'menu_diskon',
                    attributes: ['id_menu_diskon'],
                    include: [
                        {
                            model: menuModel,
                            as: 'menu',
                            attributes: ['id_menu', 'nama_makanan', 'harga', 'jenis', 'foto', 'deskripsi']
                        },
                        {
                            model: diskonModel,
                            as: 'diskon',
                            attributes: ['id_diskon', 'nama_diskon', 'presentase_diskon', 'tanggal_awal', 'tanggal_akhir']
                        }
                    ]
                }
            ]
        });
        return res.json({ success: true, data: detailTransaksi, message: 'Matching detail transaksi have been loaded' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

// Add a new detail transaksi
exports.addDetailTransaksi = async (req, res) => {
    try {
      const { id_transaksi, items } = req.body;
  
      if (!id_transaksi || !Array.isArray(items) || items.length === 0) {
        return res.json({ success: false, message: 'Data tidak lengkap' });
      }
  
      const transaksi = await transaksiModel.findOne({ where: { id_transaksi } });
      if (!transaksi) return res.json({ success: false, message: 'Transaction not found' });
  
      let hasilDetail = [];
  
      for (const item of items) {
        const { id_menu_diskon, qty } = item;
  
        const menuDiskon = await menuDiskonModel.findOne({
          where: { id_menu_diskon },
          include: [
            { model: menuModel, as: 'menu', attributes: ['harga'] },
            { model: diskonModel, as: 'diskon', attributes: ['presentase_diskon'] }
          ]
        });
  
        if (!menuDiskon) {
          return res.json({ success: false, message: `Menu discount with ID ${id_menu_diskon} not found` });
        }
  
        const harga = menuDiskon.menu.harga;
        const diskon = menuDiskon.diskon.presentase_diskon;
        const hargaDiskon = Math.round(harga - (harga * diskon / 100));
        const harga_beli = hargaDiskon * qty;
  
        const detail = await detailTransaksiModel.create({
          id_transaksi,
          id_menu_diskon,
          qty,
          harga_beli
        });
  
        hasilDetail.push(detail);
      }
  
      return res.json({
        success: true,
        message: 'Detail transaksi berhasil ditambahkan',
        data: hasilDetail
      });
  
    } catch (error) {
      return res.json({ success: false, message: error.message });
    }
  };
  
  


// Update detail transaksi
exports.updateDetailTransaksi = async (req, res) => {
    try {
        let { id_detail_transaksi } = req.params;
        // Input: id_transaksi, id_menu_diskon, dan qty (harga_beli dihitung ulang)
        let { id_transaksi, id_menu_diskon, qty } = req.body;

        // Validasi transaksi
        let transaksi = await transaksiModel.findOne({ where: { id_transaksi } });
        if (!transaksi) return res.json({ success: false, message: 'Transaction not found' });

        // Validasi menu_diskon
        let menuDiskon = await menuDiskonModel.findOne({
            where: { id_menu_diskon },
            include: [
                { model: menuModel, as: 'menu', attributes: ['harga'] },
                { model: diskonModel, as: 'diskon', attributes: ['presentase_diskon'] }
            ]
        });
        if (!menuDiskon) return res.json({ success: false, message: 'Menu discount not found' });

        // Hitung ulang harga_beli
        let originalPrice = menuDiskon.menu.harga;
        let discountPercent = menuDiskon.diskon.presentase_diskon;
        let discountedPrice = Math.round(originalPrice - (originalPrice * discountPercent / 100));
        let harga_beli = discountedPrice * qty;

        let updatedDetailTransaksi = await detailTransaksiModel.update(
            { id_transaksi, id_menu_diskon, qty, harga_beli },
            { where: { id_detail_transaksi } }
        );

        if (updatedDetailTransaksi[0] === 0) {
            return res.json({ success: false, message: 'Detail transaksi not found' });
        }

        return res.json({ success: true, message: 'Detail transaksi has been updated' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

// Delete detail transaksi
exports.deleteDetailTransaksi = async (req, res) => {
    try {
        let { id_detail_transaksi } = req.params;
        let deletedDetailTransaksi = await detailTransaksiModel.destroy({ where: { id_detail_transaksi } });

        if (deletedDetailTransaksi === 0) {
            return res.json({ success: false, message: 'Detail transaksi not found' });
        }

        return res.json({ success: true, message: 'Detail transaksi has been deleted' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
};

exports.cetakNota = async (req, res) => {
    try {
        const { id } = req.params;

        const detailTransaksi = await detailTransaksiModel.findOne({
            where: { id_detail_transaksi: id },
            attributes: ['id_detail_transaksi', 'qty'],
            include: [
                {
                    model: transaksiModel,
                    as: 'transaksi',
                    attributes: ['id_transaksi', 'tanggal', 'status', 'id_stan', 'id_siswa']
                },
                {
                    model: menuDiskonModel,
                    as: 'menu_diskon',
                    attributes: ['id_menu_diskon'],
                    include: [
                        {
                            model: menuModel,
                            as: 'menu',
                            attributes: ['id_menu', 'nama_makanan', 'harga']
                        },
                        {
                            model: diskonModel,
                            as: 'diskon',
                            attributes: ['nama_diskon', 'presentase_diskon']
                        }
                    ]
                }
            ]
        });

        if (!detailTransaksi) {
            return res.status(404).json({ success: false, message: 'Detail transaksi tidak ditemukan' });
        }

        const { transaksi, menu_diskon, qty } = detailTransaksi;
        const { menu, diskon } = menu_diskon;
        const hargaSebelum = menu.harga;
        const hargaSetelah = diskon
            ? Math.round(hargaSebelum - (hargaSebelum * diskon.presentase_diskon / 100))
            : hargaSebelum;
        const total = hargaSetelah * qty;

        const doc = new PDFDocument({ size: [300, 600], margin: 20 });

        const formatRupiah = (angka) =>
            'Rp ' + angka.toLocaleString('id-ID', { minimumFractionDigits: 0 });

        const tanggalStr = new Date(transaksi.tanggal).toLocaleDateString('id-ID');

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename=nota_${id}.pdf`);
        doc.pipe(res);

        const line = () => {
            doc.moveDown(0.5).font('Courier').text('-------------------------------------------');
        };

        // Header
        doc.fontSize(14).font('Helvetica-Bold').text('Nota Pemesanan', { align: 'center' });
        doc.fontSize(10).font('Helvetica').text('Kantin SMK Telkom Malang', { align: 'center' });
        doc.moveDown(1);
        line();

        // Info Transaksi
        doc.fontSize(10).font('Helvetica');
        doc.text(`Tanggal                 : ${tanggalStr}`);
        doc.text(`No. Pemesanan    : ${transaksi.id_transaksi}`);
        line();

        // Detail Menu
        doc.font('Helvetica-Bold').text(`${menu.nama_makanan}`, { align: 'left' });
        doc.moveDown(0.5);

        doc.font('Helvetica').text(`Harga Asli               : ${formatRupiah(hargaSebelum)}`);
        if (diskon) {
            doc.text(`Diskon                     : ${diskon.nama_diskon} (${diskon.presentase_diskon}%)`);
            doc.text(`Harga Diskon          : ${formatRupiah(hargaSetelah)}`);
        }

        doc.text(`Jumlah                    : ${qty}`);
        doc.text(`Subtotal                  : ${formatRupiah(total)}`);
        line();

        // Total
        doc.font('Helvetica-Bold').text(`TOTAL                     : ${formatRupiah(total)}`);
        line();

        // Footer
        doc.moveDown(0.5);
        // doc.fontSize(10).font('Helvetica').text('Link Kritik dan Saran:', { align: 'center' });
        doc.fontSize(10).text('Link Kritik dan Saran:', { align: 'center' });
        doc.font('Helvetica-Oblique').text('kantinmoklet.com', { align: 'center' });
        doc.moveDown(1);
        doc.font('Helvetica-Bold').text('TERIMA KASIH', { align: 'center' });

        doc.end();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: error.message });
    }
};


// Route untuk mencetak nota berdasarkan id_detail_transaksi
// exports.cetakNota = async (req, res) => {
//     try {
//         const { id } = req.params;

//         const detailTransaksi = await detailTransaksiModel.findOne({
//             where: { id_detail_transaksi: id },
//             attributes: ['id_detail_transaksi', 'qty'],
//             include: [
//                 {
//                     model: transaksiModel,
//                     as: 'transaksi',
//                     attributes: ['id_transaksi', 'tanggal', 'status', 'id_stan', 'id_siswa']
//                 },
//                 {
//                     model: menuDiskonModel,
//                     as: 'menu_diskon',
//                     attributes: ['id_menu_diskon'],
//                     include: [
//                         {
//                             model: menuModel,
//                             as: 'menu',
//                             attributes: ['id_menu', 'nama_makanan', 'harga']
//                         },
//                         {
//                             model: diskonModel,
//                             as: 'diskon',
//                             attributes: ['nama_diskon', 'presentase_diskon']
//                         }
//                     ]
//                 }
//             ]
//         });

//         if (!detailTransaksi) {
//             return res.json({ success: false, message: 'Detail transaksi tidak ditemukan' });
//         }
        
//         const transaksi = detailTransaksi.transaksi;
//         const menu = detailTransaksi.menu_diskon.menu;
//         const diskon = detailTransaksi.menu_diskon.diskon;
//         const qty = detailTransaksi.qty;
//         const hargaSebelum = menu.harga;
//         const hargaSetelah = Math.round(hargaSebelum - (hargaSebelum * diskon.presentase_diskon / 100));
//         const total = hargaSetelah * qty;

//         const doc = new PDFDocument({
//             size: [300, 600],
//             margin: 20
//         });

//         const filePath = `./notas/nota_${id}.pdf`;

//         doc.pipe(fs.createWriteStream(filePath));
//         doc.pipe(res);

//         const formatRupiah = (angka) =>
//             'Rp ' + angka.toLocaleString('id-ID', { minimumFractionDigits: 0 });

//         const line = () => {
//             doc.moveDown(0.3).font('Courier').text('-------------------------------------------');
//         };

//         // Header
//         doc.moveDown(1);
//         doc.fontSize(14).font('Helvetica-Bold').text('Nota Pemesanan', { align: 'center' });
//         doc.fontSize(10).font('Helvetica').text('Kantin SMK Telkom Malang', { align: 'center' });
//         doc.moveDown(1);
//         line();

//         // Tanggal dan kasir
//         const tgl = new Date(transaksi.tanggal);
//         const tanggalStr = tgl.toISOString().split('T')[0];
//         //const waktuStr = tgl.toTimeString().split('T')[0];

//         doc.text(`${tanggalStr}`);
//         //doc.text(`${waktuStr}`);
//         doc.text(`No.Pemesanan:${transaksi.id_transaksi}`);
//         line();

//         // Detail item
//         doc.font('Helvetica-Bold').text(menu.nama_makanan);
//         doc.moveDown(1);
//         doc.font('Helvetica').text(`Harga Asli                                                       ${formatRupiah(hargaSebelum)}`);
//         doc.moveDown(1);
//         doc.font('Helvetica').text(`Harga Diskon                                                  ${formatRupiah(hargaSetelah)}`);
//         doc.moveDown(1);
//         doc.font('Helvetica').text(`Jumlah Pesanan                                        ${qty} x ${formatRupiah(hargaSetelah)}`);
//         doc.moveDown(1);
//         doc.font('Helvetica').text(`                                                                   = ${formatRupiah(total)}`);
//         line();

//         // Total
//         doc.text(`Total                          ${formatRupiah(total)}`);
        
//         line();

//         // Footer
//         doc.moveDown(0.5);
//         doc.fontSize(10).text('Link Kritik dan Saran:', { align: 'center' });
//         doc.font('Helvetica-Oblique').text('kantinmoklet.com', { align: 'center' });
//         doc.moveDown(1);

//         doc.font('Helvetica-Bold').text('TERIMA KASIH', { align: 'center' });

//         doc.end();
//     } catch (error) {
//         return res.json({ success: false, message: error.message });
//     }
// };
