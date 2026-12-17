/* ================= CONFIG ================= */
// Datos públicos del proyecto de Supabase. La clave "publishable" está pensada para ir en el navegador:
// sola no permite nada que las reglas de la base (RLS) no autoricen. La clave secreta NUNCA va acá.
const SUPA={url:'https://qbajfdqlmboziifdtywf.supabase.co',key:'sb_publishable_Wnkw4lrVMW6nJhZdsbij7A_O6veKvxt'};
async function cargarJuegoPublicado(){
  try{
    const r=await fetch(SUPA.url+'/rest/v1/juego_publicado?select=datos',{headers:{apikey:SUPA.key},cache:'no-cache',signal:AbortSignal.timeout(6000)});
    if(r.ok){const j=await r.json();if(j[0]&&j[0].datos)return j[0].datos}
  }catch(e){}
  try{const r=await fetch('data/juego.json',{cache:'no-cache'});if(r.ok)return await r.json()}catch(e){}
  return null;
}
