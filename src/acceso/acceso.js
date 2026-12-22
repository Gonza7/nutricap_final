// Comprueba si el usuario tiene un acceso vigente (pago, curso, código...).
// Guarda la última respuesta en el equipo para que la app funcione unos días sin internet.
import AsyncStorage from '@react-native-async-storage/async-storage'
import { DIAS_SIN_CONEXION } from './config'
import { supabase } from './supabase'

const CLAVE = 'nutricap:acceso'
const DIA = 24 * 60 * 60 * 1000
const ESPERA_MAXIMA = 8000   // ms: si el servidor no responde en este tiempo, se usa lo guardado

// Hasta cuándo vale el mejor acceso de la lista: null = no vence, 0 = ninguno vigente
function mejorVencimiento(filas, ahora) {
  let mejor = 0
  for (const f of filas) {
    if (f.vence === null) return null                 // uno que no vence gana siempre
    const v = new Date(f.vence).getTime()
    if (v > ahora && v > mejor) mejor = v
  }
  return mejor
}

// Devuelve { vigente, vence, motivo, sinConexion }
//   vence: fecha (ms) en que termina el acceso, o null si no vence
//   sinConexion: true si la respuesta salió de lo guardado porque no hubo internet
export async function consultarAcceso(usuarioId) {
  const ahora = Date.now()
  // Con señal débil la consulta puede quedar colgada: se corta a los 8 segundos
  const corte = new AbortController()
  const reloj = setTimeout(() => corte.abort(), ESPERA_MAXIMA)
  // Solo cuentan los accesos a la APP (el manual se compra aparte)
  const { data, error } = await supabase
    .from('accesos')
    .select('motivo, vence')
    .eq('producto', 'app')
    .abortSignal(corte.signal)
  clearTimeout(reloj)

  if (!error) {
    const vence = mejorVencimiento(data, ahora)
    const vigente = vence !== 0
    const motivo = vigente
      ? (data.find(f => f.vence === null) || data.find(f => new Date(f.vence).getTime() === vence)).motivo
      : null
    const resultado = { vigente, vence, motivo, sinConexion: false }
    try {
      await AsyncStorage.setItem(CLAVE, JSON.stringify({ usuarioId, vence, motivo, comprobado: ahora }))
    } catch {}
    return resultado
  }

  // Sin respuesta del servidor: se usa lo guardado
  return (await accesoGuardado(usuarioId)) || { vigente: false, vence: 0, motivo: null, sinConexion: true, sinDatos: true }
}

// Lo último que se comprobó, si es del mismo usuario, no es muy viejo y el acceso no venció.
// Sirve para abrir la app al instante, sin esperar al servidor. Devuelve null si no sirve.
export async function accesoGuardado(usuarioId) {
  const ahora = Date.now()
  let guardado = null
  try {
    guardado = JSON.parse(await AsyncStorage.getItem(CLAVE))
  } catch {}
  const reciente = guardado && guardado.usuarioId === usuarioId && ahora - guardado.comprobado < DIAS_SIN_CONEXION * DIA
  if (reciente && (guardado.vence === null || guardado.vence > ahora)) {
    return { vigente: true, vence: guardado.vence, motivo: guardado.motivo, sinConexion: true }
  }
  return null
}

// Al cerrar sesión se borra lo guardado, para que otro usuario del mismo equipo no lo herede
export async function olvidarAcceso() {
  try {
    await AsyncStorage.removeItem(CLAVE)
  } catch {}
}

// Canjea un código. Devuelve null si salió bien, o el texto del problema.
export async function canjearCodigo(codigo) {
  const { data, error } = await supabase.rpc('canjear_codigo', { p_codigo: codigo })
  if (error) return 'No se pudo conectar. Revisá tu conexión a internet y probá de nuevo.'
  return data === 'ok' ? null : data
}
