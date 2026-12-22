// Datos de conexión con Supabase para la página del manual.
// Son los mismos dos valores que el archivo .env de la app:
//   EXPO_PUBLIC_SUPABASE_URL            -> URL
//   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY -> CLAVE
// La clave "publishable" puede estar en una página pública: lo que protege el manual
// son las reglas de la base de datos. NUNCA pongas acá la clave "secret".
export const URL = 'https://znenlkilauwjaekssvyt.supabase.co'
export const CLAVE = 'sb_publishable_W_uI_BSTWXEfNXcEhicIog_Ztld_EJt'

// Nombre del archivo del manual dentro del lugar privado "manual" de Supabase Storage
export const ARCHIVO = 'manual.pdf'
