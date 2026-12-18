# Regenera el bloque de contenido inicial de supabase/wiki.sql desde data/wiki_inicial.json
import json,re
J=json.load(open('data/wiki_inicial.json'))
q=lambda s:"'"+str(s).replace("'","''")+"'"
rows=",\n".join(f"({q(p['slug'])},{q(p['titulo'])},{q(p['categoria'])},{q(p['resumen'])},{q(p['contenido'])},{q(p['imagen'])},{p['orden']})" for p in J['paginas'])
s=open('supabase/wiki.sql').read()
i=s.index('-- Contenido inicial')
s=s[:i]+"-- Contenido inicial (no pisa páginas existentes)\ninsert into public.wiki_paginas (slug, titulo, categoria, resumen, contenido, imagen, orden) values\n"+rows+"\non conflict (slug) do nothing;\n"
open('supabase/wiki.sql','w').write(s);print('ok',len(J['paginas']))
