# Informe de rescate — Casa de cambio

| Dato | Valor |
|---|---|
| Slug | casa-de-cambio |
| Entidad | Divisa (/divisas): codigo, precio, tendencia |
| Inicio | 4/12/2026, 16:52:31 |
| Generado | 4/12/2026, 17:52:15 |
| XP / nivel | 1050 XP · 🏆 Leyenda de la demo |
| Insignias | 🧱 Maestro Flexbox, 📜 Domador de listas, 🧭 Navegante, 🐻 Oso de Zustand, 📡 Señal clara, 📝 Validador, 💾 Memoria de elefante, 🔐 Guardián de tokens, 👾 Cazajefes, 🎯 Francotirador, ⚡ Relámpago, 📓 Cronista |
| Jefe final | 6.9 min |
| Huella del código | 8a3210286c291af4 |
| API | 86 peticiones · 2 registros creados · 13 refresh |
| Variantes | 10111001 |

## Misiones

| # | Misión | Superada | Pistas |
|:---:|---|---|:---:|
| 1 | Tarjeta en forma | ✅ 4/12/2026, 17:26:29 (min 34) | 0 |
| 2 | Lista y buscador | ✅ 4/12/2026, 17:26:29 (min 34) | 0 |
| 3 | Rutas perdidas | ✅ 4/12/2026, 17:26:34 (min 34) | 0 |
| 4 | Estrella rebelde | ✅ 4/12/2026, 17:26:34 (min 34) | 0 |
| 5 | Datos frescos | ✅ 4/12/2026, 17:38:04 (min 46) | 0 |
| 6 | Formulario blindado | ✅ 4/12/2026, 17:38:04 (min 46) | 0 |
| 7 | Memoria de favoritos | ✅ 4/12/2026, 17:38:04 (min 46) | 0 |
| 8 | Sesión inmortal | ✅ 4/12/2026, 17:41:01 (min 49) | 0 |
| 👾 | Jefe final: la API hostil | ✅ 4/12/2026, 17:51:27 (min 59) | 0 |

## Bitácora

# Bitácora de rescate — Casa de cambio

> Escribe al menos 15 palabras por misión, con tus palabras y con datos de tu app
> (tu entidad, tus campos, lo que viste). Menciona algo de tu dominio: `divisas`,
> `codigo`, `precio` o `tendencia`. Las líneas que empiezan con ">" no cuentan.

### Misión 1

> ¿Qué propiedad de Flexbox estaba mal y cómo se veía la tarjeta antes y después?

El problema estaba en el flex de las tarjetas de las divisas, ya que tenía un valor de 0. Al cambiarlo a 1 el contenido aprovecha mejor el espacio y los elementos quedan bien organizados.

### Misión 2

> ¿Qué fallaba en la lista o el buscador y por qué importa la key?

El error era que se estaba usando el nombre de las divisas como identificador y algunos nombres se repetían. La solución fue utilizar el id, ya que es diferente para cada divisa.

### Misión 3

> ¿Qué error de navegación encontraste y cómo lo detectaste?

El problema era que al seleccionar una divisa se intentaba acceder a una ruta llamada Detalles, pero la ruta correcta era Detalle. Se corrigió el nombre y el envío del id.

### Misión 4

> ¿Por qué la estrella no reaccionaba (o reaccionaba mal)? ¿Qué regla de Zustand se rompía?

La estrella no cambiaba porque la tarjeta no estaba pendiente de los cambios de los favoritos. Se corrigió utilizando un selector de Zustand y creando un nuevo arreglo al agregar o quitar divisas.

### Misión 5

> ¿Qué hacía mal TanStack Query y cómo lo comprobaste?

El problema era que al crear una nueva divisa no aparecía en la lista hasta recargar la página. Se corrigió invalidando la consulta para que los datos se actualicen automáticamente.

### Misión 6

> ¿Qué dejaba pasar el formulario? Escribe el registro que creaste.

El formulario permitía enviar campos vacíos, así que se agregó la validación con Zod. Para comprobarlo creé el dólar canadiense con código CAD, precio de 3000 y tendencia estable.

### Misión 7

> ¿Por qué se perdían los favoritos al recargar?

Los favoritos se perdían al recargar la página porque no se estaban guardando los ids de las divisas. Se corrigió el almacenamiento y comprobé que al presionar F5 seguían guardados.

### Misión 8

> Describe el flujo 401 → refresh → reintento tal como lo viste en tu API.

Al vencer el token, la API devolvía un error 401 al consultar las divisas. Se corrigió guardando los nuevos tokens después del refresh para poder seguir consultando las divisas sin tener que iniciar sesión nuevamente.

### Misión 9

> Jefe final: ¿qué hiciste para que tu app resistiera la API hostil?

Cambié el retry de false a 3 para que cuando la API falle al consultar las divisas, la aplicación vuelva a intentar obtener los datos automáticamente sin necesidad de recargar la página.

### Misión 9

Sello: 955176b6ac24fed0e7f89c48dea1ee47
