/* ================= CUENTA ================= */
// Inicio de sesión con Google (Supabase Auth). Sin cuenta se juega igual contra la IA.
const ACC={sb:null,user:null,perfil:null,listo:false};
function nombreDe(u){const m=u?.user_metadata||{};return String(m.full_name||m.name||(u?.email||'Soldado').split('@')[0]).replace(/[<>&"']/g,'').slice(0,24)||'Soldado'}
async function cargarPerfil(){
  if(!ACC.sb||!ACC.user){ACC.perfil=null;return}
  let{data}=await ACC.sb.from('perfiles').select('nombre,es_editor').eq('id',ACC.user.id).maybeSingle();
  if(!data){const nombre=nombreDe(ACC.user).padEnd(2,'.');await ACC.sb.from('perfiles').insert({id:ACC.user.id,nombre});
    ({data}=await ACC.sb.from('perfiles').select('nombre,es_editor').eq('id',ACC.user.id).maybeSingle());data=data||{nombre,es_editor:false}}
  ACC.perfil=data;
}
async function iniciarCuenta(){
  if(!window.supabase){ACC.listo=true;return}
  ACC.sb=window.supabase.createClient(SUPA.url,SUPA.key,{auth:{persistSession:true,detectSessionInUrl:true,flowType:'pkce'}});
  const{data}=await ACC.sb.auth.getSession();ACC.user=data.session?.user||null;
  try{await cargarPerfil()}catch(e){}
  ACC.listo=true;if(!G)render();
  ACC.sb.auth.onAuthStateChange(async(ev,s)=>{const u=s?.user||null;if(u?.id===ACC.user?.id&&ACC.perfil)return;ACC.user=u;try{await cargarPerfil()}catch(e){}if(!G)render()});
  if(location.search.includes('code=')||location.hash.includes('access_token'))history.replaceState(null,'',location.pathname);
}
async function entrar(){
  if(!ACC.sb){toast('No se pudo conectar con el servidor. Probá recargar.');return}
  await ACC.sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
}
async function salir(){if(ACC.sb)await ACC.sb.auth.signOut();ACC.user=null;ACC.perfil=null;if(MN.scr==='taller')MN.scr='home';render()}
const esEditor=()=>!!ACC.perfil?.es_editor;
