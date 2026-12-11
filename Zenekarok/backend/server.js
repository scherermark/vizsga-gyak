const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 3306),
    waitForConnections: true,
    connectionLimit: 10
});


app.get('/api/zenekar', (req, res) => {
    db.query('SELECT * FROM zenekarok', (err, eredmeny) => {
        if (err) return res.status(500).json({ uzenet: 'Adatbázis hiba' });
        res.status(200).json(eredmeny);
    });
});


app.get('/api/stilus', (req, res) => {
    db.query('SELECT * FROM stilusok', (err, eredmeny) => {
        if (err) return res.status(500).json({ uzenet: 'Adatbázis hiba' });
        res.status(200).json(eredmeny);
    });
});


app.post('/api/ujzenekar', (req, res) => {
    const { nev, stilus_id, orszag, varos, aktiv_evek, tagok, legsikeresebb_album, kep_url } = req.body;
    if (!nev || !stilus_id || !orszag || !varos || !aktiv_evek || !tagok || !legsikeresebb_album || !kep_url) {
        return res.status(400).send('Hiányos adatok.');
    }
    const sql = 'INSERT INTO zenekarok (nev, stilus_id, orszag, varos, aktiv_evek, tagok, legsikeresebb_album, kep_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [nev, stilus_id, orszag, varos, aktiv_evek, tagok, legsikeresebb_album, kep_url], (err, eredmeny) => {
        if (err) return res.status(500).json({ uzenet: 'Adatbázis hiba' });
        res.status(201).json({ id: eredmeny.insertId });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend fut: http://localhost:${PORT}`));
