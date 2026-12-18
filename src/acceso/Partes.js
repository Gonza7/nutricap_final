// Piezas comunes de las pantallas de ingreso y de acceso: el marco con el logo,
// un campo de texto y los mensajes.
import { useState } from 'react'
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { fuentes, tema } from '../tema'

// Marco de la pantalla: logo arriba, título, texto y el contenido, centrado y angosto
export function Pantalla({ titulo, texto, children }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: tema.fondo }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
        <View style={styles.columna}>
          <View style={styles.logo} accessible accessibilityRole="header" accessibilityLabel="NutriCap">
            <Image source={require('../../assets/logo-emblema.png')} style={{ width: 56, height: 58 }} resizeMode="contain" />
            <Image source={require('../../assets/logo-nombre.png')} style={{ width: 152, height: 39 }} resizeMode="contain" />
          </View>
          <Text style={styles.titulo}>{titulo}</Text>
          {texto ? <Text style={styles.texto}>{texto}</Text> : null}
          <View style={{ gap: 12, marginTop: 20 }}>{children}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

// Campo de texto con etiqueta. props extra (keyboardType, autoComplete...) pasan al TextInput.
export function CampoTexto({ etiqueta, valor, onChange, ...resto }) {
  const [enfocado, setEnfocado] = useState(false)
  return (
    <View>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <TextInput
        value={valor}
        onChangeText={onChange}
        onFocus={() => setEnfocado(true)}
        onBlur={() => setEnfocado(false)}
        autoCapitalize="none"
        autoCorrect={false}
        placeholderTextColor={tema.tenue}
        style={[styles.input, enfocado && styles.inputEnfocado]}
        {...resto}
      />
    </View>
  )
}

// Mensaje de error (rojo) o de aviso (gris)
export function Mensaje({ children, error }) {
  if (!children) return null
  return <Text style={[styles.mensaje, error && styles.mensajeError]} accessibilityLiveRegion="polite">{children}</Text>
}

// Enlace de texto (por ejemplo "Usar otro email")
export function Enlace({ children, onPress, desactivado }) {
  return (
    <Text
      onPress={desactivado ? undefined : onPress}
      accessibilityRole="button"
      style={[styles.enlace, desactivado && { color: tema.tenue }]}
    >
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  contenedor: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 48,
  },
  columna: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 32,
  },
  titulo: {
    fontFamily: fuentes.semi,
    fontSize: 26,
    color: tema.tinta,
  },
  texto: {
    fontFamily: fuentes.regular,
    fontSize: 16,
    lineHeight: 22,
    color: tema.suave,
    marginTop: 8,
  },
  etiqueta: {
    fontFamily: fuentes.medio,
    fontSize: 15,
    color: tema.tinta,
    marginBottom: 6,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: tema.linea,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontFamily: fuentes.regular,
    fontSize: 18,
    color: tema.tinta,
    outlineStyle: 'none',
  },
  inputEnfocado: {
    borderColor: tema.marca,
    borderWidth: 2,
    paddingHorizontal: 11,
  },
  mensaje: {
    fontFamily: fuentes.regular,
    fontSize: 15,
    color: tema.suave,
  },
  mensajeError: {
    color: tema.falta,
    fontFamily: fuentes.medio,
  },
  enlace: {
    fontFamily: fuentes.semi,
    fontSize: 15,
    color: tema.marca,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
})
