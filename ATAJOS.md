# Atajos del móvil para Bertina

*[English version](SHORTCUTS.en.md)*

Esta guía empieza donde acaba la instalación del [README](README.md): ya tienes el script publicado como aplicación web y una URL que termina en `/exec`. Ahora falta el botón en tu móvil.

Lo que vas a conseguir: **un único icono en la pantalla de inicio** que abre un menú con *Planta 1, Planta 2, Pausar, Seguir y Base*. Tocas una opción y tu robot obedece.

> **Antes de empezar.** Necesitas tu URL `/exec` completa y tu `DREAME_TOKEN`. Esa clave es la llave de tu robot: quien tenga la URL y la clave puede moverlo. No compartas capturas de estos pasos con la URL o el token a la vista.

## 0. Prepara tus direcciones

Cada orden es la misma URL con un final distinto. Sustituye `TU_URL` por tu dirección `/exec` y `TU_CLAVE` por tu `DREAME_TOKEN`:

| Opción del menú | Dirección completa |
|---|---|
| Planta 1 | `TU_URL?accion=planta1&token=TU_CLAVE` |
| Planta 2 | `TU_URL?accion=planta2&token=TU_CLAVE` |
| Pausar | `TU_URL?accion=pausar&token=TU_CLAVE` |
| Seguir | `TU_URL?accion=seguir&token=TU_CLAVE` |
| Base | `TU_URL?accion=base&token=TU_CLAVE` |
| Localizar (opcional) | `TU_URL?accion=localizar&token=TU_CLAVE` |

Ejemplo con datos inventados:
`https://script.google.com/macros/s/AKfy-EJEMPLO/exec?accion=planta1&token=mi-clave-larga-123`

**Prueba segura antes de nada.** Pega en el navegador del móvil la dirección de *Planta 1* pero con `token=mal`. Debe responder **No autorizado** y el robot no se mueve. Si responde otra cosa, vuelve al paso 6 del README.

**Consejo.** Escribe estas direcciones en una nota del móvil y cópialas desde ahí. Tendrás que pegarlas varias veces, y en el móvil es fácil equivocarse al teclear.

---

## iPhone (app Atajos)

La app **Atajos** viene instalada en el iPhone. Si la borraste, está gratis en la App Store.

### 1. Crear el atajo

1. Abre **Atajos** y toca **+** (arriba a la derecha) para crear un atajo nuevo.
2. Toca el nombre de arriba y ponle **Bertina**.

### 2. Añadir el menú

1. Toca **Añadir acción** y busca **Seleccionar del menú**. En algunas versiones se llama **Elegir del menú**.
2. La acción trae dos opciones de ejemplo. Cámbialas por **Planta 1** y **Planta 2**, y con **Añadir nuevo ítem** añade **Pausar**, **Seguir** y **Base** (y **Localizar** si quieres).
3. Verás que debajo aparece un bloque vacío por cada opción.

### 3. Qué hace cada opción

Dentro de **cada** opción del menú, añade estas dos acciones en este orden:

1. **Obtener contenido de URL**. Escribe en el campo la dirección completa de esa opción, de la tabla del paso 0.
2. **Mostrar resultado**. Sirve para ver la respuesta de Bertina, por ejemplo "Limpiando planta 1…". Si no la encuentras, busca **Mostrar**.

Repite para cada opción, cambiando solo la dirección.

> Truco: para no escribir cinco veces la dirección, completa la primera opción, mantén pulsadas las dos acciones, copia y pega bajo la siguiente opción. Después cambia solo la parte de `accion=`.

### 4. Probarlo

1. Toca el botón **▶** de abajo a la derecha.
2. Elige **Base** o **Localizar** para una primera prueba suave.
3. La primera vez, iOS puede preguntarte si Atajos puede conectarse a `script.google.com`. Pulsa **Permitir**.
4. Debe salir un mensaje como "Volviendo a la base (code 0)". Algunas veces la nube de Dreame responde "sin respuesta" aunque el robot sí obedezca; el script lo trata como correcto.

### 5. Ponerlo en la pantalla de inicio

