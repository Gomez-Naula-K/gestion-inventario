const path = require('path');
const express = require('express');
const productsRouter = require('./routes/products');
const movementsRouter = require('./routes/movements');

function createApp() {
  const app = express();

  app.use(express.json());

  // Endpoint de verificacion de salud - usado por los workflows de CD
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'gestion-inventario',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/info', (req, res) => {
    res.status(200).json({
      message: 'Sistema de Gestion de Inventario con Trazabilidad',
      version: process.env.npm_package_version || '1.0.0',
    });
  });

  app.use('/api/products', productsRouter);
  app.use('/api/movements', movementsRouter);

  // Dashboard visual estatico (HTML/CSS/JS) que consume la API anterior
  app.use(express.static(path.join(__dirname, '..', 'public')));

  // 404 para rutas no definidas
  app.use((req, res) => {
    res.status(404).json({ error: 'Recurso no encontrado' });
  });

  // Manejador de errores general
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}

module.exports = createApp;
