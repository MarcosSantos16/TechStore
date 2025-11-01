const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get('/api/produtos', (req, res) => {
    return res.json(produtosDestaque);
});

app.post('/api/inscricao', (req, res) => {
    const { email_inscrito } = req.body;

    if (!email_inscrito) {
        return res.status(400).json({ sucesso: false });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email_inscrito)) {
        return res.status(400).json({ sucesso: false });
    }

    const query = 'INSERT INTO inscritos (email_inscrito) VALUES (?)';

    db.query(query, [email_inscrito], (error, results) => {
        if (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    sucesso: false
                });
            }
            return res.status(500).json({
                sucesso: false
            });
        }

        if (results.affectedRows > 0) {
            return res.status(201).json({
                sucesso: true
            });
        }

        return res.status(500).json({
            sucesso: false
        });
    });
});

app.listen(PORT, () => {
    console.log(`Servidor backend rodando em http://localhost:${PORT}`);
});