const md5 = require(`md5`);
const jwt = require(`jsonwebtoken`);
const userModel = require(`../models/index`).user;
const secret = `fian`;

/** create function to handle authenticating process */
exports.authenticate = async (request, response) => {
    let dataLogin = {
        email: request.body.email,
        password: md5(request.body.password)
    };

    let dataUser = await userModel.findOne({ where: dataLogin });

    if (dataUser) {
        // Ambil data mentah, lalu pilih data penting sebagai payload
        let payload = {
            id: dataUser.id,
            email: dataUser.email,
            role: dataUser.role
        };

        let token = jwt.sign(payload, secret);
        return response.json({
            success: true,
            logged: true,
            message: `Authentication Success`,
            token: token,
            data: payload
        });
    }

    return response.json({
        success: false,
        logged: false,
        message: `Authentication Failed. Invalid username or password`
    });
};

/** create function authorize */
exports.authorize = (request, response, next) => {
    const authHeader = request.headers.authorization;

    if (authHeader) {
        const token = authHeader.split(' ')[1];

        try {
            const verifiedUser = jwt.verify(token, secret);
            request.user = verifiedUser;
            next();
        } catch (error) {
            return response.status(401).json({
                success: false,
                auth: false,
                message: `Token is invalid or expired`
            });
        }
    } else {
        return response.status(401).json({
            success: false,
            auth: false,
            message: `Authorization header not found`
        });
    }
};
