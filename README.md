# Syntax Terror

## Prototipo de frontend

La interfaz está en `frontend/` y no requiere Node ni dependencias adicionales.

1. Configura `SYNTAX_TERROR_API_BASE` en `frontend/config.js` con el `ApiUrl` de SAM. Para una API local, usa `http://127.0.0.1:3000`.
2. Desde la raíz del proyecto, sirve la interfaz con:

   ```bash
   python -m http.server 8000 --directory frontend
   ```

3. Abre `http://127.0.0.1:8000`.

El historial guarda los IDs de las partidas en el almacenamiento local del navegador y recupera su estado mediante la API. La API lee las partidas de S3; las credenciales de AWS no se exponen al frontend.