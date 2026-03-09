const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the current directory
app.use(express.static(path.join(__dirname)));

// Basic database simulation file
const DB_FILE = path.join(__dirname, 'messages.json');

// Ensure database file exists
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

// API Endpoints
app.post('/api/contact', (req, res) => {
    try {
        const { nombre, email, mensaje } = req.body;

        // Basic validation
        if (!nombre || !email || !mensaje) {
            return res.status(400).json({ success: false, error: 'Todos los campos son obligatorios' });
        }

        const newMessage = {
            id: Date.now().toString(),
            nombre,
            email,
            mensaje,
            date: new Date().toISOString()
        };

        // Read existing messages
        const data = fs.readFileSync(DB_FILE, 'utf8');
        const messages = JSON.parse(data);

        // Add new message
        messages.push(newMessage);

        // Save back to file
        fs.writeFileSync(DB_FILE, JSON.stringify(messages, null, 2));

        console.log(`Nuevo mensaje recibido de: ${nombre} (${email})`);

        res.status(200).json({ success: true, message: 'Mensaje guardado correctamente', data: newMessage });

    } catch (error) {
        console.error('Error procesando el mensaje de contacto:', error);
        res.status(500).json({ success: false, error: 'Error interno del servidor' });
    }
});

// Admin route
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// Admin API to fetch messages
app.get('/api/messages', (req, res) => {
    // Simple password check (MVP version)
    const password = req.headers['authorization'];

    // The password will be "DedalAdmin2026"
    if (password !== 'DedalAdmin2026') {
        return res.status(401).json({ success: false, error: 'No autorizado' });
    }

    try {
        const data = fs.readFileSync(DB_FILE, 'utf8');
        const messages = JSON.parse(data);

        // Sort messages newest first
        messages.sort((a, b) => new Date(b.date) - new Date(a.date));

        res.status(200).json({ success: true, messages });
    } catch (error) {
        console.error('Error leyendo mensajes:', error);
        res.status(500).json({ success: false, error: 'Error interno del servidor' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Servidor de Dedal Uniformes corriendo en http://localhost:${PORT}`);
});
