const express = require('express');
const paisService = require('../negocio/paisService');
const provinciaService = require('../negocio/provinciaService');

const router = express.Router();

function responderError(error, res) {
  const mensaje = error.message || 'Ocurrió un error inesperado.';
  const esValidacion = /obligatorio|superar|no es válido|no existe/i.test(mensaje);
  res.status(esValidacion ? 400 : 500).json({ error: mensaje });
}

router.get('/paises', async (req, res) => {
  try { res.json(await paisService.listar()); } catch (e) { responderError(e, res); }
});

router.post('/paises', async (req, res) => {
  try { res.status(201).json(await paisService.crear(req.body)); } catch (e) { responderError(e, res); }
});

router.put('/paises/:id', async (req, res) => {
  try {
    const pais = await paisService.actualizar(req.params.id, req.body);
    if (!pais) return res.status(404).json({ error: 'El país no existe.' });
    res.json(pais);
  } catch (e) { responderError(e, res); }
});

router.delete('/paises/:id', async (req, res) => {
  try {
    const pais = await paisService.eliminar(req.params.id);
    if (!pais) return res.status(404).json({ error: 'El país no existe.' });
    res.json({ mensaje: 'País eliminado correctamente.' });
  } catch (e) { responderError(e, res); }
});

router.get('/paises/:paisId/provincias', async (req, res) => {
  try { res.json(await provinciaService.listarPorPais(req.params.paisId)); } catch (e) { responderError(e, res); }
});

router.post('/provincias', async (req, res) => {
  try { res.status(201).json(await provinciaService.crear(req.body)); } catch (e) { responderError(e, res); }
});

router.put('/provincias/:id', async (req, res) => {
  try {
    const provincia = await provinciaService.actualizar(req.params.id, req.body);
    if (!provincia) return res.status(404).json({ error: 'La provincia no existe.' });
    res.json(provincia);
  } catch (e) { responderError(e, res); }
});

router.delete('/provincias/:id', async (req, res) => {
  try {
    if (!await provinciaService.eliminar(req.params.id)) return res.status(404).json({ error: 'La provincia no existe.' });
    res.json({ mensaje: 'Provincia eliminada correctamente.' });
  } catch (e) { responderError(e, res); }
});

module.exports = router;
