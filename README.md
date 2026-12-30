# EL UNIVERSO DE LESLIE 🪐

Un sistema solar mágico e interactivo con mensajes de fe, esperanza, fortaleza y sueños, creado especialmente para **Leslie**.

- 7 planetas interactivos + 1 planeta secreto que se desbloquea al visitar los 7.
- Música instrumental romántica opcional (generada con Web Audio API, sin archivos externos).
- Dedicatoria final especial.
- **PWA instalable**: funciona offline después de la primera carga y se puede agregar a la pantalla de inicio del iPhone.
- 100% estático: sin APIs, sin bases de datos y sin recursos externos.

## Subir a GitHub Pages (paso a paso)

### Opción A: desde la web de GitHub (la más fácil)
1. Crea una cuenta en [github.com](https://github.com) si aún no tienes.
2. Haz clic en **+ → New repository**.
3. Nombre sugerido: `universo-de-leslie` (en minúsculas, sin espacios).
4. Elige **Public** y **no** marques "Add a README file" (ya incluimos uno).
5. Haz clic en **Create repository**.
6. En la página del repositorio, haz clic en **uploading an existing file** (o **Add file → Upload files**).
7. Arrastra **todos los archivos y la carpeta `icons/`** de esta carpeta al navegador.  
   Incluye el archivo oculto `.nojekyll` (en Windows se ve al mostrar archivos ocultos; si no se sube, tampoco rompe nada).
8. Haz clic en **Commit changes**.
9. Ve a **Settings → Pages**.
10. En **Build and deployment**, en **Source**, elige **Deploy from a branch**.
11. En **Branch**, selecciona `main` y carpeta **/ (root)** → **Save**.
12. Espera 1–2 minutos. GitHub te mostrará la URL, por ejemplo:
    `https://TU-USUARIO.github.io/universo-de-leslie/`
13. Abre ese enlace. ¡Listo!

> Cada vez que cambies un archivo, súbelo de nuevo y GitHub Pages se actualiza solo en unos segundos.

### Opción B: con Git desde PowerShell (Windows)
```powershell
cd "C:\Users\patricia\Desktop\Universo-de-Leslie-GitHub"
git init
git add .
git commit -m "El Universo de Leslie"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/universo-de-leslie.git
git push -u origin main
```
Después activa **Settings → Pages → Deploy from a branch → main / (root)**.

## Instalar en el iPhone (Safari)
1. Abre la URL de GitHub Pages en **Safari** en el iPhone.
2. Espera a que cargue por completo (así se guarda para uso offline).
3. Toca **Compartir** (cuadrado con flecha hacia arriba).
4. Elige **Agregar a pantalla de inicio** → **Agregar**.
5. Ábrela desde el ícono de la pantalla de inicio: se verá como una app, sin barra de Safari, y funcionará **sin internet**.

## Notas técnicas
- Todos los caminos son relativos (`./`), por lo que funciona tanto en la raíz (`usuario.github.io`) como en subcarpetas (`usuario.github.io/universo-de-leslie/`).
- El Service Worker (`service-worker.js`) guarda `index.html`, `styles.css`, `app.js`, `manifest.json`, `404.html` y los iconos en caché.
- `.nojekyll` evita que GitHub Pages procese el sitio con Jekyll.
- La música se genera en el navegador al tocar el botón **Música** (requiere interacción del usuario en iOS).

---
Hecho con cariño para que Leslie nunca deje de brillar. ✨
