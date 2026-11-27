require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const acquisitionRoutes = require('./src/routes/acquisition.routes');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI;

app.use('/', acquisitionRoutes);

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('Conectado a MongoDB correctamente');
        app.listen(PORT, () => {
            console.log(`Servidor en http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Error conectando a MongoDB:', err);
        process.exit(1);
    });