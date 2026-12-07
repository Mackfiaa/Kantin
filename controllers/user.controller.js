const userModel = require(`../models/index`).user;
const md5 = require(`md5`);
const { Op } = require(`sequelize`);

exports.getAllUser = async (req, res) => {
    try {
        const users = await userModel.findAll();
        res.json({
            success: true,
            data: users,
            message: `All users have been loaded`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.findUser = async (req, res) => {
    try {
        const keyword = req.params.key;
        const users = await userModel.findAll({
            where: {
                [Op.or]: [
                    { id_user: { [Op.substring]: keyword } },
                    { username: { [Op.substring]: keyword } },
                    { email: { [Op.substring]: keyword } },
                    { password: { [Op.substring]: keyword } },
                    { role: { [Op.substring]: keyword } }
                ]
            }
        });
        res.json({
            success: true,
            data: users,
            message: `User(s) found with keyword: ${keyword}`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.registerUser = async (req, res) => {
    try {
        const { username, email, password, role } = req.body;

        const existingUser = await userModel.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email sudah terdaftar'
            });
        }

        const newUser = await userModel.create({
            username,
            email,
            password: md5(password),
            role
        });

        res.status(201).json({
            success: true,
            message: 'Register berhasil',
            data: {
                id: newUser.id_user,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server',
            error: error.message
        });
    }
};

exports.addUser = async (req, res) => {
    try {
        const newUser = await userModel.create({
            username: req.body.username,
            email: req.body.email,
            password: md5(req.body.password),
            role: req.body.role
        });
        res.json({
            success: true,
            data: newUser,
            message: `New user has been inserted`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const id_user = req.params.id;
        const dataUser = {
            username: req.body.username,
            email: req.body.email,
            role: req.body.role
        };

        if (req.body.password) {
            dataUser.password = md5(req.body.password);
        }

        await userModel.update(dataUser, { where: { id_user } });
        res.json({
            success: true,
            message: `Data user has been updated`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const id_user = req.params.id;
        await userModel.destroy({ where: { id_user } });
        res.json({
            success: true,
            message: `Data user has been deleted`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
