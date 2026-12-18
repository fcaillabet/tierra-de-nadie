-- Wiki de Tierra de Nadie: páginas, historial y permisos.
-- Lectura: todos (las ocultas solo editores). Escritura: solo editores (soy_editor()).

create table if not exists public.wiki_paginas (
  slug text primary key check (slug ~ '^[a-z0-9-]{1,60}$'),
  titulo text not null check (char_length(titulo) between 1 and 120),
  categoria text not null default 'Lore' check (char_length(categoria) between 1 and 60),
  resumen text not null default '' check (char_length(resumen) <= 400),
  contenido text not null default '' check (char_length(contenido) <= 60000),
  imagen text not null default '' check (char_length(imagen) <= 400),
  orden int not null default 0,
  oculta boolean not null default false,
  actualizado timestamptz not null default now(),
  autor uuid references auth.users(id) on delete set null
);

create table if not exists public.wiki_historial (
  id bigserial primary key,
  slug text not null,
  titulo text,
  categoria text,
  resumen text,
  contenido text,
  imagen text,
  oculta boolean,
  operacion text not null,
  autor uuid,
  creado timestamptz not null default now()
);
create index if not exists wiki_historial_slug on public.wiki_historial (slug, id desc);

-- Marca de autor y fecha en cada cambio
create or replace function public.wiki_marcar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.actualizado := now();
  new.autor := coalesce(auth.uid(), new.autor);
  return new;
end $$;

-- Guarda cada versión en el historial (también los borrados)
create or replace function public.wiki_registrar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    insert into public.wiki_historial (slug, titulo, categoria, resumen, contenido, imagen, oculta, operacion, autor)
    values (old.slug, old.titulo, old.categoria, old.resumen, old.contenido, old.imagen, old.oculta, 'borrar', auth.uid());
    return old;
  end if;
  insert into public.wiki_historial (slug, titulo, categoria, resumen, contenido, imagen, oculta, operacion, autor)
  values (new.slug, new.titulo, new.categoria, new.resumen, new.contenido, new.imagen, new.oculta, lower(tg_op), coalesce(auth.uid(), new.autor));
  return new;
end $$;

drop trigger if exists wiki_marcar on public.wiki_paginas;
create trigger wiki_marcar before insert or update on public.wiki_paginas for each row execute function public.wiki_marcar();
drop trigger if exists wiki_registrar on public.wiki_paginas;
create trigger wiki_registrar after insert or update or delete on public.wiki_paginas for each row execute function public.wiki_registrar();

alter table public.wiki_paginas enable row level security;
alter table public.wiki_historial enable row level security;

drop policy if exists "wiki leer publico" on public.wiki_paginas;
create policy "wiki leer publico" on public.wiki_paginas for select to anon using (not oculta);
drop policy if exists "wiki leer" on public.wiki_paginas;
create policy "wiki leer" on public.wiki_paginas for select to authenticated using (not oculta or public.soy_editor());
drop policy if exists "wiki crear" on public.wiki_paginas;
create policy "wiki crear" on public.wiki_paginas for insert to authenticated with check (public.soy_editor());
drop policy if exists "wiki editar" on public.wiki_paginas;
create policy "wiki editar" on public.wiki_paginas for update to authenticated using (public.soy_editor()) with check (public.soy_editor());
drop policy if exists "wiki borrar" on public.wiki_paginas;
create policy "wiki borrar" on public.wiki_paginas for delete to authenticated using (public.soy_editor());
drop policy if exists "wiki historial" on public.wiki_historial;
create policy "wiki historial" on public.wiki_historial for select to authenticated using (public.soy_editor());

-- Permisos explícitos (este proyecto no los da automáticamente)
grant select on public.wiki_paginas to anon;
grant select, insert, update, delete on public.wiki_paginas to authenticated;
grant select on public.wiki_historial to authenticated;
grant select, insert, update, delete on public.wiki_paginas, public.wiki_historial to service_role;
grant usage, select on sequence public.wiki_historial_id_seq to service_role;
revoke all on function public.wiki_marcar() from public;
revoke all on function public.wiki_registrar() from public;


