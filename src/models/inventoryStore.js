/**
 * Almacen de datos en memoria para el inventario.
 * En un entorno real esto seria reemplazado por una base de datos
 * (PostgreSQL, MongoDB, etc.). Se usa memoria para mantener el
 * caso de estudio simple y facil de probar en CI sin infraestructura.
 */

let products = [];
let movements = [];
let nextProductId = 1;
let nextMovementId = 1;

function resetStore() {
  products = [];
  movements = [];
  nextProductId = 1;
  nextMovementId = 1;
}

function createProduct({ name, sku, quantity = 0 }) {
  const product = {
    id: nextProductId++,
    name,
    sku,
    quantity,
    createdAt: new Date().toISOString(),
  };
  products.push(product);
  return product;
}

function getAllProducts() {
  return products;
}

function getProductById(id) {
  return products.find((p) => p.id === Number(id));
}

function getProductBySku(sku) {
  return products.find((p) => p.sku === sku);
}

function registerMovement({ productId, type, quantity, reason }) {
  const product = getProductById(productId);
  if (!product) {
    throw new Error('PRODUCT_NOT_FOUND');
  }
  if (!['ENTRADA', 'SALIDA'].includes(type)) {
    throw new Error('INVALID_MOVEMENT_TYPE');
  }
  if (quantity <= 0) {
    throw new Error('INVALID_QUANTITY');
  }

  if (type === 'SALIDA' && product.quantity < quantity) {
    throw new Error('INSUFFICIENT_STOCK');
  }

  product.quantity += type === 'ENTRADA' ? quantity : -quantity;

  const movement = {
    id: nextMovementId++,
    productId: product.id,
    type,
    quantity,
    reason: reason || null,
    resultingStock: product.quantity,
    timestamp: new Date().toISOString(),
  };
  movements.push(movement);
  return movement;
}

function getMovementsByProduct(productId) {
  return movements.filter((m) => m.productId === Number(productId));
}

function getAllMovements() {
  return movements;
}

module.exports = {
  resetStore,
  createProduct,
  getAllProducts,
  getProductById,
  getProductBySku,
  registerMovement,
  getMovementsByProduct,
  getAllMovements,
};
