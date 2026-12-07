const { transaksi: transaksiModel, stan: stanModel, siswa: siswaModel } = require('../models/index');
const { Op } = require('sequelize');

// Get all transactions with stall and student info
exports.getAllTransaksi = async (request, response) => {
    try {
        let transaksi = await transaksiModel.findAll({
            attributes: ['id_transaksi', 'tanggal', 'status', 'id_stan', 'id_siswa'],
            include: [
                {
                    model: stanModel,
                    attributes: ['id_stan', 'nama_stan', 'nama_pemilik', 'telp', 'id_user']
                },
                {
                    model: siswaModel,
                    attributes: ['id_siswa', 'nama_siswa', 'alamat', 'telp', 'foto', 'id_user']
                }
            ]
        });
        return response.json({ success: true, data: transaksi, message: 'All transactions have been loaded' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};

// Find transactions by keyword
exports.findTransaksi = async (request, response) => {
    try {
        let keyword = request.params.key;
        let transaksi = await transaksiModel.findAll({
            attributes: ['id_transaksi', 'tanggal', 'status', 'id_stan', 'id_siswa'],
            where: {
                [Op.or]: [
                    { status: { [Op.substring]: keyword } }
                ]
            },
            include: [
                {
                    model: stanModel,
                    attributes: ['id_stan', 'nama_stan', 'nama_pemilik', 'telp', 'id_user']
                },
                {
                    model: siswaModel,
                    attributes: ['id_siswa', 'nama_siswa', 'alamat', 'telp', 'foto', 'id_user']
                }
            ]
        });
        return response.json({ success: true, data: transaksi, message: 'Matching transactions have been loaded' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};

// Add a new transaction with manual status input
exports.addTransaksi = async (request, response) => {
    try {
        let { id_stan, id_siswa, tanggal, status } = request.body;

        // Pastikan status diinput oleh user
        if (!status) {
            return response.json({ success: false, message: 'Status is required' });
        }

        let stan = await stanModel.findOne({ where: { id_stan } });
        if (!stan) return response.json({ success: false, message: 'Stall not found' });

        let siswa = await siswaModel.findOne({ where: { id_siswa } });
        if (!siswa) return response.json({ success: false, message: 'Student not found' });

        let newTransaksi = await transaksiModel.create({
            id_stan,
            id_siswa,
            tanggal,
            status  // Nilai status diambil dari input user
        });

        return response.json({ success: true, data: newTransaksi, message: 'New transaction has been inserted' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};

// Update transaction status (PUT) dengan input manual
// Update transaction status (PUT) dengan input manual tanpa pemeriksaan autentikasi
exports.updateTransaksi = async (request, response) => {
    try {
        let { id_transaksi } = request.params;
        let { status } = request.body;

        let transaksi = await transaksiModel.findOne({ where: { id_transaksi } });
        if (!transaksi) {
            return response.json({ success: false, message: 'Transaction not found' });
        }

        // Langsung update status tanpa cek request.user
        await transaksiModel.update({ status }, { where: { id_transaksi } });
        return response.json({ success: true, message: 'Transaction status has been updated' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};


// Get transactions for a student (GET)
exports.getTransaksiBySiswa = async (request, response) => {
    try {
        let transaksi = await transaksiModel.findAll({
            where: { id_siswa: request.user.id_user },
            attributes: ['id_transaksi', 'tanggal', 'status'],
            include: [
                {
                    model: stanModel,
                    attributes: ['nama_stan', 'telp']
                }
            ]
        });
        return response.json({ success: true, data: transaksi, message: 'Student transactions have been loaded' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};
