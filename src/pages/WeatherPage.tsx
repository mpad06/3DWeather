//Imports beutze etwas von diesen Dateien
import { useSearchParams } from 'react-router-dom'
import { ErrorMessage } from '../components/ErrorMessage'
import { ForecastView } from '../components/ForecastView'
import { FullPageMessage } from '../components/FullPageMessage'
import { Spinner } from '../components/Spinner'
import { useWeather } from '../hooks/useWeather'
import { readLocation } from '../utils/location'


export default function WeatherPage() {
  //Damit lesen wir die Stadt aus der Url
  const [searchParams] = useSearchParams()
  const location = readLocation(searchParams)

  //hiermit anfordern wir die Wetterdaten
  const weather = useWeather(location?.lat ?? null, location?.lon ?? null) //Kein Ort? -> null

  //Fall 1: Die Stadt gibt es nicht
  if (!location) {
    //Statt Wetterseite eine Fehlermeldung. Funktion beendet
    return (
      <FullPageMessage>
        <ErrorMessage
          title="Ort nicht gefunden"
          message="Die Adresse enthält keinen gültigen Ort. Bitte wähle auf der Startseite eine Stadt aus."
          showHomeLink
        />
      </FullPageMessage>
    )
  }

  //Fall 2: Laden Fehlgeschlagen
  if (weather.status === 'error') {
    //Das kommt zurück
    return (
      <FullPageMessage>
        <ErrorMessage
          title="Vorhersage konnte nicht geladen werden"
          message={weather.error}
          actionLabel="Erneut versuchen"
          onAction={weather.retry}
          showHomeLink
        />
      </FullPageMessage>
    )
  }

  //Fall 3: Die Datenladen noch
  if (weather.status !== 'success') {
    //Soalnge laden zeigt man Ladekreis mit Namen der Stadt
    return (
      <FullPageMessage>
        <Spinner label={`Vorhersage für ${location.name} wird geladen …`} />
      </FullPageMessage>
    )
  }

  //Fall 4: Alles hat geklappt
  return (
    <ForecastView
      key={`${location.lat},${location.lon}`}
      location={location}
      forecast={weather.data}
    />
  )
}


//weatherpage