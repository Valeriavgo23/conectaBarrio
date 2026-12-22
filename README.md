# ConectaBarrio

En este proyecto hice una aplicación para que las personas de un barrio puedan compartir iniciativas y conocer a sus líderes. Lo desarrollé con Angular 22 siguiendo las indicaciones del taller.

## ¿Qué puedo hacer?

- Ver las solicitudes de la comunidad y buscarlas por título o descripción.
- Marcar solicitudes como prioritarias. El contador se actualiza mientras la aplicación está abierta.
- Abrir el detalle de una solicitud.
- Ver los líderes disponibles.
- Enviar una solicitud nueva con un líder, un título y una descripción.

## Sobre los datos

La guía pide usar JSONPlaceholder, así que no instalé ni construí un backend propio. La aplicación consulta sus solicitudes en `/posts` y sus líderes en `/users`.

JSONPlaceholder sirve para practicar y acepta el envío de solicitudes, pero no las guarda. Las que envío aparecen mientras la aplicación sigue abierta; si recargo la página, desaparecen. Esto se avisa en la aplicación.

## Cómo ejecutar el proyecto

Abre PowerShell en la carpeta `conecta-barrio` y ejecuta:

```powershell
npm install
npm start
```

Después abre `http://localhost:4200/`. Para generar la versión lista para publicar:

```powershell
npm run build
```

## Páginas

| Dirección            | Qué muestra                          |
| -------------------- | ------------------------------------ |
| `/`                  | Inicio                               |
| `/solicitudes`       | Solicitudes, búsqueda y prioridades  |
| `/solicitudes/nueva` | Formulario para enviar una solicitud |
| `/solicitudes/:id`   | Detalle de una solicitud             |
| `/lideres`           | Líderes consultados desde la API     |

## Organización

- `src/app/pages/`: las páginas de la aplicación.
- `src/app/shared/components/`: piezas que se reutilizan, como la tarjeta de solicitud.
- `src/app/services/`: conexión con JSONPlaceholder y datos que se comparten entre páginas.
- `src/app/models/`: forma de los datos que usa la aplicación.
- `src/app/app.routes.ts`: direcciones de las páginas.
- `src/app/app.config.ts`: configuración general.
- `docs/bitacora-ia.md`: registro sencillo de cómo usé IA durante el trabajo.

## Comprobaciones manuales

| #   | Qué pruebo                                                                          | Qué debería pasar                                                                                        |
| --- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1   | Abro `/` y uso los enlaces principales.                                             | Aparece el inicio y puedo moverme entre las páginas.                                                     |
| 2   | Abro `/solicitudes` con conexión a internet.                                        | Veo la carga y luego las solicitudes de JSONPlaceholder.                                                 |
| 3   | Desconecto internet al cargar solicitudes y luego pulso **Reintentar**.             | Aparece un aviso de error y puedo volver a intentarlo.                                                   |
| 4   | Pruebo la lista cuando la API responde con `[]`.                                    | Aparece el mensaje de que todavía no hay solicitudes.                                                    |
| 5   | Busco una palabra que esté en un título y luego otra que esté en una descripción.   | La lista muestra las coincidencias y cambia el número de resultados.                                     |
| 6   | Busco una palabra que no exista y pulso **Limpiar búsqueda**.                       | Veo el mensaje sin coincidencias y luego vuelve la lista completa.                                       |
| 7   | Pulso **Priorizar** y después vuelvo a pulsarlo en la misma solicitud.              | Cambia el botón y el contador sube y baja.                                                               |
| 8   | Abro una solicitud con un identificador existente, por ejemplo `/solicitudes/1`.    | Se muestra el título y la descripción de esa solicitud.                                                  |
| 9   | Abro `/solicitudes/0` o una dirección con un identificador inexistente.             | Se indica que no se encontró la solicitud, sin mostrar datos incorrectos.                                |
| 10  | Abro `/lideres` con conexión a internet.                                            | Aparecen los perfiles recibidos de JSONPlaceholder.                                                      |
| 11  | Desconecto internet al cargar líderes y luego pulso **Reintentar**.                 | Aparece el error y puedo volver a consultar la lista.                                                    |
| 12  | Abro **Nueva solicitud** e intento enviar sin elegir líder ni completar los campos. | Se indican los campos pendientes y no se envía nada.                                                     |
| 13  | Completo el formulario y lo envío; luego recargo la página.                         | Veo el aviso del envío y la solicitud durante la sesión; al recargar, JSONPlaceholder ya no la conserva. |

Para revisar los casos de lista vacía o errores sin cambiar el código de la aplicación, se puede simular la respuesta de la API desde las herramientas de desarrollo del navegador.

## Publicación en GitHub Pages

Dejé un flujo para que GitHub compile y publique la aplicación cada vez que se actualice la rama `main` o `master`. El flujo ajusta la dirección base al nombre del repositorio y prepara `404.html`, necesario para que funcionen direcciones como `/solicitudes/1`.

Para activarlo:

1. Sube el proyecto a un repositorio de GitHub.
2. En ese repositorio, abre **Settings > Pages** y selecciona **GitHub Actions** como origen.
3. Sube los cambios a `main` o `master` y espera a que termine la acción **Deploy Angular to GitHub Pages**.
4. Abre la dirección que muestra la acción y comprueba tanto el inicio como una ruta interna.

También puedo generar la versión para publicar con `npm run build`; queda en `dist/conecta-barrio/browser`.
