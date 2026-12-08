# Publicar Radio Taskbar en la Microsoft Store

Guía completa. Todo lo que se puede preparar en este equipo está preparado. Lo
que falta se hace dentro de tu cuenta de Partner Center, porque la Store necesita
tu identidad y tu firma de términos.

**Lo que ya está hecho:**

- El paquete de la Store se genera con `electron-builder.yml`, sección `appx`.
- La ficha en español y en inglés está en `store/listing.md`.
- Los logos, iconos y mosaicos están en `store/assets`.
- Las seis capturas de 1366x768 están en `store/assets/screenshots`.
- La política de privacidad está en `PRIVACY.md` y en la web del proyecto.
- El instalador clásico de Windows también está configurado, por si la Store
  tarda o no interesa.

Fuentes oficiales de esta guía:

- Cuenta de desarrollador y tarifa actual:
  https://learn.microsoft.com/windows/apps/publish/partner-center/open-a-developer-account
- Capturas e imágenes que pide la Store:
  https://learn.microsoft.com/windows/apps/publish/publish-your-app/msix/screenshots-and-images
- Empaquetado con electron-builder para la Store:
  https://www.electron.build/docs/appx/

---

## Paso 0. Lo que hace falta

En los comandos de esta guia, C:\radio-taskbar es la carpeta donde tengas el
proyecto. Sustituyela por la tuya si es otra.

| Cosa | Valor |
|---|---|
| Cuenta de Microsoft | Una normal, la que uses para Windows |
| Cuenta de Partner Center | Se crea con la misma cuenta. Individual o empresa |
| Coste | **0 €** con el flujo nuevo de registro por la web de la Store. Antes se cobraba una cuota única. Si el flujo clásico te pide pago, no lo pagues sin comprobarlo |
| Identidad | Documento para verificar que eres tú. En cuentas de empresa, además, datos fiscales |
| Windows | Windows 10 u 11 x64 para compilar el paquete |
| Node y pnpm | Node 24 y pnpm. **Nunca npm ni npx** |
| Tiempo | La certificación tarda **1 a 3 días hábiles** según Microsoft |

Aviso honesto: el coste de 0 € es lo que dice la documentación oficial para el
registro nuevo. Microsoft ha cambiado la tarifa varias veces, así que la pantalla
final de registro manda. Está verificado en la documentación a fecha de
2026-12-08. Si en la pantalla de pago aparece una cuota, es una decisión suya
pagarla o parar.

---

## Paso 1. Crear la cuenta de desarrollador

1. Entra en https://partner.microsoft.com/dashboard con tu cuenta de Microsoft.
2. Elige **Registrarse** y después el tipo de cuenta: **individual** si publicas
   como Artem, **empresa** si quieres publicar como una sociedad.
3. Rellena el perfil de desarrollador. El **Publisher Display Name** es el nombre
   que verá el público en la Store. Ahí se decide si pone `Artem` o un nombre de
   marca. No se puede cambiar fácilmente después, así que se piensa antes.
4. Verifica la identidad con el documento que pida. En cuentas de empresa, además
   los datos fiscales.
5. Confirma el correo y espera la validación. Lo normal es menos de 48 h.

No hay que instalar nada para este paso.

---

## Paso 2. Reservar el nombre

1. En Partner Center abre **Aplicaciones > Nueva aplicación** (Apps > New
   product).
2. Reserva el nombre. Los nombres disponibles, en orden:
   `Radio Taskbar` · `Radio Taskbar — Radio gratis` · `Radio Chill Taskbar`
3. La Store asigna **en ese momento** la identidad del paquete. Apúntala.

---

## Paso 3. Copiar la identidad del paquete

En **Administración de la aplicación > Identidad de la aplicación**
(App management > App identity) están los cuatro valores que hacen falta:

| Campo de Partner Center | Campo en `electron-builder.yml` |
|---|---|
| `Package/Identity/Name` | `appx.identityName` |
| `Package/Identity/Publisher` | `appx.publisher` |
| `Package/Properties/PublisherDisplayName` | `appx.publisherDisplayName` |
| `Application ID` | `appx.applicationId` |

Ahora mismo `electron-builder.yml` tiene valores de prueba:

```yaml
appx:
  applicationId: RadioTaskbar
  identityName: RadioTaskbar
  publisher: 'CN=Radio Taskbar, O=Artem, C=ES'
  publisherDisplayName: Artem
```

Se sustituyen por los de Partner Center, **tal cual**, sin inventar. Un solo
carácter distinto y la Store rechaza el paquete o la actualización con
`Invalid Identity` o `package publisher must match the developer account's
publisher identity`.

Ejemplo de cómo queda:

```yaml
appx:
  applicationId: RadioTaskbar
  identityName: 12345Artem.RadioTaskbar
  publisher: 'CN=8A1B2C3D-1234-5678-9ABC-DEF012345678'
  publisherDisplayName: Artem
```

