# Casa de Cambio — Semana 08 de autenticación

**Bootcamp:** bc-reactnative · **Dominio:** Casa de cambio
**Entidades del dominio:** currencies, transactions, rates, clients
**Estudiante:** Leyner Buitrago

## Descripción del dominio

Una casa de cambio compra y vende divisas. La app muestra sus precios en COP, permite buscar y marcar
divisas y conserva los formularios de creación y edición. La semana 08 agrega inicio de sesión y
Perfil. Las preferencias, la caché del listado y el PIN de demostración siguen disponibles en la app.

## Inicio de sesión y restauración

- Login valida usuario y contraseña con React Hook Form y Zod. DummyJSON verifica las credenciales
  en `POST /auth/login`. El cliente de autenticación consulta `GET /auth/me` con el access token y
  entrega a Perfil solamente el nombre y el correo. MockAPI sigue sirviendo las divisas con su propio
  cliente de Axios.
- SecureStore guarda el access token y el refresh token en dos claves de autenticación. Zustand
  mantiene en memoria el estado de la sesión y los datos de Perfil. El PIN de caja tiene su propia
  clave y las preferencias siguen en MMKV.
- Al abrir la app aparece **Restaurando sesión…** mientras se comprueba si hay una sesión. El
  navegador muestra Divisas, Guardadas, Ajustes y Perfil cuando el perfil se valida, o Login cuando
  falta una sesión. Al entrar a Perfil se vuelve a comprobar el acceso.
- Si DummyJSON rechaza un access token, la app intenta `POST /auth/refresh` una vez. Guarda el par
  renovado y vuelve a consultar el perfil. Un rechazo definitivo borra ambos tokens y vuelve a
  Login. Si falla la conexión, **Reintentar** permite recuperar la sesión guardada.
- **Cerrar sesión** borra las dos claves de autenticación. El PIN y las preferencias permanecen
  disponibles para la próxima sesión.

