const express = require(`express`)
const app = express()
app.use(express.json())

const diskonController = require(`../controllers/diskon.controller`);
const { authorize } = require('../controllers/auth.controller');
const { IsSiswa, IsStan } = require('../middlewares/role-validation');

app.get("/", diskonController.getAllDiskon)
app.get("/:key", diskonController.findDiskon)
app.post("/", authorize, IsStan, diskonController.addDiskon)
app.put("/:id", authorize, IsStan, diskonController.updateDiskon)
app.delete("/:id", authorize, IsStan, diskonController.deleteDiskon)
module.exports = app