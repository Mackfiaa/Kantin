const { diskon: diskonModel, stan: stanModel } = require('../models/index');
const { Op } = require('sequelize');

// Get all discount records with stall info
exports.getAllDiskon = async (request, response) => {
    try {
        let diskon = await diskonModel.findAll({
            attributes: ['id_diskon', 'nama_diskon', 'presentase_diskon', 'tanggal_awal', 'tanggal_akhir', 'id_stan'],
            include: [{
                model: stanModel,
                attributes: ['id_stan', 'nama_stan', 'nama_pemilik', 'telp']
            }]
        });
        return response.json({ success: true, data: diskon, message: 'All discount records have been loaded' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};

// Find discount by keyword
exports.findDiskon = async (request, response) => {
    try {
        let keyword = request.params.key;
        let diskon = await diskonModel.findAll({
            attributes: ['id_diskon', 'nama_diskon', 'presentase_diskon', 'tanggal_awal', 'tanggal_akhir', 'id_stan'],
            where: {
                [Op.or]: [
                    { nama_diskon: { [Op.substring]: keyword } },
                    { presentase_diskon: { [Op.substring]: keyword } }
                ]
            },
            include: [{
                model: stanModel,
                attributes: ['id_stan', 'nama_stan', 'nama_pemilik', 'telp']
            }]
        });
        return response.json({ success: true, data: diskon, message: 'Matching discount records have been loaded' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};

// Add a new discount
exports.addDiskon = async (request, response) => {
    try {
        let stan = await stanModel.findOne({ where: { id_stan: request.body.id_stan } });
        if (!stan) return response.json({ success: false, message: 'Stall with provided id_stan not found' });

        let newDiskon = await diskonModel.create({
            nama_diskon: request.body.nama_diskon,
            presentase_diskon: request.body.presentase_diskon,
            tanggal_awal: request.body.tanggal_awal,
            tanggal_akhir: request.body.tanggal_akhir,
            id_stan: request.body.id_stan
        });

        return response.json({ success: true, data: newDiskon, message: 'New discount has been inserted' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};

// Update discount record
exports.updateDiskon = async (request, response) => {
    try {
        let id_diskon = request.params.id;
        let diskon = await diskonModel.findOne({ where: { id_diskon } });
        if (!diskon) return response.json({ success: false, message: 'Discount record not found' });

        let updatedDiskon = await diskonModel.update({
            nama_diskon: request.body.nama_diskon,
            presentase_diskon: request.body.presentase_diskon,
            tanggal_awal: request.body.tanggal_awal,
            tanggal_akhir: request.body.tanggal_akhir,
            id_stan: request.body.id_stan || diskon.id_stan
        }, { where: { id_diskon } });

        return response.json({ success: true, message: 'Discount record has been updated' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};

// Delete discount record
exports.deleteDiskon = async (request, response) => {
    try {
        let id_diskon = request.params.id;
        let diskon = await diskonModel.findOne({ where: { id_diskon } });
        if (!diskon) return response.json({ success: false, message: 'Discount record not found' });

        await diskonModel.destroy({ where: { id_diskon } });
        return response.json({ success: true, message: 'Discount record has been deleted' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};
