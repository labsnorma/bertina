# Bertina

**Un toque para que tu robot Dreame cambie de planta y limpie.**

*[English version](README.en.md)*

Bertina es un pequeño script de Google Apps Script más un atajo de móvil. Con un botón en la pantalla de inicio, tu robot aspirador Dreame cambia al mapa de la planta que elijas y empieza a limpiar. También puedes pausar, seguir, mandarlo a la base o pedirle que diga dónde está.

Un proyecto de [Labsnorma](https://github.com/labsnorma).

> **Aviso importante.** Bertina usa la nube de Dreamehome de forma **no oficial**. No está afiliado a Dreame ni aprobado por ella, y puede dejar de funcionar en cualquier momento si Dreame cambia algo. Úsalo bajo tu propia responsabilidad. "Dreame" es una marca de sus propietarios y se menciona solo para indicar compatibilidad.

## Por qué existe

Con dos plantas mapeadas, ni la app Casa de Apple (Matter) ni las escenas de Dreamehome pueden cambiar el mapa activo del robot. Las rutinas arrancan la limpieza solo si el mapa cargado es el de esa planta. Bertina resuelve ese paso: cambia el mapa y luego empieza a limpiar, todo con un toque.

## Qué necesitas

- Un robot Dreame con varios mapas guardados. **Solo está probado en un Dreame L10s Ultra Gen 3**, con cuenta de región Europa. Otros modelos pueden comportarse distinto.
- Una cuenta de Dreamehome que entre con **email y contraseña**. Si entras con Google o Apple, esta vía no sirve.
- Una cuenta de Google (para Apps Script, gratis).
- Un iPhone (app Atajos) o un Android (app HTTP Shortcuts).
- Un ordenador para la configuración inicial. El editor de Apps Script es muy incómodo en el móvil.

## Cómo funciona

```
Atajo del móvil  ──►  tu Apps Script (aplicación web)  ──►  nube de Dreamehome  ──►  tu robot
   (un toque)           inicia sesión, firma la orden,
                        cambia de mapa y limpia
```

Cada persona instala el script en **su propia** cuenta de Google. Tu contraseña de Dreamehome vive solo en las propiedades de tu script. Nadie más pasa por ahí, y Bertina no recibe ni guarda ningún dato tuyo.

## Instalación

### 1. Crear el proyecto

1. Entra en [script.google.com](https://script.google.com) y crea un **proyecto nuevo**.
2. Borra lo que haya en el editor y pega el contenido de [`Codigo.gs`](Codigo.gs).
3. Guarda.

### 2. Añadir tus datos como propiedades

En el engranaje (**Configuración del proyecto**), baja a **Propiedades del script** y añade:

| Propiedad | Valor |
|---|---|
| `DREAME_EMAIL` | tu email de Dreamehome |
| `DREAME_PASSWORD` | tu contraseña de Dreamehome |
| `DREAME_TOKEN` | una clave larga inventada por ti, sin espacios ni símbolos raros |
| `DREAME_MAPA_1` | id del mapa de la planta 1 (lo averiguas en el paso 4) |
| `DREAME_MAPA_2` | id del mapa de la planta 2 (paso 4) |

Opcionales: `DREAME_NOMBRE_1`, `DREAME_NOMBRE_2` (nombres que verás en los mensajes), `DREAME_REGION` (por defecto `eu`), `DREAME_COUNTRY` (por defecto `ES`; si el login falla, prueba `GB`) y `DREAME_LANG` (por defecto `en`).

### 3. Probar el inicio de sesión

En el desplegable de funciones elige `pruebaLogin` y pulsa **Ejecutar**. Acepta los permisos que pida Google. Debe aparecer `LOGIN OK` en el registro. Después ejecuta `pruebaDispositivos`: tiene que salir tu robot.

### 4. Averiguar los ids de tus mapas

1. En Dreamehome, selecciona la **planta 1** y ejecuta `leerMapas`. Apunta el `curr_id` que aparece en el registro (las líneas `mapa:` listan los mapas guardados).
2. Selecciona la **planta 2** y repite.
3. Guarda cada número en `DREAME_MAPA_1` y `DREAME_MAPA_2`.

### 5. Probar el cambio de mapa y la limpieza

1. Con el robot en la base, ejecuta `probarCambioPlanta1` y luego `probarCambioPlanta2`. Solo cambian de mapa. Comprueba en Dreamehome que la planta cambia (puede tardar unos segundos).
2. Después prueba `limpiarPlanta1`. **Esta sí arranca el robot**, así que ponlo en la base de esa planta y deja sitio libre.

### 6. Publicar como aplicación web

1. **Implementar → Nueva implementación → Aplicación web.**
2. *Ejecutar como:* **Yo**. *Quién tiene acceso:* **Cualquier usuario**.
3. Copia la URL que termina en `/exec`.
4. Comprueba que está protegida: abre `…/exec?accion=planta1&token=mal` en el navegador. Debe responder **No autorizado** y el robot no se mueve.

Si cambias el código más adelante, vuelve a **Implementar → Gestionar implementaciones →** lápiz **→ Nueva versión**. La URL no cambia.

## Órdenes disponibles

| URL (`…/exec?…&token=TU_CLAVE`) | Qué hace |
|---|---|
| `accion=planta1` | Cambia al mapa de la planta 1 y limpia |
| `accion=planta2` | Cambia al mapa de la planta 2 y limpia |
| `accion=pausar` | Pausa la limpieza |
| `accion=seguir` | Reanuda la limpieza pausada |
| `accion=parar` | Detiene la limpieza |
| `accion=base` | Manda al robot a la base |
| `accion=localizar` | El robot dice dónde está (no verificada en el L10s Ultra Gen 3) |

No uses `planta1` o `planta2` para retomar una limpieza pausada: cambian de mapa y empiezan una limpieza nueva desde cero. Para eso está `seguir`.

## Atajos del móvil

### iPhone (Atajos)

Un único atajo con menú:

1. **Elegir del menú** con las opciones *Planta 1, Planta 2, Pausar, Seguir, Base* (y *Localizar* si quieres).
2. Dentro de cada opción: **Obtener contenido de URL** con su dirección (`…/exec?accion=planta1&token=TU_CLAVE`, etc.) y debajo **Mostrar contenido**, para ver la respuesta.
3. Añádelo a la pantalla de inicio desde el botón de compartir.

### Android (HTTP Shortcuts)

1. Instala **HTTP Shortcuts**.
2. Crea una variable de tipo **Select** con las mismas opciones (valores `planta1`, `planta2`, `pausar`, `seguir`, `base`).
3. Crea un atajo con la URL `…/exec?accion={variable}&token=TU_CLAVE` y ponlo en la pantalla de inicio.

## Seguridad y privacidad

- **Tu `DREAME_TOKEN` es la llave de tu robot.** Quien tenga tu URL y esa clave puede moverlo. No compartas capturas de tus atajos ni la URL completa.
- **No subas nunca tu contraseña, tu token ni tu URL** a GitHub ni a ningún sitio. El código de este repositorio no los contiene: se leen de las propiedades de tu script.
- Bertina no tiene servidor propio. No recibe, guarda ni envía tus datos a nadie salvo a la nube de Dreame, desde tu propio script.
- La nube de Dreame a veces responde "sin respuesta" (código 80001) aunque el robot sí ejecute la orden. El script lo trata como correcto.

## Limitaciones

- API no oficial: puede romperse sin aviso.
- Probado solo en un Dreame L10s Ultra Gen 3, con dos mapas, en Europa.
- Solo gestiona dos plantas y el primer robot de la cuenta.
- El cambio de mapa por la nube no fue fiable en otros proyectos que lo intentaron. Aquí funciona con el modelo indicado, pero no hay garantías con otros.
- Si usas Home Assistant, su integración de Dreame ya cubre esto y está mucho más trabajada.

## ¿Funciona en tu modelo?

Si lo pruebas en otro Dreame, abre un *issue* contando el modelo, la región y qué órdenes funcionaron. Así podemos ir completando una lista de modelos probados.

## Créditos

El protocolo y las órdenes salen del trabajo de la comunidad. Gracias a:

- [malard/node-dreame](https://github.com/malard/node-dreame), por la documentación del inicio de sesión.
- [Tasshack/dreame-vacuum](https://github.com/Tasshack/dreame-vacuum), la integración de Home Assistant, de donde salen las órdenes, la selección de mapa y la firma de las peticiones.

Revisa las licencias de esos proyectos si reutilizas partes de este código.

## Licencia

[MIT](LICENSE) © 2026 Labsnorma
