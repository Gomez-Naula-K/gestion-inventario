const express = require('express');
const store = require('../models/inventoryStore');

const router = express.Router();

const ERROR_MESSAGES = {
  PRODUCT_NOT_FOUND: { status: 404, message: 'Producto no encontrado' },
  INVALID_MOVEMENT_TYPE: { status: 400, message: 'El tipo de movimiento debe ser ENTRADA o SALIDA' },
  INVALID_QUANTITY: { status: 400, message: 'La cantidad debe ser mayor a 0' },
  INSUFFICIENT_STOCK: { status: 409, message: 'Stock insuficiente para realizar la salida' },
};

// GET /api/movements - listar todos los movimientos
router.get('/', (req, res) => {
  res.status(200).json({ data: store.getAllMovements() });
});

// POST /api/movements - registrar un movimiento de entrada o salida
router.post('/', (req, res) => {
  const { productId, type, quantity, reason } = req.body;

  if (!productId || !type || quantity === undefined) {
    return res.status(400).json({
      error: 'Los campos "productId", "type" y "quantity" son obligatorios',
    });
  }

  try {
    const movement = store.registerMovement({ productId, type, quantity, reason });
    return res.status(201).json({ data: movement });
  } catch (err) {
    const mapped = ERROR_MESSAGES[err.message];
    if (mapped) {
      return res.status(mapped.status).json({ error: mapped.message });
    }
    return res.status(500).json({ error: 'Error interno al registrar el movimiento' });
  }
});

module.exports = router;