-- Apariencia de la wiki: una sola fila editable por los editores, con historial
create table if not exists public.wiki_config (
  id int primary key default 1 check (id = 1),
  datos jsonb not null default '{}'::jsonb check (pg_column_size(datos) < 200000),
  actualizado timestamptz not null default now(),
  autor uuid references auth.users(id) on delete set null
);
create table if not exists public.wiki_config_historial (
  id bigserial primary key,
  datos jsonb not null,
  autor uuid,
  creado timestamptz not null default now()
);
create or replace function public.wiki_config_marcar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.actualizado := now();
  new.autor := coalesce(auth.uid(), new.autor);
  return new;
end $$;
create or replace function public.wiki_config_registrar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.wiki_config_historial (datos, autor) values (new.datos, coalesce(auth.uid(), new.autor));
  return new;
end $$;
drop trigger if exists wiki_config_marcar on public.wiki_config;
create trigger wiki_config_marcar before insert or update on public.wiki_config for each row execute function public.wiki_config_marcar();
drop trigger if exists wiki_config_registrar on public.wiki_config;
create trigger wiki_config_registrar after insert or update on public.wiki_config for each row execute function public.wiki_config_registrar();

alter table public.wiki_config enable row level security;
alter table public.wiki_config_historial enable row level security;
drop policy if exists "wiki config leer" on public.wiki_config;
create policy "wiki config leer" on public.wiki_config for select to anon, authenticated using (true);
drop policy if exists "wiki config crear" on public.wiki_config;
create policy "wiki config crear" on public.wiki_config for insert to authenticated with check (public.soy_editor());
drop policy if exists "wiki config editar" on public.wiki_config;
create policy "wiki config editar" on public.wiki_config for update to authenticated using (public.soy_editor()) with check (public.soy_editor());
drop policy if exists "wiki config historial" on public.wiki_config_historial;
create policy "wiki config historial" on public.wiki_config_historial for select to authenticated using (public.soy_editor());

grant select on public.wiki_config to anon;
grant select, insert, update on public.wiki_config to authenticated;
grant select on public.wiki_config_historial to authenticated;
grant select, insert, update, delete on public.wiki_config, public.wiki_config_historial to service_role;
grant usage, select on sequence public.wiki_config_historial_id_seq to service_role;
revoke all on function public.wiki_config_marcar() from public;
revoke all on function public.wiki_config_registrar() from public;