El `publisher` de la Store **no** es el nombre bonito: es un `CN=` con un GUID.
Se copia, no se escribe a mano.

---

## Paso 4. Compilar el paquete

En la carpeta del proyecto:

```bat
cd /d "C:\radio-taskbar"
pnpm install
pnpm run paquete-tienda
```

Eso ejecuta `electron-builder --win appx --x64` y deja el paquete en
`release\`. El nombre del archivo lleva la versión de `package.json`
(`2.0.0`), así que al subir una actualización se sube antes ese número.

Si el paquete no se genera, el orden de comprobación es este:

1. `pnpm install` sin errores. Si pide purgar `node_modules`, se lanza con
   `$env:CI='true'` delante.
2. `electron-builder.yml` sin tabulaciones y con los cuatro valores puestos.
3. El proceso `Radio Taskbar` cerrado. Si está abierto, Windows bloquea archivos
   dentro de `release\`.

---

## Paso 5. Probarlo en tu PC antes de subirlo

El paquete de electron-builder sale **sin firmar**, porque la Store lo firma
después. Para instalarlo en local hay que activar el modo desarrollador y firmar
con un certificado de prueba.

1. **Configuración > Privacidad y seguridad > Para programadores** y activa
   **Modo desarrollador**.
2. Firma el paquete con un certificado de prueba. Si no tienes uno, se puede
   crear con PowerShell:

   ```powershell
   $cert = New-SelfSignedCertificate -Type Custom -Subject "CN=Radio Taskbar, O=Artem, C=ES" `
     -KeyUsage DigitalSignature -FriendlyName "Radio Taskbar prueba" `
     -CertStoreLocation "Cert:\CurrentUser\My" `
     -TextExtension @("2.5.29.37={text}1.3.6.1.5.5.7.3.3","2.5.29.19={text}")
   $clave = [System.Convert]::ToBase64String($cert.GetRawCertData())
   ```

   El `publisher` de `electron-builder.yml` tiene que ser **exactamente** el
   `Subject` de ese certificado, o la instalación local falla.

3. Firma:

   ```bat
   "C:\Program Files (x86)\Windows Kits\10\bin\10.0.26100.0\x64\signtool.exe" sign /fd SHA256 /a /f "C:\ruta\radio-taskbar.pfx" /p "LA_CONTRASENA" "C:\radio-taskbar\release\Radio-Taskbar-2.0.0.appx"
   ```

4. Instala y abre:

   ```powershell
   Add-AppxPackage -Path "C:\radio-taskbar\release\Radio-Taskbar-2.0.0.appx"
   ```

5. Comprueba lo de siempre: la píldora aparece, suena, el panel abre, cambia de
   emisora, el idioma cambia, y al cerrar y abrir sigue donde estaba.

Para desinstalar la prueba: `Get-AppxPackage *RadioTaskbar* | Remove-AppxPackage`.

Este paso es opcional. Si el paquete se ve bien en `pnpm start`, se puede subir
directamente y dejar que la certificación de Microsoft lo pruebe.

---

## Paso 6. Crear el envío en Partner Center

Dentro de la app reservada, en **Envíos** (Submissions), pulsa **Nuevo envío**.

### 6.1 Paquetes

Sube el `.appx` de `release\`. Comprueba que la Store lo marca como válido y que
la arquitectura es `x64`. Si da error de identidad, es el Paso 3.

### 6.2 Propiedades

| Campo | Valor |
|---|---|
| Categoría | **Música** |
| Subcategoría | Reproductores y grabación, si la ofrece |
| Precio | **Gratis** |
| Clasificación de edad | Todos los públicos |
| Requisitos del sistema | Windows 10 u 11, x64 |
| Idiomas de la ficha | Español e inglés como mínimo |

La clasificación de edad se hace con el cuestionario de la Store. Se responde a
las preguntas tal cual: la app no tiene compras, ni anuncios, ni recoge datos.
Las emisoras emiten lo que emiten y eso no lo controla la app, que es lo que ya
dice `PRIVACY.md`.

### 6.3 Ficha de la Store

Copia y pega desde `store/listing.md`. Hay dos bloques: el inglés, que es la
ficha base, y el español, que se añade como idioma adicional. Las palabras clave
del campo de la Store son siete y están puestas por orden de importancia: `radio`,
`música gratis`, `radio online`, `internet radio`, `reproductor de música`,
`emisoras`, `windows`.

### 6.4 Capturas

Sube las seis de `store/assets/screenshots` en este orden. Son PNG de 1366x768,
sin transparencia y por debajo de 50 MB, que es lo que pide Microsoft para
escritorio. La app se ve en inglés porque la ficha va en inglés.

1. `01-panel.png` — el panel con los géneros y la emisora sonando.
2. `02-emisoras.png` — las emisoras de un género, con la que suena marcada.
3. `03-ajustes.png` — ajustes: idioma, seguir a la emisora y reanudar.
4. `04-idiomas.png` — el panel en chino, con el selector de 12 idiomas.
5. `05-arabe.png` — el panel en árabe, de derecha a izquierda.
6. `06-barra.png` — la píldora sola, sobre una barra de tareas.

Si un día se rehacen, el mínimo es 1366x768 y el máximo recomendado 3840x2160.
El script `tools/imagenes-tienda.py` las vuelve a generar desde capturas reales
de la app, así que no hay que montar nada a mano.

### 6.5 Logos e imágenes

`store/assets` tiene lo que pide la Store:

- `logo-300.png` para la ficha.
- `logo-150.png`, `logo-50.png`, `logo-44.png` para iconos.
- `tile-310x150.png` y `tile-620x300.png` para mosaicos anchos.
- `logo-620.png` y `logo-1080.png` de reserva.

### 6.6 Política de privacidad y soporte

| Campo | Valor |
|---|---|
| Privacidad | `https://instak1ll.github.io/radio-taskbar/privacy.html` |
| Soporte | `https://github.com/instak1ll/radio-taskbar/issues` |
| Web | `https://instak1ll.github.io/radio-taskbar/` |

