# Personajes animados 🐾

Los personajes que pasean por el header y sobre la lista de planes se configuran en `js/personajes.js`.

Para agregar los tuyos:

1. Guarda aquí un **PNG con fondo transparente** (recortado, sin fondo).
   - Nombre en minúscula, sin espacios ni tildes: `mi-personaje.png`.
   - Que el personaje **mire hacia la derecha** (al caminar hacia la izquierda se voltea solo).
   - Tamaño recomendado: unos 200×200 px, menos de 100 KB.
2. En `js/personajes.js`, agrégalo a la lista `PERSONAJES`:

```js
{ nombre: 'Mi personaje', tipo: 'perrito', donde: 'ambos', imagen: 'assets/personajes/mi-personaje.png', frase: '¡Vamos!' }
```

- `tipo` define cómo se mueve: `'perrito'` o `'gato'` caminan, `'conejo'` salta, `'pajarito'` vuela.
- `donde`: `'header'`, `'planes'` o `'ambos'`.

Los personajes se turnan: en el header pasan uno a la vez y sobre la lista aparece uno al azar.
Si una imagen no carga, aparece el animal original de ese tipo.
