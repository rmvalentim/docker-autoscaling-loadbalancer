const express = require('express')
const app = express()
const pool = require('./db/db.js')
const os = require('os')

const SERVER_PORT = process.env.SERVER_PORT || 3000
const SERVER_NAME = `app-server-${os.hostname()}`

app.use(express.json())

app.get('/', (req, res) => {
    res.send({
        "server-name": SERVER_NAME
    })
})

app.get('/list', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM logs')
        res.json(result.rows)

    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
})

app.post('/log', async (req, res) => {
    const info = req.body.info    

    try {
        const result = await pool.query('INSERT INTO LOGS (server_name, info) VALUES ($1, $2)', [SERVER_NAME, info])
        res.json(result.rows)

    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
})

app.listen(SERVER_PORT, () => {
    console.log(`Server listen on port ${SERVER_PORT}`)
})