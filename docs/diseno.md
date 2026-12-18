# Formato del diseño (data/juego.json, version 2)

Todo lo que el Estudio edita vive en un solo documento JSON. El juego lo lee al arrancar
(Supabase `juego_publicado`, o `data/juego.json` de respaldo). Campos nuevos son opcionales:
si faltan, el juego usa los valores de hoy.

```
{
  "version": 2,
  "idiomas": ["es", "es_rio", "en"],     // los que se ofrecen en Ajustes; "es" (neutro) es el predeterminado
  "facciones": { "<sigla>": {nombre, descripcion, color, bastion, img_bastion, img_portada,
                             i18n: { "<idioma>": {nombre, descripcion, bastion} } } },
  "cartas":    { "<id>": {n, f, t, c, a, h, op, arm, kw[], tx (o txt), fl, img, rar,
                          i18n: { "<idioma>": {n, fl, tx} },
                          on, die, turn, e, tg,          // códigos viejos, se siguen aceptando
                          fx: [Pieza] } },               // efectos por piezas (nuevo)
  "mazos":     { "<sigla>": { "<id>": copias } },
  "reglas": {
    "vida_bastion": 20, "vida_bastion_dificil": 25, "vida_bastion_max": 99,
    "suministro_max": 10, "suministro_tope": 12, "suministro_techo": 15,
    "mano_inicial": 4, "mano_inicial_ia": 5, "mano_inicial_ia_dificil": 6, "mano_max": 9,
    "retaguardia_max": 4, "primera_linea_max": 5, "fatiga": true,
    "mazo_min": 30, "mazo_max": 40, "copias_max": 3
  },
  "textos": { "<idioma>": { "<clave>": "texto con {variables}" } },  // pisa los textos de fábrica
  "tema": { "oro": "#c9a227", "sangre": "#8b1a1a", "fondo": "#0d0b09", "texto": "#e8dcc0",
            "fuente_titulo": "Cinzel", "fuente_texto": "EB Garamond",
            "fondo_tablero": "art/…", "fondo_menu": "art/…" },
  "imagenes": { "<clave>": "url" },    // UI_*, fondos, sellos
  "layout": {
    "inicio": { "izquierda": ["titulo","menu"], "derecha": ["perfil","campana","novedades"], "ocultos": [] },
    "juego":  { "izquierda": ["turno","frente","fuerza"], "derecha": ["vista","consejo","parte"], "ocultos": [] }
  }
}
```

## Pieza de efecto

```
{ "cuando": "llegar" | "morir" | "turno" | "orden",
  "accion": "daño" | "curar" | "buff" | "robar" | "infectar" | "suministro" | "suministro_max"
          | "blindaje" | "clave" | "invocar" | "sacrificar",
  "cantidad": 1, "ataque": 0, "vida": 0, "clave": "guardia", "carta": "pe1",
  "objetivo": "enemigo_azar" | "enemigos_todos" | "enemigos_frente" | "aliado_azar"
            | "aliados_todos" | "adyacentes" | "bastion_enemigo" | "bastion_propio"
            | "elegido_enemigo" | "elegido_aliado" | "si_mismo" }
```

Reglas: `daño` respeta blindaje salvo en bastión; `curar` a bastión tope `vida_bastion_max`,
a unidades tope su vida máxima; `suministro` suma este turno (tope `suministro_techo`),
`suministro_max` sube el máximo (tope `suministro_tope`). `elegido_*` solo vale en órdenes
(se convierte en el `tg` de la carta). El texto de la carta se genera de las piezas si `tx` está vacío.

## Idiomas

- Idiomas: `es` (español neutro, predeterminado), `es_rio` (rioplatense, el texto original), `en` (inglés).
  El jugador elige en Ajustes → Idioma (se guarda en el navegador).
- Todos los textos visibles pasan por `TX(clave, {variables})`. Los textos de fábrica están en `js/idiomas.js`
  (`I18N`); `textos[idioma][clave]` del diseño los pisa. Si falta una clave: idioma elegido → `es` → `es_rio`.
  (Con `es_rio` elegido se usa solo `es_rio`.)
- Cartas y facciones: `i18n[idioma]` en el diseño → traducción de fábrica (`CARTAS_I18N`, `FACC_I18N`) → `es` → el texto base
  de la carta (`n`, `fl`, `tx`/`txt`), que está en rioplatense.
- Claves útiles: `titulo`, `lema`, `novedades_t`, `novedades` (HTML con `<li>`), `jugar`, `turno_propio`, `turno_enemigo`,
  `victoria`, `derrota`, `victoria_d`, `derrota_d`, `kw_<clave>_n` / `kw_<clave>_d` (nombre y descripción de palabras clave),
  `ef_<código>` (efectos viejos), `ty_<tipo>`, `dif<0-2>_n` / `dif<0-2>_d`, `how_1`…`how_8`. Lista completa: `js/idiomas.js`.

## Layout por zonas

`layout.inicio` y `layout.juego` tienen `izquierda`, `derecha` (orden de los bloques) y `ocultos`.
Bloques de inicio: `titulo`, `menu`, `perfil`, `campana`, `novedades`.
Bloques del juego: `turno`, `frente`, `fuerza`, `resumenes`, `consejo`, `vista`, `parte`.
Un bloque que no figura en ninguna zona vuelve a su zona por defecto. Cada bloque lleva la clase `blq b-<id>`.

## Tema

`tema` se aplica como variables CSS en `:root`: `--t-oro`, `--t-sangre`, `--t-fondo`, `--t-texto`,
`--t-fuente-titulo`, `--t-fuente-texto`, `--t-fondo-tablero`, `--t-fondo-menu`.
