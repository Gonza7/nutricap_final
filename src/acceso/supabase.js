// Conexión con Supabase (usuarios y base de datos).
// La dirección y la clave salen del archivo .env de la raíz del proyecto.
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'
import { AppState, Platform } from 'react-native'

const url = process.env.EXPO_PUBLIC_SUPABASE_URL
const clave = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY

if (!url || !clave) {
  console.warn('Faltan EXPO_PUBLIC_SUPABASE_URL o EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY en el archivo .env')
}

export const supabase = createClient(url, clave, {
  auth: {
    // En el celular la sesión se guarda en AsyncStorage; en la web, en el navegador
    ...(Platform.OS !== 'web' ? { storage: AsyncStorage } : {}),
    autoRefreshToken: true,   // renueva la sesión sola, así el usuario no tiene que volver a entrar
    persistSession: true,     // la sesión queda guardada al cerrar la app
    detectSessionInUrl: false,
  },
})

// En el celular, la renovación de la sesión solo corre mientras la app está abierta en pantalla
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', estado => {
    if (estado === 'active') supabase.auth.startAutoRefresh()
    else supabase.auth.stopAutoRefresh()
  })
}
