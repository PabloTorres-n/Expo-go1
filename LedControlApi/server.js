const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const db = require("./db");

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3000;

// 1. OBTENER ESTADOS (GET)
// Esta ruta ahora devuelve el último estado de los 3 LEDs en un solo objeto
app.get("/leds", (req, res) => {
    // Esta consulta busca el último estado registrado para cada LED
    const sql = `
        SELECT led, estado 
        FROM led_status 
        WHERE id IN (
            SELECT MAX(id) 
            FROM led_status 
            GROUP BY led
        )
    `;
    
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: "Error al obtener estados" });
        }

        // Inicializamos con 0 para asegurar que siempre haya un valor
        const estados = { led1: 0, led2: 0, led3: 0 };

        results.forEach(row => {
            // Validamos que 'row.led' no sea nulo o undefined antes de usarlo
            if (row.led && row.led !== 'undefined') {
                estados[row.led] = row.estado;
            }
        });

        res.json(estados);
    });
});
// 2. ACTUALIZAR ESTADO (POST)
// Espera un JSON como: { "id": "led1", "estado": 1 }
app.post("/leds", (req, res) => {
    const { Led, estado } = req.body; // 'id' es el nombre del led (led1, led2...)

    if (Led === undefined || estado === undefined) {
        return res.status(400).json({ error: "Faltan datos (id o estado)" });
    }

    const sql = "INSERT INTO led_status (Led, estado, fecha) VALUES (?, ?, NOW())";
    
    db.query(sql, [Led, estado], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Error al insertar en DB" });
        }
        res.json({ message: `LED ${Led} actualizado`, Led, estado });
    });
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});