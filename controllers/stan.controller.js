const { stan: stanModel, user: userModel } = require('../models/index');
const { Op } = require('sequelize');
const md5 = require('md5');

exports.getAllStan = async (request, response) => {
    try {
        let stans = await stanModel.findAll({
            include: [{ model: userModel, attributes: ['username', 'role'] }] // Relasi ke user
        });
        return response.json({
            success: true,
            data: stans,
            message: 'All stans have been loaded'
        });
    } catch (error) {
        return response.json({
            success: false,
            message: error.message
        });
    }
};

exports.findStan = async (request, response) => {
    try {
        let keyword = request.params.key;
        let stans = await stanModel.findAll({
            where: {
                [Op.or]: [
                    { id_stan: { [Op.substring]: keyword } },
                    { nama_stan: { [Op.substring]: keyword } },
                    { nama_pemilik: { [Op.substring]: keyword } },
                    { telp: { [Op.substring]: keyword } }
                ]
            },
            include: [{ model: userModel, attributes: ['username', 'role'] }]
        });
        return response.json({
            success: true,
            data: stans,
            message: 'Matching stans have been loaded'
        });
    } catch (error) {
        return response.json({
            success: false,
            message: error.message
        });
    }
};

exports.addStan = async (request, response) => {
    try {
        // Pastikan id_user valid sebelum membuat stan baru
        let user = await userModel.findOne({ where: { id_user: request.body.id_user } });

        if (!user) {
            return response.json({
                success: false,
                message: 'User with provided id_user not found'
            });
        }

        let newStan = {
            id_stan: request.body.id_stan,
            nama_stan: request.body.nama_stan,
            nama_pemilik: request.body.nama_pemilik,
            telp: request.body.telp,
            id_user: request.body.id_user
        };
        let result = await stanModel.create(newStan);

        return response.json({
            success: true,
            data: result,
            message: 'New stan has been inserted'
        });
    } catch (error) {
        return response.json({
            success: false,
            message: error.message
        });
    }
};

exports.updateStan = async (request, response) => {
    try {
        let id_stan = request.params.id;

        // Pastikan id_user valid sebelum update
        if (request.body.id_user) {
            let user = await userModel.findOne({ where: { id_user: request.body.id_user } });
            if (!user) {
                return response.json({
                    success: false,
                    message: 'User with provided id_user not found'
                });
            }
        }

        let dataStan = {
            nama_stan: request.body.nama_stan,
            nama_pemilik: request.body.nama_pemilik,
            telp: request.body.telp,
            id_user: request.body.id_user
        };

        await stanModel.update(dataStan, { where: { id_stan: id_stan } });

        return response.json({
            success: true,
            message: 'Stan data has been updated'
        });
    } catch (error) {
        return response.json({
            success: false,
            message: error.message
        });
    }
};

exports.deleteStan = async (request, response) => {
    try {
        let id_stan = request.params.id;
        await stanModel.destroy({ where: { id_stan: id_stan } });

        return response.json({
            success: true,
            message: 'Stan data has been deleted'
        });
    } catch (error) {
        return response.json({
            success: false,
            message: error.message
        });
    }
};
