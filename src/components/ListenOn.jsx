import { useLang } from '../lib/lang.js'

const services = [
  ['spotify', 'Spotify'],
  ['apple', 'Apple Music'],
  ['anghami', 'Anghami'],
]

export function ListenOn({ name, links }) {
  const { t } = useLang()
  return (
    <ul className="listen-on" aria-label={`${t.listenTo} ${name}`}>
      {services.map(([id, service]) => (
        <li key={id}>
          <a className="button quiet small" href={links[id]} target="_blank" rel="noreferrer" translate="no">
            {service}
            <span className="sr-only"> – {name} {t.newTab}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
