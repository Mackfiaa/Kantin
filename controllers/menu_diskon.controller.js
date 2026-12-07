const { menu_diskon: menuDiskonModel, menu: menuModel, diskon: diskonModel, stan: stanModel } = require('../models/index');
const { Op } = require('sequelize');

// Get all menu discounts with related menu and discount info
exports.getAllMenuDiskon = async (req, res) => {
    try {
        let menuDiskon = await menuDiskonModel.findAll({
            attributes: ['id_menu_diskon', 'id_menu', 'id_diskon'],
            include: [
                {
                    model: menuModel,
                    attributes: ['id_menu', 'nama_makanan', 'harga', 'jenis', 'foto', 'deskripsi', 'id_stan'],
                    include: [{ model: stanModel, attributes: ['id_stan', 'nama_stan'] }]
                },
                {
                    model: diskonModel,
                    attributes: ['id_diskon', 'nama_diskon', 'presentase_diskon', 'tanggal_awal', 'tanggal_akhir', 'id_stan']
                }
            ]
        });

        // Tambahkan harga_diskon secara manual
        let formatted = menuDiskon.map(item => {
            let menu = item.menu;
            let diskon = item.diskon;
            let hargaDiskon = menu.harga;

            if (diskon && diskon.presentase_diskon > 0) {
                let potongan = menu.harga * (diskon.presentase_diskon / 100);
                hargaDiskon = Math.round(menu.harga - potongan);
            }

            return {
                ...item.toJSON(),
                harga_diskon: hargaDiskon
            };
        });

        return res.json({ success: true, data: formatted, message: 'All menu discounts have been loaded with calculated prices' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};


// Add a new menu discount (only for a specific stall)
exports.addMenuDiskon = async (req, res) => {
    try {
        let { id_menu, id_diskon } = req.body;
        if (!id_menu || !id_diskon) {
            return res.status(400).json({ success: false, message: "id_menu and id_diskon are required" });
        }

        let menu = await menuModel.findByPk(id_menu);
        let diskon = await diskonModel.findByPk(id_diskon);
        if (!menu) return res.status(404).json({ success: false, message: 'Menu not found' });
        if (!diskon) return res.status(404).json({ success: false, message: 'Discount not found' });

        if (menu.id_stan !== diskon.id_stan) {
            return res.status(400).json({ success: false, message: 'Menu and Discount must belong to the same stall' });
        }

        // Cek apakah menu sudah ada dalam daftar diskon
        let existingMenuDiskon = await menuDiskonModel.findOne({ where: { id_menu, id_diskon } });
        if (existingMenuDiskon) {
            return res.status(400).json({ success: false, message: 'Menu already has this discount' });
        }

        let newMenuDiskon = await menuDiskonModel.create({ id_menu, id_diskon });
        return res.status(201).json({ success: true, data: newMenuDiskon, message: 'New menu discount has been inserted' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

exports.getMenuWithDiscount = async (req, res) => {
    try {
        let id_stan = req.params.id_stan;
        // Dapatkan tanggal awal hari ini secara eksplisit
        let today = new Date();
        let startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        console.log(`Mencari diskon untuk id_stan: ${id_stan}, Tanggal: ${startOfDay.toISOString()}`);

        let diskon = await diskonModel.findOne({
            where: {
                id_stan,
                tanggal_awal: { [Op.lte]: startOfDay },
                tanggal_akhir: { [Op.gte]: startOfDay }
            }
        });

        console.log("Diskon ditemukan:", diskon ? diskon.toJSON() : "Tidak ada diskon");

        let menus = await menuModel.findAll({
            where: { id_stan },
            attributes: ['id_menu', 'nama_makanan', 'harga', 'jenis', 'foto', 'deskripsi', 'id_stan']
        });

        let updatedMenus = menus.map(menu => {
            let hargaDiskon = menu.harga; // Default harga tanpa diskon

            if (diskon && diskon.presentase_diskon > 0) {
                let potongan = menu.harga * (diskon.presentase_diskon / 100);
                hargaDiskon = Math.round(menu.harga - potongan);
            }

            console.log(`Menu: ${menu.nama_makanan}, Harga Asli: ${menu.harga}, Harga Diskon: ${hargaDiskon}`);

            return {
                ...menu.dataValues,
                harga_diskon: hargaDiskon
            };
        });

        return res.json({ success: true, data: updatedMenus, message: 'Discounted menu has been loaded' });
    } catch (error) {
        console.error("Error:", error);
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Update menu discount
exports.updateMenuDiskon = async (req, res) => {
    try {
        let id_menu_diskon = req.params.id;
        let { id_menu, id_diskon } = req.body;

        if (!id_menu || !id_diskon) {
            return res.status(400).json({ success: false, message: "id_menu and id_diskon are required" });
        }

        let menuDiskon = await menuDiskonModel.findByPk(id_menu_diskon);
        if (!menuDiskon) {
            return res.status(404).json({ success: false, message: "Menu discount record not found" });
        }

        let menu = await menuModel.findByPk(id_menu);
        let diskon = await diskonModel.findByPk(id_diskon);

        if (!menu) return res.status(404).json({ success: false, message: "Menu not found" });
        if (!diskon) return res.status(404).json({ success: false, message: "Discount not found" });

        if (menu.id_stan !== diskon.id_stan) {
            return res.status(400).json({ success: false, message: "Menu and Discount must belong to the same stall" });
        }

        // Cek apakah kombinasi baru sudah ada di record lain
        let duplicate = await menuDiskonModel.findOne({
            where: {
                id_menu,
                id_diskon,
                id_menu_diskon: { [Op.ne]: id_menu_diskon }
            }
        });

        if (duplicate) {
            return res.status(400).json({ success: false, message: "Another menu discount with this menu and discount already exists" });
        }

        await menuDiskon.update({ id_menu, id_diskon });

        return res.json({
            success: true,
            message: "Menu discount record has been updated",
            data: menuDiskon
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};


// Delete menu discount record
exports.deleteMenuDiskon = async (req, res) => {
    try {
        let id_menu_diskon = req.params.id;
        let menuDiskon = await menuDiskonModel.findByPk(id_menu_diskon);
        if (!menuDiskon) return res.status(404).json({ success: false, message: 'Menu discount record not found' });

        await menuDiskonModel.destroy({ where: { id_menu_diskon } });
        return res.json({ success: true, message: 'Menu discount record has been deleted' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
