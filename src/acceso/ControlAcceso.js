// Decide qué se ve al abrir la app:
//   sin sesión          -> pantalla de ingreso (email y código)
//   con sesión y acceso -> la app (children)
//   con sesión sin acceso -> pantalla para canjear un código o ver cómo conseguir acceso
//
// La app de adentro puede usar useAcceso() para saber el email, el motivo del acceso
// o para cerrar la sesión.
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { tema } from '../tema'
import { accesoGuardado, consultarAcceso, olvidarAcceso } from './acceso'
import Ingreso from './Ingreso'
import SinAcceso from './SinAcceso'
import { supabase } from './supabase'

const ContextoAcceso = createContext(null)
export const useAcceso = () => useContext(ContextoAcceso)

export default function ControlAcceso({ children }) {
  const [sesion, setSesion] = useState(undefined)   // undefined = todavía no se sabe
  const [acceso, setAcceso] = useState(null)        // resultado de consultarAcceso
  const [comprobando, setComprobando] = useState(false)

  // 1. Sesión guardada al abrir y cambios (entrar, salir)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSesion(data.session ?? null))
    const { data } = supabase.auth.onAuthStateChange((_evento, nueva) => setSesion(nueva ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  const usuarioId = sesion?.user?.id

  // 2. Con sesión, se comprueba el acceso
  const comprobar = useCallback(async () => {
    if (!usuarioId) return
    setComprobando(true)
    setAcceso(await consultarAcceso(usuarioId))
    setComprobando(false)
  }, [usuarioId])

  // Al abrir: si hay un acceso guardado y vigente, la app se abre enseguida (sirve sin señal)
  // y la comprobación con el servidor sigue por detrás.
  useEffect(() => {
    let vigente = true
    setAcceso(null)
    if (usuarioId) {
      accesoGuardado(usuarioId).then(g => {
        if (vigente && g) setAcceso(a => a || g)
      })
    }
    comprobar()
    return () => { vigente = false }
  }, [comprobar, usuarioId])

  const cerrarSesion = useCallback(async () => {
    await olvidarAcceso()
    await supabase.auth.signOut({ scope: 'local' })   // 'local': funciona aunque no haya internet
    setAcceso(null)
  }, [])

  // Esperando: se muestra una ruedita
  if (sesion === undefined || (sesion && !acceso)) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tema.fondo }}>
        <ActivityIndicator size="large" color={tema.marca} />
      </View>
    )
  }

  if (!sesion) return <Ingreso />

  const email = sesion.user.email

  if (!acceso.vigente) {
    return (
      <SinAcceso
        email={email}
        sinDatos={acceso.sinDatos}
        comprobar={comprobando ? () => {} : comprobar}
        cerrarSesion={cerrarSesion}
      />
    )
  }

  return (
    <ContextoAcceso.Provider value={{ email, acceso, comprobar, cerrarSesion }}>
      {children}
    </ContextoAcceso.Provider>
  )
}
