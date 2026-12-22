// Página del manual: pide iniciar sesión (email y código, como la app) y solo deja
// descargar el manual a quien lo compró. El archivo está en un lugar privado de Supabase:
// aunque alguien mire el código de esta página, no puede bajarlo sin acceso.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/+esm'
import { ARCHIVO, CLAVE, URL } from './config.js'

const supabase = createClient(URL, CLAVE)
const zona = document.getElementById('acceso-manual')
let emailPendiente = ''

// ---------- Ayudas ----------
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

function mostrar(html) {
  zona.innerHTML = html
  const primero = zona.querySelector('input')
  if (primero) primero.focus()
}

function error(texto) {
  const caja = zona.querySelector('.mensaje-error')
  if (caja) caja.textContent = texto
}

function textoDeError(e, paso) {
  const m = (e?.message || '').toLowerCase()
  if (e?.status === 429 || m.includes('rate limit') || m.includes('only request this after')) return 'Ya pediste un código hace poco. Esperá un minuto y probá de nuevo.'
  if (m.includes('fetch') || m.includes('network')) return 'No hay conexión. Revisá internet y probá de nuevo.'
  if (paso === 'codigo' && (m.includes('expired') || m.includes('invalid') || m.includes('token'))) return 'El código no es correcto o ya venció. Revisalo o pedí uno nuevo.'
  return 'Algo salió mal. Probá de nuevo en un momento.'
}

// ---------- Pantallas ----------
function pantallaEmail() {
  mostrar(`
    <form class="formulario" id="f-email">
      <p class="grupo">Entrá para ver el manual</p>
      <p class="ayuda-form">Usá el mismo email que en el formulador. Te mandamos un código, sin contraseña.</p>
      <label for="email">Email</label>
      <input id="email" type="email" autocomplete="email" required placeholder="nombre@gmail.com">
      <p class="mensaje-error" role="alert"></p>
      <button class="boton" type="submit">Enviarme el código</button>
    </form>`)
  document.getElementById('f-email').addEventListener('submit', async ev => {
    ev.preventDefault()
    const email = document.getElementById('email').value.trim().toLowerCase()
    const { error: e } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })
    if (e) return error(textoDeError(e, 'email'))
    emailPendiente = email
    pantallaCodigo()
  })
}

function pantallaCodigo() {
  mostrar(`
    <form class="formulario" id="f-codigo">
      <p class="grupo">Escribí el código</p>
      <p class="ayuda-form">Te lo mandamos a ${esc(emailPendiente)}. Si no lo ves, buscalo en Spam o Promociones.</p>
      <label for="codigo">Código del mail</label>
      <input id="codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required placeholder="Solo números">
      <p class="mensaje-error" role="alert"></p>
      <button class="boton" type="submit">Entrar</button>
      <button class="enlace" type="button" id="otro">Usar otro email</button>
    </form>`)
  document.getElementById('otro').addEventListener('click', pantallaEmail)
  document.getElementById('f-codigo').addEventListener('submit', async ev => {
    ev.preventDefault()
    const token = document.getElementById('codigo').value.replace(/\D/g, '')
    const { error: e } = await supabase.auth.verifyOtp({ email: emailPendiente, token, type: 'email' })
    if (e) return error(textoDeError(e, 'codigo'))
    comprobar()
  })
}

function pantallaSinAcceso(email) {
  mostrar(`
    <div class="formulario">
      <p class="grupo">Todavía no tenés el manual</p>
      <p class="ayuda-form">El manual se compra aparte del formulador. <a href="../#contacto">Consultanos por el precio</a>.</p>
      <form id="f-canje">
        <label for="canje">Tengo un código</label>
        <input id="canje" autocapitalize="characters" placeholder="MANUAL-XXXXXX">
        <p class="mensaje-error" role="alert"></p>
        <button class="boton" type="submit">Canjear código</button>
      </form>
      <button class="boton secundario" type="button" id="comprobar">Ya lo compré: comprobar</button>
      <button class="enlace" type="button" id="salir">Cerrar sesión (${esc(email)})</button>
    </div>`)
  document.getElementById('comprobar').addEventListener('click', comprobar)
  document.getElementById('salir').addEventListener('click', salir)
  document.getElementById('f-canje').addEventListener('submit', async ev => {
    ev.preventDefault()
    const codigo = document.getElementById('canje').value.trim()
    if (!codigo) return error('Escribí el código.')
    const { data, error: e } = await supabase.rpc('canjear_codigo', { p_codigo: codigo })
    if (e) return error('No se pudo conectar. Probá de nuevo.')
    if (data !== 'ok') return error(data)
    comprobar()
  })
}

async function pantallaConAcceso(email) {
  // Link de descarga que vale 1 hora. Solo se genera si las reglas de la base lo permiten.
  const { data, error: e } = await supabase.storage.from('manual').createSignedUrl(ARCHIVO, 3600, { download: false })
  const listo = !e && data?.signedUrl
  mostrar(`
    <div class="formulario">
      <p class="grupo">Tenés acceso al manual</p>
      ${listo
        ? `<p class="ayuda-form">Se abre en una pestaña nueva. Podés guardarlo en tu equipo desde ahí.</p>
           <a class="boton" href="${esc(data.signedUrl)}" target="_blank" rel="noopener">Abrir el manual</a>`
        : `<p class="ayuda-form">Ya está registrado tu acceso. El manual todavía se está terminando: cuando esté listo, lo vas a poder abrir desde esta misma página.</p>`}
      <button class="enlace" type="button" id="salir">Cerrar sesión (${esc(email)})</button>
    </div>`)
  document.getElementById('salir').addEventListener('click', salir)
}

// ---------- Lógica ----------
async function comprobar() {
  mostrar('<p class="ayuda-form">Comprobando…</p>')
  const { data: s } = await supabase.auth.getSession()
  const sesion = s.session
  if (!sesion) return pantallaEmail()
  const { data, error: e } = await supabase.rpc('tiene_acceso', { p_producto: 'manual' })
  if (e) {
    mostrar(`<div class="formulario"><p class="mensaje-error">No se pudo comprobar tu acceso. Revisá internet y recargá la página.</p></div>`)
    return
  }
  if (data) pantallaConAcceso(sesion.user.email)
  else pantallaSinAcceso(sesion.user.email)
}

async function salir() {
  await supabase.auth.signOut({ scope: 'local' })
  pantallaEmail()
}

comprobar()