[Proyecto de Semana 08](https://github.com/ergrato-dev/bc-reactnative/blob/main/bootcamp/week-08-autenticacion/3-proyecto/README.md) · [Rúbrica de Semana 08](https://github.com/ergrato-dev/bc-reactnative/blob/main/bootcamp/week-08-autenticacion/rubrica-evaluacion.md)

## Demo de Semana 08

1. Abre la app con el [cliente Android de desarrollo](#ejecutar-en-android). Pulsa **Iniciar sesión**
   con los campos vacíos para ver la validación. Usa el usuario de prueba con una contraseña
   incorrecta para comprobar el mensaje de DummyJSON.
2. Entra con la cuenta pública de demostración `emilys` / `emilyspass`. Abre **Perfil** para ver
   el nombre y el correo y recorre **Divisas**, **Guardadas** y **Ajustes**.
3. Cierra el proceso de la app y vuelve a abrirla. Comprueba que vuelve a Divisas sin pedir las
   credenciales. En una sesión guardada, si cortas Wi-Fi y datos antes de abrir, conserva la conexión
   a Metro por ADB. Restaura la red y pulsa **Reintentar**.
4. Pulsa **Cerrar sesión** en Perfil y vuelve a abrir la app. Debe mostrar Login. Después de entrar
   de nuevo puedes comprobar que el PIN y las preferencias de Ajustes siguen guardados.

| Login | Perfil | Divisas |
|---|---|---|
| ![Inicio de sesión de Casa de Cambio](screenshots/semana-08-login.png) | ![Perfil con nombre y correo de la cuenta de demostración](screenshots/semana-08-perfil.png) | ![Divisas y pestañas de la app con sesión](screenshots/semana-08-divisas.png) |

## Persistencia de la Semana 07

### Qué guarda la app

| Almacenamiento | Dato | Flujo |
|---|---|---|
| MMKV | Criterio de orden, dirección y modo compacto | `usePreferences` escribe al cambiar cada control. Divisas aplica el orden a los resultados de búsqueda y pasa el modo a `ItemCard`. |
| AsyncStorage | Último listado de divisas recibido de MockAPI | `useCurrencies` consulta con TanStack Query y guarda el listado normalizado. Si falla la consulta, usa la copia local disponible y Divisas muestra un aviso. |
| Expo SecureStore | PIN de caja de demostración | `useLocalPin` guarda, comprueba la existencia y borra el PIN. Ajustes usa un campo oculto al escribir y muestra solo el estado del PIN almacenado. |

## Ejecutar en Android

Abre el emulador y ejecuta desde `starter`. MMKV necesita un cliente de desarrollo con sus módulos
nativos compilados.

```powershell
Set-Location C:\w7\starter
pnpm install --frozen-lockfile
$adb = Join-Path $env:ANDROID_HOME 'platform-tools\adb.exe'
& $adb devices -l
pnpm run android
```

Con el cliente de desarrollo ya instalado, inicia Metro para probar cambios de TypeScript. Abre Casa
de Cambio desde el cliente y, para la prueba offline, usa la conexión local de ADB a Metro.

```powershell
& $adb reverse tcp:8081 tcp:8081
pnpm start --dev-client --localhost
```

Si eliges otro puerto para Metro, usa el mismo puerto en ambos extremos de `adb reverse`. La
verificación estática se ejecuta con `pnpm exec tsc --noEmit` desde `starter`. Para comprobar el
empaquetado JavaScript de Android, ejecuta
`pnpm exec expo export --platform android --output-dir .expo/week-08-export`.

### Compilación en este Windows

CMake 3.31.6, seleccionado con `android.cmakeVersion=3.31.6` en
`%USERPROFILE%\.gradle\gradle.properties`, permitió superar el bucle de regeneración de Ninja. El
último build nativo también necesitó dos ajustes temporales para acortar rutas. Se usó
`expo.android.cmakeObjectPathMax=240` para los archivos objeto y `android/build/cxx-mmkv` como carpeta
de compilación de MMKV. El detalle está en el registro local `build-android-cmake-3316.log`.

En la máquina de prueba, `LongPathsEnabled` estaba en `0`. Para habilitar las rutas largas en las
herramientas compatibles, ejecuta lo siguiente en **PowerShell como administrador** y reinicia Windows.
[Documentación de Microsoft](https://learn.microsoft.com/en-us/windows/win32/fileio/maximum-file-path-limitation)

```powershell
New-ItemProperty -Path 'HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem' -Name LongPathsEnabled -Value 1 -PropertyType DWORD -Force
```

## Guion de demostración de Semana 07

1. **MMKV.** En Ajustes elige **Precio de venta**, **Descendente** y activa **Modo compacto**. En
   Divisas observa el orden y las tarjetas resumidas. Cierra la app, vuelve a abrirla y comprueba que
   siguen aplicadas las tres preferencias.
2. **AsyncStorage.** Abre Divisas con conexión y espera el listado. Desactiva Wi-Fi y datos móviles
   del emulador, conserva la conexión local a Metro y vuelve a abrir la app. Comprueba el aviso y el
   listado guardado. Para probar el otro caso, usa una instalación sin descarga previa y abre Divisas
   sin red para ver el error y el botón **Reintentar**.
3. **SecureStore.** En Ajustes escribe un PIN de demostración de cuatro dígitos y guárdalo. Vuelve a
   abrir la app y comprueba **PIN guardado**. Pulsa **Borrar PIN**, reinicia otra vez y comprueba
   **Sin PIN guardado**.

| Ajustes y estado del PIN | Lista compacta | Caché sin conexión |
|---|---|---|
| ![Preferencias y PIN guardado](screenshots/semana-07-ajustes-pin.png) | ![Tarjetas compactas ordenadas por precio](screenshots/semana-07-lista-compacta.png) | ![Listado de caché con aviso offline](screenshots/semana-07-cache-offline.png) |

[Proyecto de referencia](https://github.com/ergrato-dev/bc-reactnative/blob/main/bootcamp/week-07-persistencia_local/3-proyecto/README.md) · [Rúbrica de Semana 07](https://github.com/ergrato-dev/bc-reactnative/blob/main/bootcamp/week-07-persistencia_local/rubrica-evaluacion.md)

## Implementación de la semana 6

- **Schema Zod** (`src/schemas/currencySchema.ts`) adaptado al dominio y con mensajes de error en español.
- **Tipos inferidos del schema:** `z.input` (lo que escribe el usuario) y `z.infer` (lo ya validado). No
  hay una interfaz manual duplicada.
- **`FormField` genérico y reutilizable** (`src/components/FormField.tsx`): encapsula `Controller` +
  `TextInput` + mensaje de error, tipado con genéricos de React Hook Form, sin `any`.
- **`CreateScreen`:** `useForm` + `zodResolver`; al enviar, el POST se hace con `useCreateCurrency` y la
  pantalla vuelve atrás en `onSuccess`. El botón se deshabilita con spinner mientras se envía.
- **`EditScreen`:** carga la divisa del servidor con `useCurrencyById` y rellena el formulario con
  `reset()` dentro de un `useEffect`; guarda con `useUpdateCurrency` (PUT). El botón solo se habilita si
  hubo cambios (`isDirty`).
- La invalidación de `['currencies']` actualiza la lista y también cada divisa individual.

## Reglas de validación

| Campo | Regla |
|---|---|
| Nombre | 2 a 40 caracteres |
| Código | exactamente 3 letras (formato ISO 4217: USD, EUR…) |
| País o región | 2 a 40 caracteres |
| Bandera | 2 letras, o vacío para usar la bandera por defecto |
| Precio de compra | número mayor que 0 (`z.coerce.number()`) |
| Precio de venta | número mayor que 0 y no menor al precio de compra |

### Capturas de la semana 6

| Errores de validación | Editar divisa | Lista actualizada |
|---|---|---|
| ![Errores](screenshots/semana-06-errores.png) | ![Editar](screenshots/semana-06-editar.png) | ![Lista](screenshots/semana-06-lista.png) |
