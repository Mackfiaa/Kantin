const { siswa: siswaModel, user: userModel, transaksi: transaksiModel } = require('../models/index');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs');
const upload = require(`./upload-foto`).single(`foto`); // Pastikan 'foto' adalah field di form-data

// Get all students with user info
exports.getAllSiswa = async (request, response) => {
    try {
        let siswa = await siswaModel.findAll({
            include: [
                {
                    model: userModel,
                    attributes: ['username', 'role']
                }
            ]
        });
        return response.json({
            success: true,
            data: siswa,
            message: 'All students have been loaded'
        });
    } catch (error) {
        return response.json({
            success: false,
            message: error.message
        });
    }
};

// Find students by keyword
exports.findSiswa = async (request, response) => {
    try {
        let keyword = request.params.key;
        let siswa = await siswaModel.findAll({
            where: {
                [Op.or]: [
                    { id_siswa: { [Op.substring]: keyword } },
                    { nama_siswa: { [Op.substring]: keyword } },
                    { alamat: { [Op.substring]: keyword } },
                    { telp: { [Op.substring]: keyword } }
                ]
            },
            include: [{ model: userModel, attributes: ['username', 'role'] }]
        });
        return response.json({
            success: true,
            data: siswa,
            message: 'Matching students have been loaded'
        });
    } catch (error) {
        return response.json({
            success: false,
            message: error.message
        });
    }
};

// Add a new student
exports.addSiswa = async (request, response) => {
    upload(request, response, async (err) => {
        if (err) {
            return response.json({ success: false, message: err.message });
        }
        try {
            let user = await userModel.findOne({ where: { id_user: request.body.id_user } });

            if (!user) {
                return response.json({
                    success: false,
                    message: 'User with provided id_user not found'
                });
            }

            let newSiswa = {
                id_siswa: request.body.id_siswa,
                nama_siswa: request.body.nama_siswa,
                alamat: request.body.alamat,
                telp: request.body.telp,
                foto: request.file ? request.file.filename : null, // Simpan nama file jika ada
                id_user: request.body.id_user
            };

            let result = await siswaModel.create(newSiswa);

            return response.json({
                success: true,
                data: result,
                message: 'New student has been inserted'
            });
        } catch (error) {
            return response.json({
                success: false,
                message: error.message
            });
        }
    });
};

// Update student data
exports.updateSiswa = async (request, response) => {
    upload(request, response, async (err) => {
        if (err) {
            return response.json({ success: false, message: err.message });
        }
        try {
            let id_siswa = request.params.id;

            let siswa = await siswaModel.findOne({ where: { id_siswa } });

            if (!siswa) {
                return response.json({
                    success: false,
                    message: 'Student not found'
                });
            }

            // Hapus foto lama jika ada foto baru
            if (request.file) {
                let oldFoto = siswa.foto;
                if (oldFoto) {
                    let oldPath = path.join(__dirname, `../foto`, oldFoto);
                    if (fs.existsSync(oldPath)) {
                        fs.unlinkSync(oldPath); // Hapus file lama
                    }
                }
            }

            let dataSiswa = {
                nama_siswa: request.body.nama_siswa,
                alamat: request.body.alamat,
                telp: request.body.telp,
                foto: request.file ? request.file.filename : siswa.foto, // Simpan foto baru jika ada
                id_user: request.body.id_user || siswa.id_user
            };

            await siswaModel.update(dataSiswa, { where: { id_siswa } });

            return response.json({
                success: true,
                message: 'Student data has been updated'
            });
        } catch (error) {
            return response.json({
                success: false,
                message: error.message
            });
        }
    });
};

exports.deleteSiswa = async (request, response) => {
    try {
        const { id } = request.params;

        const siswa = await siswaModel.findByPk(id);
        if (!siswa) {
            return response.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        // Hapus transaksi yang terkait dulu
        await transaksiModel.destroy({ where: { id_siswa: id } });

        // Hapus foto jika ada
        if (siswa.foto) {
            const filePath = path.join(__dirname, '../foto', siswa.foto);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }

        await siswaModel.destroy({ where: { id_siswa: id } });

        return response.json({
            success: true,
            message: 'Student and related transactions have been deleted'
        });

    } catch (error) {
        return response.status(500).json({
            success: false,
            message: error.message
        });
    }
};