
function authorization(req, res, next) {

    const role = req.headers['x-role'];

    if (role !== "shield-agent") {
        return res.status(403).json({
            message: "Forbidden! Only S.H.I.E.L.D agents can access missions."
        });
    }

    next();
}

function adminOnly(req, res, next) {

    const role = req.headers['x-role'];

    if (role !== "admin") {
        return res.status(403).json({
            message: "Only administrators can perform this operation."
        });
    }

    next();
}

module.exports = {
    adminOnly,
    authorization
}