-- Contenido inicial (no pisa páginas existentes)
insert into public.wiki_paginas (slug, titulo, categoria, resumen, contenido, imagen, orden) values
('portada','Portada','Guías','La enciclopedia de Tierra de Nadie: mundo, facciones, cartas y reglas.','# Bienvenido a la Wiki de Tierra de Nadie

Esta wiki reúne todo lo que hay que saber del juego: el mundo y sus bandos, cómo se juega, qué hace cada carta y cómo armar una buena estrategia.

## Por dónde empezar
- ¿Nunca jugaste? Lee [[como-jugar|Cómo jugar]] y después [[el-tablero|El tablero]].
- ¿Quieres entender el mundo? Empieza por [[el-mundo|El mundo de Tierra de Nadie]].
- ¿Buscas una carta? Usa el buscador de la izquierda o abre la página de su facción.

## Las cinco facciones
{{faccion:A}}
{{faccion:H}}
{{faccion:S}}
{{faccion:G}}
{{faccion:P}}

## Cómo usar la wiki
- El buscador revisa títulos y contenido.
- Las categorías agrupan las páginas por tema.
- Los enlaces en **rojo** apuntan a páginas que todavía no existen.
- Las páginas de cartas y facciones se generan solas a partir del diseño actual del juego, así que siempre están al día.

> ¿Algo está mal o falta? Los editores pueden corregirlo con el **Modo estudio**.
','',0),
('el-mundo','El mundo de Tierra de Nadie','Lore','Una guerra santa que nunca terminó, peleada en trincheras entre la fe y el abismo.','# El mundo de Tierra de Nadie

Imagina una gran guerra que empezó hace siglos y nunca se detuvo. Las cruzadas no terminaron: se hundieron en el barro. Con el tiempo, las espadas dieron paso a los fusiles, los castillos a las trincheras y los estandartes a los alambres de púas. Lo único que no cambió fue el odio.

Entre las líneas enemigas se extiende la **Tierra de Nadie**: un páramo de cráteres, cruces quebradas y humo, donde cada metro se paga con sangre. Ahí se juega todo.

## Los bandos
- **[[faccion-a|Nueva Antioquía]]**: el último gran reino de la fe, disciplinado y blindado.
- **[[faccion-h|Legión Herética]]**: los que pactaron con el infierno y lo traen consigo.
- **[[faccion-s|Sultanato de Hierro]]**: alquimistas y asesinos que pelean por su propio imperio.
- **[[faccion-g|Culto del Grial Negro]]**: devotos de la podredumbre, que convierten la peste en arma.
- **[[faccion-p|Peregrinos de la Trinchera]]**: fanáticos descalzos que marchan hacia la muerte cantando.

## El bastión
Cada ejército defiende un **bastión**: una catedral, una ciudadela o un santuario que sostiene su frente. Si el bastión cae, cae el ejército. En el juego, el bastión es una carta más de tu retaguardia (ver [[el-tablero|El tablero]]).

## Sobre esta ambientación
Tierra de Nadie es un fan game inspirado en un universo creado por otros autores. Los textos de esta wiki son propios y describen la versión del mundo que vive dentro del juego. Ver [[acerca|Acerca del fan game]].
','',1),
('lore-a','Nueva Antioquía: historia','Lore','El último gran reino de la fe: disciplina, blindaje y artillería bendita.','# Nueva Antioquía

Nueva Antioquía es lo que queda del viejo mundo cristiano: un reino amurallado que se niega a caer. Sus soldados no son héroes, son reclutas cansados, pero tienen algo que los demás no: **orden**. Cada línea sabe qué hacer, cada cañón está bendecido y cada herida tiene una hermana que la cura.

## Cómo pelea
- Una primera línea sólida, con unidades como el [[carta-a4|Portaestandarte]] que protegen a sus vecinos con **Guardia**.
- Artillería que golpea desde atrás sin recibir respuesta: el [[carta-a7|Sacerdote francotirador]], el [[carta-a12|Cañón bendito]] y el [[carta-a8|Mortero de campaña]].
- Curas para el bastión, como la [[carta-a10|Hermana de misericordia]] y la orden [[carta-o2|Oración de campo]].

## El bastión
Su bastión es la **Catedral-bastión**, una iglesia convertida en fortaleza, con campanarios usados como torres de observación.

## Cartas destacadas
{{carta:a9}}
{{carta:a11}}

## Todas sus cartas
{{cartas:faccion=A}}

Ver también: [[faccion-a|ficha de la facción]] y [[estrategia-a|estrategia]].
','art/A2_9.webp',10),
('lore-h','Legión Herética: historia','Lore','Los que pactaron con el infierno: asaltos brutales y daño directo al bastión.','# Legión Herética

La Legión Herética nació de soldados que, rodeados y sin esperanza, aceptaron una oferta que no debían aceptar. Ahora pelean con fuerzas que no son de este mundo. No buscan conquistar: buscan **romper**. Su meta es llegar al bastión enemigo y derribarlo, cueste lo que cueste.

## Cómo pelea
- Unidades con **Asalto** que golpean el mismo turno en que llegan, como el [[carta-h6|Lobo de guerra]].
- Daño directo al bastión: el [[carta-h4|Sacerdote hereje]] y el [[carta-h10|Condenado]] lo dañan al llegar o al morir.
- Pactos que se pagan con la propia sangre: [[carta-p1|Pacto de sangre]] y [[carta-e4|Sacrificio de sangre]] cambian vida del bastión por cartas o suministro.

## El bastión
La **Ciudadela de hueso**, levantada con lo que dejaron las batallas anteriores.

## Cartas destacadas
{{carta:h9}}
{{carta:h7}}

## Todas sus cartas
{{cartas:faccion=H}}

Ver también: [[faccion-h|ficha de la facción]] y [[estrategia-h|estrategia]].
','art/H2_9.webp',11),
('lore-s','Sultanato de Hierro: historia','Lore','Alquimia, bronce y asesinos que ignoran la Guardia.','# Sultanato de Hierro

El Sultanato de Hierro no pelea por la cruz ni por el abismo: pelea por sí mismo. Sus talleres alquímicos fabrican autómatas de latón y elixires que endurecen la carne como bronce. Sus asesinos se mueven entre las trincheras sin ser vistos.

## Cómo pelea
- Asesinos con **Sigilo** que ignoran la Guardia, como el [[carta-s3|Asesino del Sultán]].
- **Blindaje**: el [[carta-s4|Alquimista jabireano]] y el [[carta-q1|Elixir de bronce]] vuelven a sus unidades difíciles de dañar.
- Robo de cartas para tener siempre una respuesta: [[carta-q3|Juramento del Sultán]] y el [[carta-s9|Homúnculo de latón]].

## El bastión
La **Fortaleza de bronce**, con cúpulas forradas de metal que resisten la artillería.

## Cartas destacadas
{{carta:s6}}
{{carta:s7}}

## Todas sus cartas
{{cartas:faccion=S}}

Ver también: [[faccion-s|ficha de la facción]] y [[estrategia-s|estrategia]].
','art/S2_9.webp',12),
('lore-g','Culto del Grial Negro: historia','Lore','Plaga y moscas: el enemigo se pudre solo.','# Culto del Grial Negro

El Culto del Grial Negro adora la corrupción. Para ellos, la peste no es una desgracia: es una bendición que hay que repartir. Sus filas avanzan entre nubes de moscas, y lo que tocan empieza a pudrirse.

## Cómo pelea
- **Plaga**: lo que dañan sus unidades queda infectado y pierde vida turno tras turno. Ver [[palabras-clave|Palabras clave]].
- Infección masiva: la [[carta-r1|Miasma]] infecta a todo el ejército enemigo.
- Cuerpos resistentes como la [[carta-g5|Bestia hinchada]] que aguantan mientras la plaga hace el trabajo.

## El bastión
La **Catedral podrida**, un templo hundido en el barro donde nadie se atreve a respirar hondo.

## Cartas destacadas
{{carta:g7}}
{{carta:g4}}

## Todas sus cartas
{{cartas:faccion=G}}

Ver también: [[faccion-g|ficha de la facción]] y [[estrategia-g|estrategia]].
','art/G2_9.webp',13),
('lore-p','Peregrinos de la Trinchera: historia','Lore','Fanáticos descalzos: mueren fácil, pero cada mártir inspira a sus vecinos.','# Peregrinos de la Trinchera

Los Peregrinos no tienen reino ni uniforme. Son multitudes descalzas que caminan hacia el frente cantando, convencidas de que morir en la trinchera es la forma más alta de fe. Sus mandos no los cuidan: los **gastan**, porque cada caído vuelve más feroces a los que siguen.

## Cómo pelea
- **Mártir**: muchas de sus unidades tienen un efecto al morir que fortalece a las cartas que tenían al lado. Por eso **el orden en que las pones importa**.
- Unidades baratas y numerosas, como el [[carta-pe1|Peregrino descalzo]], y unidades que generan más fieles, como la [[carta-pe4|Turba de fanáticos]].
- Órdenes de sacrificio y fe: [[carta-f1|Martirio voluntario]], [[carta-f3|Procesión]] y [[carta-f2|Ayuno]].

## El bastión
El **Santuario errante**, un relicario que los peregrinos llevan con ellos de trinchera en trinchera.

## Cartas destacadas
{{carta:pe9}}
{{carta:pe10}}

## Todas sus cartas
{{cartas:faccion=P}}

Ver también: [[faccion-p|ficha de la facción]] y [[estrategia-p|estrategia]].
','art/P2_9.webp',14),
('como-jugar','Cómo jugar','Reglas y mecánicas','Lo básico para tu primera partida.','# Cómo jugar

Cada jugador tiene un mazo de su facción y un **bastión**. Gana quien deja el bastión enemigo en 0 de vida.

## Un turno
1. Recibes **suministro** (ver [[suministro|Suministro y economía]]) y robas una carta.
2. Juegas cartas de tu mano pagando su costo.
3. Mueves unidades a la [[el-tablero|primera línea]] o atacas, pagando su costo de operación.
4. Terminas el turno.

## Antes de empezar
Al principio puedes cambiar las cartas de tu mano inicial que no te sirvan (mulligan). Marca las que quieres devolver y confirma.

## Tipos de carta
| Tipo | Qué hace |
|---|---|
| Infantería | Unidad básica. Puede avanzar a primera línea. |
| Pesada | Unidad grande y cara. También avanza. |
| Artillería | Ataca desde la retaguardia a cualquier objetivo, no recibe daño de vuelta y no puede avanzar. |
| Orden | Efecto inmediato. Ver [[ordenes|Órdenes]]. |

## Atacar
- Desde la retaguardia solo puedes atacar unidades enemigas en primera línea.
- Desde la primera línea puedes atacar la retaguardia enemiga y su bastión.
- Cuando dos unidades pelean, las dos se hacen daño (salvo la artillería, que ataca de lejos).

## Fin del mazo
Si te quedas sin cartas, cada vez que tengas que robar tu bastión recibe daño, y ese daño crece cada vez (fatiga).

Siguiente paso: [[el-tablero|El tablero]].
','',20),
('el-tablero','El tablero','Reglas y mecánicas','Primera línea, retaguardia y bastión.','# El tablero

El campo tiene tres zonas.

## Retaguardia
Cada jugador tiene su propia retaguardia, con lugar para varias unidades y su **bastión**. El bastión es una carta más de la fila: puedes desplegar unidades a su izquierda o a su derecha, y eso importa por la [[palabras-clave|Guardia]], que protege solo a lo que tiene al lado.

## Primera línea
Es una sola franja en el medio, y la controla **un solo jugador a la vez**. Si tus unidades están ahí, el enemigo no puede avanzar hasta sacarlas. Controlar la primera línea te deja atacar la retaguardia y el bastión enemigos.

## Bastión
Empieza con 20 de vida (25 para la IA en dificultad alta). Las curas pueden subirlo por encima de 20, hasta 99. Si llega a 0, pierdes.

## Posición
Al arrastrar una carta verás una silueta que muestra exactamente dónde va a quedar. Pensar la posición es clave:
- Una unidad con **Guardia** al lado de tu bastión lo protege.
- Los **mártires** de los [[faccion-p|Peregrinos]] fortalecen a sus vecinos al morir.
','',21),
('suministro','Suministro y economía','Reglas y mecánicas','Cómo se gana y se gasta el suministro.','# Suministro y economía

El **suministro** es la moneda del juego: con él juegas cartas, mueves unidades y atacas.

- Cada turno tu suministro máximo sube en 1, hasta 10.
- Al empezar tu turno se llena hasta el máximo.
- Jugar una carta cuesta su número de la esquina.
- Mover o atacar con una unidad cuesta su **costo de operación** (el número pequeño).

## Órdenes de economía
Cada facción tiene órdenes que cambian las reglas:
- **Para siempre**: suben tu máximo en 1 (por ejemplo [[carta-e1|Diezmo de guerra]] o [[carta-f4|Limosna]]). El máximo con estas cartas llega hasta 12.
- **Solo este turno**: dan suministro extra inmediato (por ejemplo [[carta-e2|Convoy de suministros]]). En un turno no puedes acumular más de 15.

> Consejo: una orden de “para siempre” rinde más cuanto antes la juegues.
','',22),
('palabras-clave','Palabras clave','Reglas y mecánicas','Resumen de las habilidades del juego.','# Palabras clave

Las habilidades especiales de las unidades. La lista completa, siempre actualizada con el diseño del juego, está en el [[glosario|Glosario]].

- **Guardia**: protege a lo que tiene justo al lado (unidades o bastión).
- **Asalto**: puede atacar el mismo turno en que entra.
- **Sigilo**: ignora la Guardia.
- **Ráfaga**: ataca dos veces por turno.
- **Plaga**: lo que daña queda infectado y pierde 1 de vida al inicio de cada turno de su dueño.
- **Blindaje**: resta ese número a cada daño recibido.
- **Mártir**: efecto que se activa al morir y alcanza a las cartas vecinas.
','',23),
('ordenes','Órdenes','Reglas y mecánicas','Cartas de efecto inmediato.','# Órdenes

Las órdenes no se quedan en el tablero: hacen su efecto y se descartan. Algunas piden elegir un objetivo (una unidad aliada o enemiga) y otras afectan a todos.

## Tipos comunes
- **Daño**: [[carta-o1|Bombardeo santo]], [[carta-q4|Ejecución]].
- **Mejoras**: [[carta-o3|Reliquia bendita]], [[carta-p3|Unción profana]].
- **Área**: [[carta-o4|Andanada de gas]], [[carta-q2|Fuego griego]].
- **Economía**: ver [[suministro|Suministro y economía]].

{{cartas:tipo=ord}}
','',24),
('estrategia-a','Estrategia: Nueva Antioquía','Guías','Consejos para jugar con Nueva Antioquía.','# Estrategia: Nueva Antioquía

Juega a largo plazo. Pon Guardia al lado de tu bastión, deja que la artillería limpie la primera línea y cura cuando haga falta. Tus cartas pesadas, como la [[carta-a9|Armadura de asedio]], cierran la partida.

## Ideas clave
- Revisa la [[faccion-a|ficha de la facción]] para ver todas sus cartas.
- Mira su [[lore-a|historia]] para entender su estilo.
- Ajusta tu orden de juego según la facción rival.

{{faccion:A}}
','',30),
('estrategia-h','Estrategia: Legión Herética','Guías','Consejos para jugar con Legión Herética.','# Estrategia: Legión Herética

Sé rápido. Usa Asalto para golpear al llegar, apunta al bastión siempre que puedas y paga con vida los pactos si te dan la ventaja. Si la partida se alarga, pierdes ventaja.

## Ideas clave
- Revisa la [[faccion-h|ficha de la facción]] para ver todas sus cartas.
- Mira su [[lore-h|historia]] para entender su estilo.
- Ajusta tu orden de juego según la facción rival.

{{faccion:H}}
','',31),
('estrategia-s','Estrategia: Sultanato de Hierro','Guías','Consejos para jugar con Sultanato de Hierro.','# Estrategia: Sultanato de Hierro

Juega con información y precisión. Roba cartas, blinda a tus mejores unidades y usa el Sigilo para eliminar a quien está detrás de una Guardia.

## Ideas clave
- Revisa la [[faccion-s|ficha de la facción]] para ver todas sus cartas.
- Mira su [[lore-s|historia]] para entender su estilo.
- Ajusta tu orden de juego según la facción rival.

{{faccion:S}}
','',32),
('estrategia-g','Estrategia: Culto del Grial Negro','Guías','Consejos para jugar con Culto del Grial Negro.','# Estrategia: Culto del Grial Negro

Sé paciente. Infecta todo lo que puedas y aguanta con unidades de mucha vida. La plaga gana las partidas largas.

## Ideas clave
- Revisa la [[faccion-g|ficha de la facción]] para ver todas sus cartas.
- Mira su [[lore-g|historia]] para entender su estilo.
- Ajusta tu orden de juego según la facción rival.

{{faccion:G}}
','',33),
('estrategia-p','Estrategia: Peregrinos de la Trinchera','Guías','Consejos para jugar con Peregrinos de la Trinchera.','# Estrategia: Peregrinos de la Trinchera

Piensa en las posiciones. Pon a los mártires junto a las unidades que quieres fortalecer y no tengas miedo de perder piezas baratas: cada muerte suma.

## Ideas clave
- Revisa la [[faccion-p|ficha de la facción]] para ver todas sus cartas.
- Mira su [[lore-p|historia]] para entender su estilo.
- Ajusta tu orden de juego según la facción rival.

{{faccion:P}}
','',34),
('mazos-iniciales','Mazos iniciales','Guías','Los mazos con los que arranca cada facción.','# Mazos iniciales

Cada facción empieza con un mazo armado. Estas tablas se generan solas con el diseño actual del juego.

## Nueva Antioquía
{{cartas:faccion=A,mazo=1}}
## Legión Herética
{{cartas:faccion=H,mazo=1}}
## Sultanato de Hierro
{{cartas:faccion=S,mazo=1}}
## Culto del Grial Negro
{{cartas:faccion=G,mazo=1}}
## Peregrinos de la Trinchera
{{cartas:faccion=P,mazo=1}}
','',40),
('preguntas-frecuentes','Preguntas frecuentes','Guías','Dudas comunes sobre reglas.','# Preguntas frecuentes

**¿La Guardia protege a toda la fila?**
No. Solo protege a lo que tiene justo al lado, incluido el bastión.

**¿Puede el bastión tener más de 20 de vida?**
Sí. Las curas lo suben hasta 99.

**¿La artillería recibe daño cuando ataca?**
No. Ataca de lejos y no recibe respuesta, pero tampoco puede avanzar a la primera línea.

**¿Qué pasa si me quedo sin cartas?**
Cada robo fallido daña a tu bastión, y cada vez más.

**¿Puedo elegir dónde poner una carta?**
Sí. Arrástrala y suéltala en el lugar exacto, incluso a un lado u otro del bastión.

**¿El juego tiene otros idiomas?**
Sí: español neutro, español rioplatense e inglés. Se cambia en Ajustes.
','',41),
('novedades','Novedades','Novedades','Historial de cambios del juego.','# Novedades

## Diciembre de 2026
- **Wiki**: esta enciclopedia, editable desde el Modo estudio.
- **Idiomas**: español neutro, español rioplatense e inglés.
- **Estudio**: editor visual para cartas, mazos, facciones, pantallas, tema, reglas, textos e imágenes.
- **Efectos por piezas**: las cartas pueden armarse combinando efectos.
- **Asesor de balance**: sugiere ajustes a partir de simulaciones.
- **Inicio de sesión con Google** y perfil.

## Antes
- Quinta facción: [[faccion-p|Peregrinos de la Trinchera]].
- La Guardia pasó a proteger solo a sus vecinos.
- El bastión puede curarse por encima de 20.
- Arrastrar cartas a una posición exacta con vista previa.
','',50),
('acerca','Acerca del fan game','Novedades','Proyecto sin fines de lucro.','# Acerca del fan game

**Tierra de Nadie** es un fan game gratuito y sin fines de lucro, hecho por amigos para jugar entre amigos.

- Está inspirado en el universo de **Trench Crusade**, creado por Mike Franchina y Tuomas Pirinen. Todos los derechos de ese universo pertenecen a sus autores.
- Este proyecto **no está afiliado** ni respaldado por ellos.
- Las mecánicas toman ideas de los juegos de cartas de guerra por líneas.
- Los textos de esta wiki son originales y describen la versión del mundo que existe dentro del juego.

## Créditos
- Diseño del juego: Juanjo.
- Desarrollo: Felipe.
','',51)
on conflict (slug) do nothing;
