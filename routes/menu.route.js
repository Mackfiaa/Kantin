const express = require(`express`)
const app = express()
app.use(express.json())

const menuController = require(`../controllers/menu.controller`);
const { authorize } = require('../controllers/auth.controller');
const { IsSiswa, IsStan } = require('../middlewares/role-validation');

app.get("/", menuController.getAllMenu)
app.get("/:key", menuController.findMenu)
app.get('/stan/:id_stan', menuController.getMenuByStan);
app.post("/", authorize, IsStan, menuController.addMenu)
app.put("/:id", authorize, IsStan, menuController.updateMenu)
app.delete("/:id", authorize, IsStan, menuController.deleteMenu)
module.exports = app