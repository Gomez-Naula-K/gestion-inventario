const express = require('express');
const store = require('../models/inventoryStore');

const router = express.Router();

// GET /api/products - listar todos los productos
router.get('/', (req, res) => {
  res.status(200).json({ data: store.getAllProducts() });
});

// GET /api/products/:id - obtener un producto por id
router.get('/:id', (req, res) => {
  const product = store.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Producto no encontrado' });
  }
  return res.status(200).json({ data: product });
});

// POST /api/products - crear un nuevo producto
router.post('/', (req, res) => {
  const { name, sku, quantity } = req.body;

  if (!name || !sku) {
    return res.status(400).json({ error: 'Los campos "name" y "sku" son obligatorios' });
  }

  if (store.getProductBySku(sku)) {
    return res.status(409).json({ error: `Ya existe un producto con el SKU "${sku}"` });
  }

  if (quantity !== undefined && (typeof quantity !== 'number' || quantity < 0)) {
    return res.status(400).json({ error: 'El campo "quantity" debe ser un numero mayor o igual a 0' });
  }

  const product = store.createProduct({ name, sku, quantity: quantity || 0 });
  return res.status(201).json({ data: product });
});

// GET /api/products/:id/movements - historial de movimientos de un producto
router.get('/:id/movements', (req, res) => {
  const product = store.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Producto no encontrado' });
  }
  return res.status(200).json({ data: store.getMovementsByProduct(req.params.id) });
});

module.exports = router;
