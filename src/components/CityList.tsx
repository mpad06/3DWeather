import { Link } from 'react-router-dom'
import { CITIES } from '../data/cities'
import { weatherPathForCity } from '../utils/location'
import styles from './CityList.module.css'

/** A plain list of all cities. Each entry links to the weather view of that city. */
export function CityList() {
  return (
    <section className={styles.section} aria-labelledby="city-list-title">
      <h2 id="city-list-title" className={styles.title}>
        Stadt wählen
      </h2>
      <ul className={styles.list}>
        {CITIES.map((city) => (
          <li key={city.slug}>
            <Link to={weatherPathForCity(city)} className={styles.link}>
              {city.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
