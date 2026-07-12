const createApp = require('./app');

const PORT = process.env.PORT || 3000;
const app = createApp();

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor de Gestion de Inventario corriendo en el puerto ${PORT}`);
  });
}

module.exports = app;
