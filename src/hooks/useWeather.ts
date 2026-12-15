import { useCallback, useEffect, useState } from 'react'
import { fetchForecast } from '../services/openMeteo'
import type { Forecast } from '../types/weather'

//Die möglichen zustände des ladens
export type WeatherState =
  | { status: 'idle' | 'loading'; data: null; error: null; retry: () => void }
  | { status: 'success'; data: Forecast; error: null; retry: () => void }
  | { status: 'error'; data: null; error: string; retry: () => void }

//speichert Ergebnis einer Anfrage mit ID
//altes ergebnis nie für neue Stadt anzeigen
type LoadResult = {
  requestId: string
  data: Forecast | null
  error: string | null
}
//2
//Wie lange Wetterdaten gespeichert werden
const CACHE_DURATION_MS = 15 * 60 * 1000

//Eintrag im Cache 
type CacheEntry = { forecast: Forecast; loadedAt: number }
//Das ist cache
//speichert pro Ort die geladenen Wetterdaten
const cache = new Map<string, CacheEntry>()
//Schlüssel wird gebaut und 2 nachkomma gerundet
function cacheKey(lat: number, lon: number): string {
  return `${lat.toFixed(2)},${lon.toFixed(2)}`
}

//lädt die wetterdaten
async function loadForecast(lat: number, lon: number, signal: AbortSignal): Promise<Forecast> {
  //baut schlüssel
  const key = cacheKey(lat, lon)
  //Im Cache nachschauen, ob es schon Daten für diesen Ort gibt
  const cached = cache.get(key)
  //Gibt es Daten UND sind sie jünger als 15 Minuten?
  if (cached && Date.now() - cached.loadedAt < CACHE_DURATION_MS) {
    //ja? --> gespeicherte daten zurück geben
    return cached.forecast
  }
  //Nein? --> beim Wetterserver anfragen und auf die Antwort warten
  const forecast = await fetchForecast(lat, lon, signal)
  // Ergebnis mit aktueller Uhrzeit im Cache speichern
  cache.set(key, { forecast, loadedAt: Date.now() })
  //Wetterdaten zurückgeben
  return forecast
}
//3
// Hook: bekommt Koordinaten, gibt Ladezustand zurück
export function useWeather(lat: number | null, lon: number | null): WeatherState {
  // merkt sich das Ergebnis der Anfrage, am Anfang leer
  const [result, setResult] = useState<LoadResult | null>(null)
  // Counts the retries; changing it starts a new request for the same place.
  // zählt die Versuche, startet bei 0
  const [attempt, setAttempt] = useState(0)
  // "Erneut versuchen": erhöht den Zähler um 1
  const retry = useCallback(() => setAttempt((count) => count + 1), [])
  // ID der Anfrage aus Koordinaten + Versuch, ohne Ort null
  const requestId = lat !== null && lon !== null ? `${lat},${lon},${attempt}` : null


  useEffect(() => { //geladen
    //kein Ort? --> nichts Laden
    if (lat === null || lon === null || requestId === null) return

    const controller = new AbortController() // "Abbruch-Knopf" für die Anfrage

    loadForecast(lat, lon, controller.signal) //Daten laden
      .then((data) => { //Daten Laden geklappt:
        if (controller.signal.aborted) return //Anfrage abgebrochen? --> Ergebnis Ignorieren
        setResult({ requestId, data, error: null }) // Daten mit Auftragsnummer speichern
      })
      .catch((error: unknown) => { // wenn das Laden fehlgeschlagen ist:
        if (controller.signal.aborted) return // abgebrochen → Fehler ignorieren
        const message = error instanceof Error ? error.message : 'Unbekannter Fehler.' //Fehlertext holen
        setResult({ requestId, data: null, error: message }) // Fehler mit Auftragsnummer speichern
      })

    return () => controller.abort() //bei Stadtwechsel oder Verlassen der Seite Anfrage abbrechen
  }, [lat, lon, requestId]) //läuft neu, sobald sich Ort oder Auftragsnummer ändert

  //4
  if (requestId === null) { // keine Auftragsnummer = kein Ort
    return { status: 'idle', data: null, error: null, retry } // → "wartet", lädt nichts
  }
  if (result === null || result.requestId !== requestId) { // noch kein Ergebnis ODER Ergebnis gehört zu alter Anfrage
    return { status: 'loading', data: null, error: null, retry } // → "lädt noch"
  }
  if (result.data !== null) { // Ergebnis passt und enthält Daten
    return { status: 'success', data: result.data, error: null, retry } // → "fertig", Daten mitgeben
  }
  return { status: 'error', data: null, error: result.error ?? 'Unbekannter Fehler.', retry } // sonst bleibt nur: Fehler
}