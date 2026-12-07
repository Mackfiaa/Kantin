const express = require(`express`)
const app = express()
app.use(express.json())

const siswaController = require(`../controllers/siswa.controller`);
const { authorize } = require('../controllers/auth.controller');
const { IsSiswa, IsStan } = require('../middlewares/role-validation');

app.get("/", authorize, IsStan, siswaController.getAllSiswa)
app.get("/:key", authorize, IsStan, siswaController.findSiswa)
app.post("/", authorize, IsSiswa, siswaController.addSiswa)
app.put("/:id", siswaController.updateSiswa)
app.delete("/:id", siswaController.deleteSiswa)
module.exports = app