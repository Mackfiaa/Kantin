const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 8000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Import Routes
const authRoute = require(`./routes/auth.route`);
const userRoute = require('./routes/user.route');
const stanRoute = require('./routes/stan.route');
const siswaRoute = require('./routes/siswa.route');
const menuRoute = require('./routes/menu.route');
const diskonRoute = require('./routes/diskon.route');
const menuDiskonRoute = require('./routes/menu_diskon.route');
const transaksiRoute = require('./routes/transaksi.route');
const detailTransaksiRoute = require('./routes/detail_transaksi.route'); 


// Use Routes
app.use(`/auth`, authRoute);
app.use('/user', userRoute);
app.use('/stan', stanRoute);
app.use('/siswa', siswaRoute);
app.use('/menu', menuRoute);
app.use('/diskon', diskonRoute);
app.use('/menu_diskon', menuDiskonRoute);
app.use('/transaksi', transaksiRoute);
app.use('/detail_transaksi', detailTransaksiRoute);

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
