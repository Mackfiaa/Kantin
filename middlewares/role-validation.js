exports.IsSiswa = async (request, response, next) => {
    console.log(request.user.role)
    if (request.user.role == "siswa") {
        next();
    }
    else{
        return response.status(401).json({
            success: false,
            auth: false,
            message: `Forbidden! You are Not Siswa`
        })
    }
}
    
exports.IsStan = async (request, response, next) => {
    if (request.user.role == "stan") {
        next();
    }
    else{
        return response.status(401).json({
            success: false,
            auth: false,
            message: `Forbidden! You are Not Stan`
        })
    }
}