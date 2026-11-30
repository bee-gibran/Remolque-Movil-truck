# Guía de Escalabilidad Modular

Para agregar futuros mini-proyectos sin romper la web:
1. Crea un archivo nuevo aquí (ej: `modules/carrito.js` o `modules/ruleta-descuentos.js`).
2. Encapsula su lógica dentro de un objeto (ej: `const CarritoModule = { init() { ... } }`).
3. Impórtalo en `index.html` antes de `./js/app.js` y llama a `CarritoModule.init()` dentro de `app.js`.
