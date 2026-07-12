const request = require('supertest');
const createApp = require('../src/app');
const store = require('../src/models/inventoryStore');

const app = createApp();

async function crearProducto(overrides = {}) {
  const res = await request(app)
    .post('/api/products')
    .send({ name: 'Producto de prueba', sku: 'PRB-001', quantity: 20, ...overrides });
  return res.body.data;
}

beforeEach(() => {
  store.resetStore();
});

describe('POST /api/movements', () => {
  it('registra una ENTRADA y aumenta el stock', async () => {
    const product = await crearProducto();

    const res = await request(app)
      .post('/api/movements')
      .send({ productId: product.id, type: 'ENTRADA', quantity: 15, reason: 'Reposicion' });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.resultingStock).toBe(35);
  });

  it('registra una SALIDA y disminuye el stock', async () => {
    const product = await crearProducto({ quantity: 30 });

    const res = await request(app)
      .post('/api/movements')
      .send({ productId: product.id, type: 'SALIDA', quantity: 10, reason: 'Venta' });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.resultingStock).toBe(20);
  });

  it('rechaza SALIDA con stock insuficiente (regla critica de negocio)', async () => {
    const product = await crearProducto({ quantity: 5 });

    const res = await request(app)
      .post('/api/movements')
      .send({ productId: product.id, type: 'SALIDA', quantity: 100 });

    expect(res.statusCode).toBe(409);
    expect(res.body.error).toMatch(/insuficiente/i);
  });

  it('rechaza movimiento con producto inexistente', async () => {
    const res = await request(app)
      .post('/api/movements')
      .send({ productId: 9999, type: 'ENTRADA', quantity: 10 });

    expect(res.statusCode).toBe(404);
  });

  it('rechaza tipo de movimiento invalido', async () => {
    const product = await crearProducto();
    const res = await request(app)
      .post('/api/movements')
      .send({ productId: product.id, type: 'TRANSFERENCIA', quantity: 5 });

    expect(res.statusCode).toBe(400);
  });

  it('rechaza cantidad menor o igual a 0', async () => {
    const product = await crearProducto();
    const res = await request(app)
      .post('/api/movements')
      .send({ productId: product.id, type: 'ENTRADA', quantity: 0 });

    expect(res.statusCode).toBe(400);
  });
});

describe('GET /api/products/:id/movements', () => {
  it('devuelve el historial de movimientos de un producto', async () => {
    const product = await crearProducto();
    await request(app)
      .post('/api/movements')
      .send({ productId: product.id, type: 'ENTRADA', quantity: 5 });
    await request(app)
      .post('/api/movements')
      .send({ productId: product.id, type: 'SALIDA', quantity: 3 });

    const res = await request(app).get(`/api/products/${product.id}/movements`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(2);
  });
});
