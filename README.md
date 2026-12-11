# Ruleta de premios (14 espacios)

## Qué incluye
- `public/index.html`: ruleta pública con 14 espacios y giro independiente aleatorio.
- `public/admin.html`: panel de administración para cambiar los textos y publicar un espacio anunciado.
- `netlify/functions/state.mjs`: API protegida para guardar la configuración.
- Netlify Blobs almacena la configuración compartida entre dispositivos.

El anuncio del organizador se muestra claramente en la página pública y **no altera el resultado de los giros**. La página pública no contiene la contraseña administrativa.

## Publicar en Internet (Netlify)
1. Descomprime este proyecto en tu computadora.
2. Sube la carpeta a un repositorio privado o público de GitHub.
3. Entra a https://app.netlify.com/ y elige **Add new site → Import an existing project**.
4. Conecta el repositorio. Netlify detectará `netlify.toml`.
5. En la configuración del sitio, abre **Environment variables** y crea:
   - Nombre: `ADMIN_PASSWORD`
   - Valor: una contraseña nueva y exclusiva, larga y difícil de adivinar.
   No uses una contraseña que ya utilices en otros servicios ni publiques la contraseña en mensajes.
6. Vuelve a desplegar el sitio (**Trigger deploy → Deploy site**).

## Enlaces después del despliegue
- Ruleta pública: `https://TU-SITIO.netlify.app/`
- Administración: `https://TU-SITIO.netlify.app/admin.html`

## Notas
- Se necesita una cuenta de Netlify y conectar el proyecto para habilitar la función y el almacenamiento compartido. No se requiere Firebase.
- No publiques la contraseña administrativa. La contraseña se valida en el servidor mediante la variable `ADMIN_PASSWORD`.
- La configuración pública se refresca automáticamente cada 10 segundos.
- Antes de usarla en un sorteo real, prueba los giros y la actualización desde dos dispositivos distintos.
