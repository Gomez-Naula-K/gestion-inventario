const request = require('supertest');
const createApp = require('../src/app');
const store = require('../src/models/inventoryStore');

const app = createApp();

beforeEach(() => {
  store.resetStore();
});

describe('POST /api/products', () => {
  it('crea un producto valido y responde 201', async () => {
    const res = await request(app)
      .post('/api/products')
      .send({ name: 'Mouse inalambrico', sku: 'MOU-001', quantity: 50 });

    expect(res.statusCode).toBe(201);
    expect(res.body.data).toMatchObject({
      name: 'Mouse inalambrico',
      sku: 'MOU-001',
      quantity: 50,
    });
    expect(res.body.data.id).toBeDefined();
  });

  it('rechaza la creacion sin campos obligatorios', async () => {
    const res = await request(app).post('/api/products').send({ name: 'Sin SKU' });
    expect(res.statusCode).toBe(400);
  });

  it('rechaza SKU duplicado', async () => {
    await request(app).post('/api/products').send({ name: 'Teclado', sku: 'TEC-001' });
    const res = await request(app).post('/api/products').send({ name: 'Teclado 2', sku: 'TEC-001' });
    expect(res.statusCode).toBe(409);
  });

  it('rechaza quantity negativa', async () => {
    const res = await request(app)
      .post('/api/products')
      .send({ name: 'Monitor', sku: 'MON-001', quantity: -5 });
    expect(res.statusCode).toBe(400);
  });
});

describe('GET /api/products', () => {
  it('devuelve lista vacia inicialmente', async () => {
    const res = await request(app).get('/api/products');
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it('devuelve productos creados', async () => {
    await request(app).post('/api/products').send({ name: 'Mouse', sku: 'MOU-002' });
    const res = await request(app).get('/api/products');
    expect(res.body.data).toHaveLength(1);
  });
});

describe('GET /api/products/:id', () => {
  it('devuelve 404 si el producto no existe', async () => {
    const res = await request(app).get('/api/products/999');
    expect(res.statusCode).toBe(404);
  });

  it('devuelve el producto correcto', async () => {
    const created = await request(app)
      .post('/api/products')
      .send({ name: 'Webcam', sku: 'CAM-001', quantity: 10 });

    const res = await request(app).get(`/api/products/${created.body.data.id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.sku).toBe('CAM-001');
  });
});
