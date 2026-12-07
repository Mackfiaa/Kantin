const express = require("express");
const router = express.Router();
const menuDiskonController = require("../controllers/menu_diskon.controller");
const { authorize } = require('../controllers/auth.controller');
const { IsSiswa, IsStan } = require('../middlewares/role-validation');


router.get("/", menuDiskonController.getAllMenuDiskon);
router.get("/:id_stan", menuDiskonController.getMenuWithDiscount);
router.post("/", authorize, IsStan, menuDiskonController.addMenuDiskon);
router.put("/:id", authorize, IsStan, menuDiskonController.updateMenuDiskon);
router.delete("/:id", authorize, IsStan, menuDiskonController.deleteMenuDiskon);

module.exports = router;
