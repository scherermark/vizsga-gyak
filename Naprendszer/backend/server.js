
const express = require('express');
const mysql = require('mysql2/promise');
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
    port: process.env.DB_PORT
});


app.get('/api/bolygok', async (req, res) => {
    try {
        const [eredmeny] = await db.execute(`
            SELECT bolygok.*, bolygo_tipusok.tipus_neve
            FROM bolygok
            INNER JOIN bolygo_tipusok
            ON bolygok.tipus_id = bolygo_tipusok.tipus_id
        `);

        res.status(200).json(eredmeny);

    } catch (error) {
        res.status(500).json({
            error: 'Adatbazis hiba tortent.'
        });
    }
});


app.get('/api/tipus', async (req, res) => {
    try {
        const [eredmeny] = await db.execute(
            'SELECT * FROM bolygo_tipusok'
        );

        res.status(200).json(eredmeny);

    } catch (error) {
        res.status(500).json({
            error: 'Adatbazis hiba tortent.'
        });
    }
});


app.post('/api/ujbolygo', async (req, res) => {
    try {
        const {
            neve,
            tipus_id,
            tomeg,
            egyenlitori_sugar,
            holdak_szama,
            nap_tavolsag,
            fold_tavolsag,
            leiras,
            url
        } = req.body;

        if (
            !neve ||
            tipus_id == null ||
            tomeg == null ||
            egyenlitori_sugar == null ||
            holdak_szama == null ||
            nap_tavolsag == null ||
            !leiras
        ) {
            return res.status(400).json({
                error: 'A nev megadasa kotelezo'
            });
        }

        const [eredmeny] = await db.execute(
            `INSERT INTO bolygok
            (neve, tipus_id, tomeg, egyenlitori_sugar,
            holdak_szama, nap_tavolsag, fold_tavolsag,
            leiras, url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                neve,
                tipus_id,
                tomeg,
                egyenlitori_sugar,
                holdak_szama,
                nap_tavolsag,
                fold_tavolsag ?? null,
                leiras,
                url ?? ''
            ]
        );

        res.status(201).json({
            message: 'Sikeres beszuras!',
            id: eredmeny.insertId
        });

    } catch (error) {
        res.status(500).json({
            error: 'Adatbazis hiba tortent.'
        });
    }
});


app.delete('/api/torles', async (req, res) => {
    try {
        const id = req.body.bolygo_id ?? req.body.id;

        if (id == null) {
            return res.status(400).json({
                message: 'A bolygo ID megadasa kotelezo.'
            });
        }

        const [eredmeny] = await db.execute(
            'DELETE FROM bolygok WHERE bolygo_id = ?',
            [id]
        );

        if (eredmeny.affectedRows === 0) {
            return res.status(404).json({
                message: 'Nincs ilyen bolygo az adatbazisban.'
            });
        }

        res.status(200).json({
            message: 'Sikeres torles!'
        });

    } catch (error) {
        res.status(500).json({
            error: 'Adatbazis hiba tortent.'
        });
    }
});


app.listen(process.env.PORT, () => {
    console.log(`Szerver fut: http://localhost:${process.env.PORT}`);
});