1. En el editor del atajo, toca el icono de **ajustes** (los controles de la parte de abajo) o el nombre del atajo para abrir sus **Detalles**.
2. Elige **Añadir a pantalla de inicio**.
3. Puedes cambiarle el nombre y el icono (por ejemplo, con el logo de Bertina) antes de confirmar.
4. Toca **Añadir**.

También puedes lanzarlo con la voz: "Oye Siri, Bertina". Siri abrirá el menú.

### Si compartes tu atajo

No compartas el enlace de iCloud de tu atajo tal cual: lleva dentro tu URL y tu clave. Antes de compartirlo, sustituye las direcciones por `TU_URL` y `TU_CLAVE`.

---

## Android (app HTTP Shortcuts)

Android no trae una app como Atajos, pero hay una gratuita y de código abierto llamada **HTTP Shortcuts**. Haz estos pasos en el móvil que vas a usar. Los nombres de los menús pueden variar un poco según la versión; la [documentación oficial](https://http-shortcuts.rmy.ch) tiene el detalle.

### 1. Instalar la app

Busca **HTTP Shortcuts** en Google Play o en F-Droid. El autor es Waboodoo.

### 2. Crear la variable con el menú

La app llama *variables* a los valores que puedes elegir al ejecutar. Aquí la usarás para el menú:

1. Abre el apartado **Variables** y crea una nueva.
2. Elige el tipo **Selección** (en algunas versiones, **Opción múltiple** o *Select / Multiple Choice*).
3. Ponle de nombre `opcion`.
4. Añade las opciones. Cada una tiene un **nombre** que verás en el menú y un **valor** que se enviará:

| Nombre (lo que ves) | Valor (lo que se envía) |
|---|---|
| Planta 1 | `planta1` |
| Planta 2 | `planta2` |
| Pausar | `pausar` |
| Seguir | `seguir` |
| Base | `base` |
| Localizar (opcional) | `localizar` |

5. Guarda.

### 3. Crear el atajo

1. Crea un atajo nuevo del tipo normal (**Regular shortcut** en inglés) y ponle de nombre **Bertina**.
2. En **URL**, escribe `TU_URL?accion=` y, justo después, inserta la variable `opcion` con el botón de variables que hay junto al campo (el icono `{ }`). Después añade `&token=TU_CLAVE`. Debe quedar así:

   `TU_URL?accion=` + *(variable opcion)* + `&token=TU_CLAVE`

3. Método: **GET**.
4. En el apartado de **manejo de la respuesta**, elige mostrarla en un **diálogo** o un aviso, para ver lo que contesta Bertina.
5. Guarda.

### 4. Probarlo

Toca el atajo. Te preguntará qué opción quieres; elige **Base** o **Localizar** para una primera prueba suave. Debe aparecer la respuesta con "(code 0)".

### 5. Ponerlo en la pantalla de inicio

Mantén pulsado el atajo en la lista de la app y elige la opción de **colocarlo en la pantalla de inicio**. Cada vez que lo toques saldrá el menú.

---

## Si algo no funciona

| Qué ves | Qué pasa |
|---|---|
| **No autorizado** | El token de la URL no coincide con `DREAME_TOKEN`. Compara, sin espacios de más |
| **Ocupado, otra orden en curso** | Has lanzado dos órdenes seguidas. Espera unos segundos |
| **Acción desconocida** | La parte de `accion=` está mal escrita. Revisa la tabla del paso 0 |
| **Falta DREAME_MAPA_1…** | Falta esa propiedad en el script. Vuelve al paso 4 del README |
| **ERROR** seguido de texto largo | Falló el inicio de sesión o la orden. Ejecuta `pruebaLogin` en el editor de Apps Script para ver el motivo |
| No pasa nada en el robot, pero sale "code 0" | Comprueba en Dreamehome que el robot está en la base de esa planta. Si el robot estaba apagado o sin conexión, ignora la orden |
| Cambió de planta pero no limpió | Tras cambiar de mapa el script espera 6 segundos. Prueba otra vez con el robot en su base |

Si sigue sin funcionar, abre un *issue* en el repositorio con lo que sale en el **Registro de ejecución** de Apps Script. **Antes de pegarlo, comprueba que no lleva tu URL ni tu clave.**
