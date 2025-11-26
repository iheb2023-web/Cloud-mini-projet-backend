const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Config Azure SQL Database
const config = {
    user: 'ihebadmin',
    password: 'Ihebbac2022', 
    server: 'sqlserver20250000.database.windows.net',
    database: 'DBT',
    port: 1433,
    options: {
        encrypt: true,
        trustServerCertificate: false
    }
};

app.get('/categories', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query("SELECT * FROM dbo.categorie");
        res.json(result.recordset);
    } catch (err) {
        console.error("Erreur SQL :", err);
        res.status(500).send(err);
    }
});

// ---------------- INSTRUMENTS ----------------

// GET all instruments
app.get('/instruments', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query("SELECT * FROM dbo.instrument");
        res.json(result.recordset);
    } catch (err) {
        console.error("Erreur SQL :", err);
        res.status(500).send(err);
    }
});

// GET instrument by ID
app.get('/instruments/:id', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request()
            .input("id", sql.Int, req.params.id)
            .query("SELECT * FROM dbo.instrument WHERE id_instrument = @id");

        res.json(result.recordset[0]);
    } catch (err) {
        res.status(500).send(err);
    }
});

// ADD instrument
app.post('/instruments', async (req, res) => {
    const { nom_instrument, description, prix, id_categorie } = req.body;

    try {
        const pool = await sql.connect(config);
        await pool.request()
            .input("nom", sql.NVarChar, nom_instrument)
            .input("desc", sql.NVarChar, description)
            .input("prix", sql.Decimal(10,2), prix)
            .input("cat", sql.Int, id_categorie)
            .query(
                "INSERT INTO dbo.instrument (nom_instrument, description, prix, id_categorie) VALUES (@nom, @desc, @prix, @cat)"
            );

        res.json({ message: "Instrument ajouté !" });
    } catch (err) {
        res.status(500).send(err);
    }
});

// UPDATE instrument
app.put('/instruments/:id', async (req, res) => {
    const { nom_instrument, description, prix, id_categorie } = req.body;

    try {
        const pool = await sql.connect(config);
        await pool.request()
            .input("id", sql.Int, req.params.id)
            .input("nom", sql.NVarChar, nom_instrument)
            .input("desc", sql.NVarChar, description)
            .input("prix", sql.Decimal(10,2), prix)
            .input("cat", sql.Int, id_categorie)
            .query(
                "UPDATE dbo.instrument SET nom_instrument=@nom, description=@desc, prix=@prix, id_categorie=@cat WHERE id_instrument=@id"
            );

        res.json({ message: "Instrument mis à jour !" });
    } catch (err) {
        res.status(500).send(err);
    }
});

// DELETE instrument
app.delete('/instruments/:id', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        await pool.request()
            .input("id", sql.Int, req.params.id)
            .query("DELETE FROM dbo.instrument WHERE id_instrument=@id");

        res.json({ message: "Instrument supprimé !" });
    } catch (err) {
        res.status(500).send(err);
    }
});

// START SERVER
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
