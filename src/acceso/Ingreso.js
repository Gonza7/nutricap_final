// Pantalla de ingreso: el usuario escribe su email, le llega un código de 6 números y lo escribe.
// No hay contraseñas. La misma pantalla sirve para entrar por primera vez y para volver a entrar.
import { useEffect, useState } from 'react'
import { Boton } from '../componentes/PartesResultado'
import { CampoTexto, Enlace, Mensaje, Pantalla } from './Partes'
import { supabase } from './supabase'

const ESPERA_REENVIO = 60   // segundos antes de poder pedir otro código (igual que en Supabase)
// Largo del código: Supabase permite de 6 a 10 números (se elige en Authentication > Sign In / Providers > Email)
const MINIMO = 6
const MAXIMO = 10

// Pasa los errores de Supabase a palabras claras.
// paso: 'email' (al pedir el código) o 'codigo' (al escribirlo), porque el mismo error significa cosas distintas.
// Abajo se agrega el mensaje original de Supabase, para poder saber qué pasó si algo falla.
function textoDeError(error, paso) {
  const original = error?.message || String(error)
  const m = original.toLowerCase()
  let texto
  if (error?.status === 429 || m.includes('rate limit') || m.includes('only request this after')) {
    texto = 'Ya pediste un código hace poco. Esperá un minuto y probá de nuevo.'
  } else if (m.includes('api key') || m.includes('apikey') || m.includes('jwt')) {
    texto = 'La app no pudo conectarse con el servidor (clave incorrecta). Revisá el archivo .env.'
  } else if (m.includes('fetch') || m.includes('network') || m.includes('failed to')) {
    texto = 'No hay conexión con el servidor. Revisá internet y probá de nuevo.'
  } else if (m.includes('sending') || m.includes('smtp') || m.includes('mail')) {
    texto = paso === 'email'
      ? 'No se pudo mandar el mail con el código. Probá de nuevo en un rato.'
      : 'Algo salió mal. Probá de nuevo en un momento.'
  } else if (paso === 'codigo' && (m.includes('expired') || m.includes('invalid') || m.includes('token'))) {
    texto = 'El código no es correcto o ya venció. Revisalo o pedí uno nuevo.'
  } else if (paso === 'email' && m.includes('email')) {
    texto = 'Revisá que el email esté bien escrito.'
  } else {
    texto = 'Algo salió mal. Probá de nuevo en un momento.'
  }
  return `${texto}\n(Detalle: ${original})`
}

const emailValido = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)

export default function Ingreso() {
  const [paso, setPaso] = useState('email')       // 'email' o 'codigo'
  const [email, setEmail] = useState('')
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [espera, setEspera] = useState(0)         // segundos que faltan para poder reenviar

  // Cuenta regresiva del reenvío
  useEffect(() => {
    if (espera <= 0) return
    const t = setTimeout(() => setEspera(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [espera])

  const pedirCodigo = async () => {
    const limpio = email.trim().toLowerCase()
    if (!emailValido(limpio)) {
      setError('Escribí un email válido, por ejemplo nombre@gmail.com.')
      return
    }
    setEnviando(true)
    setError('')
    setAviso('')
    // shouldCreateUser: si es la primera vez, crea la cuenta
    const { error: e } = await supabase.auth.signInWithOtp({ email: limpio, options: { shouldCreateUser: true } })
    setEnviando(false)
    if (e) {
      setError(textoDeError(e, 'email'))
      return
    }
    setEmail(limpio)
    setCodigo('')
    setPaso('codigo')
    setEspera(ESPERA_REENVIO)
    setAviso(`Te mandamos un código a ${limpio}. Si no lo ves, buscalo en Spam o Promociones.`)
  }

  const verificar = async () => {
    const limpio = codigo.replace(/\D/g, '')
    if (limpio.length < MINIMO) {
      setError('Escribí el código completo que te llegó por mail.')
      return
    }
    setEnviando(true)
    setError('')
    // Si sale bien, Supabase guarda la sesión y ControlAcceso se entera solo
    const { error: e } = await supabase.auth.verifyOtp({ email, token: limpio, type: 'email' })
    setEnviando(false)
    if (e) setError(textoDeError(e, 'codigo'))
  }

  if (paso === 'email') {
    return (
      <Pantalla
        titulo="Entrá a NutriCap"
        texto="Escribí tu email y te mandamos un código para entrar. No hace falta contraseña."
      >
        <CampoTexto
          etiqueta="Email"
          valor={email}
          onChange={setEmail}
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          placeholder="nombre@gmail.com"
          onSubmitEditing={pedirCodigo}
          returnKeyType="send"
        />
        <Mensaje error>{error}</Mensaje>
        <Boton titulo={enviando ? 'Enviando…' : 'Enviarme el código'} onPress={enviando ? undefined : pedirCodigo} />
      </Pantalla>
    )
  }

  return (
    <Pantalla titulo="Escribí el código" texto={aviso}>
      <CampoTexto
        etiqueta="Código del mail"
        valor={codigo}
        onChange={t => setCodigo(t.replace(/\D/g, '').slice(0, MAXIMO))}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={MAXIMO}
        placeholder="Solo números"
        onSubmitEditing={verificar}
        returnKeyType="done"
        autoFocus
      />
      <Mensaje error>{error}</Mensaje>
      <Boton titulo={enviando ? 'Comprobando…' : 'Entrar'} onPress={enviando ? undefined : verificar} />
      <Enlace onPress={pedirCodigo} desactivado={espera > 0 || enviando}>
        {espera > 0 ? `Reenviar el código en ${espera} s` : 'Reenviar el código'}
      </Enlace>
      <Enlace onPress={() => { setPaso('email'); setError(''); setAviso('') }}>Usar otro email</Enlace>
    </Pantalla>
  )
}
