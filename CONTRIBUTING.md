# Contribuir a Radio Taskbar

Gracias por pasarte. Esto es corto y va al grano.

## Antes de abrir una issue

- Mira si ya está contada en
  https://github.com/instak1ll/radio-taskbar/issues
- Si es una emisora que no suena, di **cuál** y **en qué género**, y pega la URL
  del stream si la tienes. Las emisoras se caen solas cada pocos meses y eso se
  arregla regenerando el catálogo.

## Antes de abrir una pull request

1. Pasa las pruebas:

   ```bash
   node tools/verificar.mjs
   ```

   Tienen que salir todos los checks en verde y el `RESULTADO: OK` al final.

2. Si has tocado la app y no solo la lógica, arranca y mírala:

   ```bash
   pnpm start
   node tools/vivo.mjs
   ```

3. Cuenta en la PR **qué** has cambiado, **por qué** y **cómo lo has comprobado**.
   Una PR sin prueba se queda esperando.

## Reglas del proyecto

- **pnpm**, nunca npm ni npx.
- Sin frameworks: HTML, CSS y JavaScript a pelo. No se añaden dependencias de
  interfaz.
- Todo el texto de la interfaz va en los 12 idiomas de `src/idiomas.mjs`. Si
  añades una clave, va en los doce.
- El catálogo no se edita a mano: se regenera con `node tools/catalogo.mjs`. Si
  añades una emisora suelta, va en la lista `CURADO` del generador.
- Nada de anuncios, analítica ni telemetría. Es una promesa del README y de la
  política de privacidad, no una preferencia.

## Estilo

- Los comentarios explican **por qué**, no **qué**. Si el código ya dice qué hace,
  el comentario sobra.
- Las rutas y las cifras van con su fuente al lado.
- Sin punto y coma en la documentación. Frases cortas.

## Licencia

Al mandar una PR aceptas que tu aportación se publique con la licencia MIT del
proyecto. Ver [LICENSE](LICENSE).
