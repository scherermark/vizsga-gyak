const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(express.json());
app.use(cors());

const kapcsolat = mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

kapcsolat.connect((hiba) => {
    if (hiba) {
        console.log('Adatbázis kapcsolódási hiba:', hiba.message);
    } else {
        console.log('Sikeres adatbázis kapcsolat!');
    }
});

app.get('/api/bolygok', (req, res) => {
    const sql = `
        SELECT bolygok.*, bolygo_tipusok.tipus_neve
        FROM bolygok
        INNER JOIN bolygo_tipusok
        ON bolygok.tipus_id = bolygo_tipusok.tipus_id
    `;

    kapcsolat.query(sql, (hiba, eredmeny) => {
        if (hiba) {
            res.status(500).json({ error: 'Adatbázis hiba történt.' });
        } else {
            res.status(200).json(eredmeny);
        }
    });
});

app.delete('/api/torles', (req, res) => {
    const id = req.body.id;

    if (!id) {
        return res.status(400).json({ error: 'Az ID megadása kötelező.' });
    }

    kapcsolat.query(
        'DELETE FROM bolygok WHERE bolygo_id = ?',
        [id],
        (hiba, eredmeny) => {
            if (hiba) {
                return res.status(500).json({ error: 'Adatbázis hiba történt.' });
            }

            if (eredmeny.affectedRows == 0) {
                return res.status(404).json({
                    message: 'Nincs ilyen bolygó az adatbázisban.'
                });
            }

            res.status(200).json({ message: 'Sikeres törlés!' });
        }
    );
});

app.post('/api/ujbolygo', (req, res) => {
    const neve = req.body.neve;
    const tipus_id = req.body.tipus_id;
    const tomeg = req.body.tomeg;
    const egyenlitori_sugar = req.body.egyenlitori_sugar;
    const holdak_szama = req.body.holdak_szama;
    const nap_tavolsag = req.body.nap_tavolsag;
    const fold_tavolsag = req.body.fold_tavolsag;
    const leiras = req.body.leiras;
    const url = req.body.url;

    if (!neve) {
        return res.status(400).json({ error: 'A név megadása kötelező.' });
    }

    if (
        tipus_id === undefined ||
        tomeg === undefined ||
        egyenlitori_sugar === undefined ||
        holdak_szama === undefined ||
        nap_tavolsag === undefined ||
        fold_tavolsag === undefined ||
        leiras === undefined ||
        url === undefined
    ) {
        return res.status(400).json({ error: 'Minden adat megadása kötelező.' });
    }

    const sql = `
        INSERT INTO bolygok
        (neve, tipus_id, tomeg, egyenlitori_sugar, holdak_szama, nap_tavolsag, fold_tavolsag, leiras, url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const adatok = [
        neve,
        tipus_id,
        tomeg,
        egyenlitori_sugar,
        holdak_szama,
        nap_tavolsag,
        fold_tavolsag,
        leiras,
        url
    ];

    kapcsolat.query(sql, adatok, (hiba, eredmeny) => {
        if (hiba) {
            res.status(500).json({ error: 'Adatbázis hiba történt.' });
        } else {
            res.status(201).json({
                message: 'Sikeres beszúrás!',
                bolygo_id: eredmeny.insertId
            });
        }
    });
});

app.get('/api/tipus', (req, res) => {
    kapcsolat.query(
        'SELECT * FROM bolygo_tipusok',
        (hiba, eredmeny) => {
            if (hiba) {
                res.status(500).json({ error: 'Adatbázis hiba történt.' });
            } else {
                res.status(200).json(eredmeny);
            }
        }
    );
});

app.listen(process.env.PORT, () => {
    console.log('A szerver fut a ' + process.env.PORT + '-es porton.');
});