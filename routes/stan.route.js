const express = require(`express`)
const app = express()
app.use(express.json())

const stanController = require(`../controllers/stan.controller`);
const { authorize } = require('../controllers/auth.controller');
const { IsSiswa, IsStan } = require('../middlewares/role-validation');

app.get("/", stanController.getAllStan)
app.get("/:key", stanController.findStan)
app.post("/", authorize, IsStan, stanController.addStan)
app.put("/:id", authorize, IsStan, stanController.updateStan)
app.delete("/:id", authorize, IsStan, stanController.deleteStan)
module.exports = app