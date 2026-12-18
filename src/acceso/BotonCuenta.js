// Botón de la cuenta, para el encabezado de la app.
// Al tocarlo se abre una ventana con el email, el tipo de acceso, hasta cuándo dura y "Cerrar sesión".
import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { Boton } from '../componentes/PartesResultado'
import { fuentes, tema } from '../tema'
import { useAcceso } from './ControlAcceso'

// Cómo se nombra cada motivo de acceso
const MOTIVOS = {
  curso: 'Acceso por el curso',
  pago: 'Suscripción paga',
  regalo: 'Acceso de regalo',
  prueba: 'Prueba gratis',
}

const fecha = ms => new Date(ms).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })

export default function BotonCuenta() {
  const { email, acceso, cerrarSesion } = useAcceso()
  const [abierta, setAbierta] = useState(false)
  const [confirmar, setConfirmar] = useState(false)   // cerrar sesión pide un segundo toque

  const cerrar = () => {
    setAbierta(false)
    setConfirmar(false)
  }

  const salir = () => {
    if (!confirmar) {
      setConfirmar(true)
      return
    }
    cerrar()
    cerrarSesion()
  }

  return (
    <>
      <Pressable
        onPress={() => setAbierta(true)}
        style={({ pressed }) => [styles.boton, pressed && { opacity: 0.6 }]}
        accessibilityRole="button"
        accessibilityLabel="Tu cuenta"
        hitSlop={8}
      >
        <Ionicons name="person-circle-outline" size={32} color={tema.marca} />
      </Pressable>

      <Modal visible={abierta} transparent animationType="fade" onRequestClose={cerrar}>
        {/* Tocar afuera de la ventana la cierra */}
        <Pressable style={styles.fondo} onPress={cerrar}>
          <Pressable style={styles.ventana} onPress={() => {}}>
            <Text style={styles.titulo}>Tu cuenta</Text>

            <Text style={styles.etiqueta}>Email</Text>
            <Text style={styles.valor}>{email}</Text>

            <Text style={styles.etiqueta}>Acceso</Text>
            <Text style={styles.valor}>{MOTIVOS[acceso?.motivo] || 'Acceso activo'}</Text>
            <Text style={styles.detalle}>
              {acceso?.vence === null ? 'No vence' : acceso?.vence ? `Hasta el ${fecha(acceso.vence)}` : ''}
            </Text>
            {acceso?.sinConexion ? (
              <Text style={styles.detalle}>Sin conexión: se usa la última comprobación guardada.</Text>
            ) : null}

            <View style={{ gap: 8, marginTop: 24 }}>
              <Boton titulo={confirmar ? '¿Seguro? Tocá de nuevo para salir' : 'Cerrar sesión'} onPress={salir} secundario />
              <Pressable onPress={cerrar} style={styles.volver} accessibilityRole="button">
                <Text style={styles.volverTexto}>Volver</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  boton: {
    padding: 2,
  },
  fondo: {
    flex: 1,
    backgroundColor: 'rgba(29,33,30,0.4)',
    justifyContent: 'center',
    padding: 16,
  },
  ventana: {
    backgroundColor: tema.fondo,
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  titulo: {
    fontFamily: fuentes.semi,
    fontSize: 22,
    color: tema.tinta,
    marginBottom: 8,
  },
  etiqueta: {
    fontFamily: fuentes.medio,
    fontSize: 14,
    color: tema.suave,
    marginTop: 12,
  },
  valor: {
    fontFamily: fuentes.medio,
    fontSize: 17,
    color: tema.tinta,
  },
  detalle: {
    fontFamily: fuentes.regular,
    fontSize: 15,
    color: tema.suave,
  },
  volver: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  volverTexto: {
    fontFamily: fuentes.semi,
    fontSize: 16,
    color: tema.suave,
  },
})
