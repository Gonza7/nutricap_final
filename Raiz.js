// Lo primero que se abre: carga las letras y pasa por el control de acceso antes de mostrar la app.
// index.js importa este archivo en lugar de App.js.
import {
  useFonts,
  BarlowSemiCondensed_400Regular,
  BarlowSemiCondensed_500Medium,
  BarlowSemiCondensed_600SemiBold,
  BarlowSemiCondensed_700Bold,
} from '@expo-google-fonts/barlow-semi-condensed'
import App from './App'
import ControlAcceso from './src/acceso/ControlAcceso'

export default function Raiz() {
  const [fuentesListas] = useFonts({
    BarlowSemiCondensed_400Regular,
    BarlowSemiCondensed_500Medium,
    BarlowSemiCondensed_600SemiBold,
    BarlowSemiCondensed_700Bold,
  })
  if (!fuentesListas) return null   // un instante, mientras cargan las letras

  return (
    <ControlAcceso>
      <App />
    </ControlAcceso>
  )
}
