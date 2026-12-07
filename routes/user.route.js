const express = require('express');
const router = express.Router();

// Middleware
const { midOne } = require("../middlewares/simple-middleware");
const { validateUser } = require("../middlewares/user-validation");
const { authorize } = require('../controllers/auth.controller');
const { IsSiswa, IsStan } = require('../middlewares/role-validation');

// Controller
const userController = require("../controllers/user.controller");

// Public route
router.post("/register", userController.registerUser);

// Authenticated + Role protected routes
router.get("/", authorize, IsStan, midOne, userController.getAllUser);
router.get("/:key", authorize, IsStan, userController.findUser);
router.post("/", authorize, validateUser, userController.addUser);
router.put("/:id", authorize, IsStan, validateUser, userController.updateUser);
router.delete("/:id", authorize, IsStan, userController.deleteUser);

module.exports = router;
