const { menu: menuModel, stan: stanModel } = require('../models/index');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs');
const upload = require(`./upload-foto`).single(`foto`);

// Get all menu items with stall info
exports.getAllMenu = async (request, response) => {
    try {
        let menu = await menuModel.findAll({
            attributes: ['id_menu', 'nama_makanan', 'harga', 'jenis', 'deskripsi', 'foto', 'id_stan'],
            include: [
                {
                    model: stanModel,
                    attributes: ['id_stan', 'nama_stan', 'nama_pemilik', 'telp']
                }
            ]
        });
        return response.json({ success: true, data: menu, message: 'All menu items have been loaded' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};

// Get menu by specific stall (kantin)
exports.getMenuByStan = async (req, res) => {
    try {
        let id_stan = req.params.id_stan;

        let menu = await menuModel.findAll({
            where: { id_stan },
            attributes: ['id_menu', 'nama_makanan', 'harga', 'jenis', 'deskripsi', 'foto', 'id_stan'],
            include: [
                {
                    model: stanModel,
                    attributes: ['id_stan', 'nama_stan', 'nama_pemilik', 'telp']
                }
            ]
        });

        return res.json({ success: true, data: menu, message: `Menu for stall ${id_stan} has been loaded` });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};


// Find menu by keyword
exports.findMenu = async (request, response) => {
    try {
        let keyword = request.params.key;
        let menu = await menuModel.findAll({
            attributes: ['id_menu', 'nama_makanan', 'harga', 'jenis', 'deskripsi', 'foto', 'id_stan'],
            where: {
                [Op.or]: [
                    { id_menu: { [Op.substring]: keyword } },
                    { nama_makanan: { [Op.substring]: keyword } },
                    { harga: { [Op.substring]: keyword } },
                    { jenis: { [Op.substring]: keyword } },
                    { deskripsi: { [Op.substring]: keyword } }
                ]
            },
            include: [
                {
                    model: stanModel,
                    attributes: ['id_stan', 'nama_stan', 'nama_pemilik', 'telp']
                }
            ]
        });
        return response.json({ success: true, data: menu, message: 'Matching menu items have been loaded' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};

// Add a new menu item
exports.addMenu = async (request, response) => {
    upload(request, response, async (err) => {
        if (err) return response.json({ success: false, message: err.message });
        try {
            let stan = await stanModel.findOne({ where: { id_stan: request.body.id_stan } });
            if (!stan) return response.json({ success: false, message: 'Stall with provided id_stan not found' });

            let newMenu = await menuModel.create({
                id_menu: request.body.id_menu,
                nama_makanan: request.body.nama_makanan,
                harga: request.body.harga,
                jenis: request.body.jenis,
                deskripsi: request.body.deskripsi,
                foto: request.file ? request.file.filename : null,
                id_stan: request.body.id_stan
            });

            return response.json({ success: true, data: newMenu, message: 'New menu item has been inserted' });
        } catch (error) {
            return response.json({ success: false, message: error.message });
        }
    });
};

// Update menu item
exports.updateMenu = async (request, response) => {
    upload(request, response, async (err) => {
        if (err) return response.json({ success: false, message: err.message });
        try {
            let id_menu = request.params.id;
            let menu = await menuModel.findOne({ where: { id_menu } });
            if (!menu) return response.json({ success: false, message: 'Menu item not found' });

            if (request.file && menu.foto) {
                let oldPath = path.join(__dirname, `../foto`, menu.foto);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }

            let updatedMenu = await menuModel.update({
                nama_makanan: request.body.nama_makanan,
                harga: request.body.harga,
                jenis: request.body.jenis,
                deskripsi: request.body.deskripsi,
                foto: request.file ? request.file.filename : menu.foto,
                id_stan: request.body.id_stan || menu.id_stan
            }, { where: { id_menu } });

            return response.json({ success: true, message: 'Menu item has been updated' });
        } catch (error) {
            return response.json({ success: false, message: error.message });
        }
    });
};

// Delete menu item
exports.deleteMenu = async (request, response) => {
    try {
        let id_menu = request.params.id;
        let menu = await menuModel.findOne({ where: { id_menu } });
        if (!menu) return response.json({ success: false, message: 'Menu item not found' });

        if (menu.foto) {
            let filePath = path.join(__dirname, `../foto`, menu.foto);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }

        await menuModel.destroy({ where: { id_menu } });
        return response.json({ success: true, message: 'Menu item has been deleted' });
    } catch (error) {
        return response.json({ success: false, message: error.message });
    }
};
