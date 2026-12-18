// Pantalla para quien inició sesión pero no tiene un acceso vigente.
// Puede canjear un código, volver a comprobar (por ejemplo después de pagar) o cerrar sesión.
import { useState } from 'react'
import { Boton } from '../componentes/PartesResultado'
import { canjearCodigo } from './acceso'
import { COMO_CONSEGUIR_ACCESO } from './config'
import { CampoTexto, Enlace, Mensaje, Pantalla } from './Partes'

export default function SinAcceso({ email, sinDatos, comprobar, cerrarSesion }) {
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)

  // Sin internet y sin una comprobación reciente guardada: no se puede saber si tiene acceso
  if (sinDatos) {
    return (
      <Pantalla
        titulo="Hace falta conexión"
        texto="Para comprobar tu acceso, NutriCap necesita conectarse a internet. Después funciona unos días sin señal."
      >
        <Boton titulo="Probar de nuevo" onPress={comprobar} />
        <Enlace onPress={cerrarSesion}>Cerrar sesión ({email})</Enlace>
      </Pantalla>
    )
  }

  const canjear = async () => {
    if (!codigo.trim()) {
      setError('Escribí el código.')
      return
    }
    setOcupado(true)
    setError('')
    const problema = await canjearCodigo(codigo)
    setOcupado(false)
    if (problema) setError(problema)
    else comprobar()   // el acceso ya está cargado: se vuelve a comprobar y abre la app
  }

  return (
    <Pantalla titulo={COMO_CONSEGUIR_ACCESO.titulo} texto={COMO_CONSEGUIR_ACCESO.texto}>
      <CampoTexto
        etiqueta="Tengo un código"
        valor={codigo}
        onChange={t => setCodigo(t.toUpperCase())}
        autoCapitalize="characters"
        placeholder="CURSO-XXXXXX"
        onSubmitEditing={canjear}
        returnKeyType="done"
      />
      <Mensaje error>{error}</Mensaje>
      <Boton titulo={ocupado ? 'Canjeando…' : 'Canjear código'} onPress={ocupado ? undefined : canjear} />
      <Boton titulo="Ya pagué o ya me cargaron: comprobar" onPress={comprobar} secundario />
      <Mensaje>{COMO_CONSEGUIR_ACCESO.contacto}</Mensaje>
      <Enlace onPress={cerrarSesion}>Cerrar sesión ({email})</Enlace>
    </Pantalla>
  )
}