La Store **exige** una URL de privacidad pública. La página `privacy.html` del
sitio publica el contenido de `PRIVACY.md`. Si el sitio no estuviera publicado,
la certificación se para en ese punto.

### 6.7 Notas para el certificador

En el campo de notas, escribe esto en inglés, que es lo que lee el revisor:

> Radio Taskbar is a free internet radio player. It has no account, no ads, no
> analytics and no telemetry. The app anchors a small pill to the Windows taskbar
> and plays public radio streams selected by the user. The privacy policy is at
> https://instak1ll.github.io/radio-taskbar/privacy.html. No special hardware is
> required.

### 6.8 Enviar

Pulsa **Enviar para revisión**. Desde ahí no hay nada más que hacer: el estado
cambia a **Certificación** y después a **Publicado**.

---

## Paso 7. Qué revisa la certificación y qué la tumba

Causas reales de rechazo, por orden de frecuencia:

| Motivo | Cómo se evita aquí |
|---|---|
| Identidad del paquete que no coincide | Los cuatro valores del Paso 3 copiados sin tocar |
| Falta la política de privacidad o no abre | `privacy.html` publicado y enlazado |
| Capturas por debajo de 1366x768 o con transparencia | Las seis son 1366x768 sin alfa |
| La app no arranca en un PC limpio | Se prueba el `.appx` con `Add-AppxPackage` antes |
| La app pide permisos que no usa | No declara ninguna capacidad especial |
| Nombre o icono que confunde con otra app | Nombre propio y logo propio, dibujado en el repo |
| La app no hace nada sin conexión y no lo dice | La ficha dice que reproduce emisoras de internet |

Si llega un rechazo, el correo trae el motivo y el paquete se corrige sin volver
a empezar: se crea un **envío nuevo** con el número de versión subido.

---

## Paso 8. Actualizar la app después

1. Sube la versión en `package.json` (`2.0.1`, `2.1.0`…).
2. Añade la entrada en `store/listing.md`, sección de novedades.
3. `pnpm run paquete-tienda`.
4. Partner Center > **Actualizar** > nuevo envío > subir el `.appx` nuevo.
5. La Store actualiza sola a los usuarios. No hay que tocar el instalador de
   GitHub.

---

## Paso 9. Si la Store no sale adelante

El instalador clásico sigue disponible y no depende de nadie:

```bat
cd /d "C:\radio-taskbar"
pnpm run empaquetar
```

Deja `release\Radio-Taskbar-2.0.0-setup.exe`. Ese instalador funciona hoy, pero
Windows SmartScreen avisa porque va firmado con un certificado de desarrollo. Un
certificado de firma de código de confianza (de 100 a 400 € al año, variable)
quita el aviso. La Store también, y sin pagar el certificado.

---

## Lista de comprobación antes de enviar

- [ ] Cuenta de Partner Center creada y verificada.
- [ ] Nombre reservado y apuntado.
- [ ] Los cuatro valores de identidad pegados en `electron-builder.yml`.
- [ ] `pnpm run paquete-tienda` termina sin errores.
- [ ] El `.appx` se instala en local con `Add-AppxPackage` y arranca.
- [ ] Ficha copiada de `store/listing.md` en inglés y en español.
- [ ] Seis capturas subidas, en orden.
- [ ] Logos y mosaicos subidos.
- [ ] Política de privacidad pública y enlazada.
- [ ] URL de soporte enlazada.
- [ ] Clasificación de edad completada.
- [ ] Precio: gratis.
- [ ] Notas para el certificador escritas.
- [ ] Envío pulsado y correo de confirmación recibido.

*Sunset: 2027-06-01. Si para entonces la Store ha cambiado el flujo de registro o
los requisitos de capturas, se revisa esta guía contra la documentación oficial.*
