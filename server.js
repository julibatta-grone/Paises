require('dotenv').config();
const express = require('express');
const path = require('path');
const api = require('./presentacion/api');

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'presentacion', 'public')));
app.use('/api', api);
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) return res.status(400).json({ error: 'El JSON enviado no es válido.' });
  next(error);
});

app.listen(port, () => console.log(`Aplicación disponible en http://localhost:${port}`));
