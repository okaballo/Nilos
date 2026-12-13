import { useState } from 'react'
import { email } from '../content/site.js'
import { useLang } from '../lib/lang.js'
import { invalidFields } from '../lib/validate.js'

const fields = [
  { name: 'fullName', autoComplete: 'name' },
  { name: 'artName', autoComplete: 'off', spellCheck: false },
  { name: 'email', type: 'email', autoComplete: 'email', spellCheck: false, dir: 'ltr' },
  { name: 'link', type: 'url', autoComplete: 'off', spellCheck: false, dir: 'ltr' },
]

export function ArtistForm() {
  const { t } = useLang()
  const [bad, setBad] = useState([])
  const [checked, setChecked] = useState(false)

  const onSubmit = (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const found = invalidFields(Object.fromEntries(new FormData(form)))
    setBad(found)
    setChecked(!found.length)
    if (found.length) form.elements[found[0]].focus()
    // TODO: send the details to the Nilos email (Web3Forms), then replace the preview message below
    // with a real success and a real failure message.
  }
  const onInput = (e) => {
    setChecked(false)
    if (bad.includes(e.target.name)) setBad(bad.filter((name) => name !== e.target.name))
  }

  return (
    <div className="wrap submit">
      <div className="section-head">
        <h2 id="submit-title">{t.formTitle}</h2>
        <p>{t.formIntro}</p>
      </div>
      <form noValidate onSubmit={onSubmit} onInput={onInput}>
        {fields.map(({ name, ...input }) => {
          const wrong = bad.includes(name)
          return (
            <div className="field" key={name}>
              <label htmlFor={name}>{t[name]}</label>
              <input
                id={name}
                name={name}
                required
                placeholder={t[`${name}Hint`]}
                aria-invalid={wrong}
                aria-describedby={wrong ? `${name}-error` : undefined}
                {...input}
              />
              {wrong && <p className="error" id={`${name}-error`}>{t.errors[name]}</p>}
            </div>
          )
        })}
        <button className="button" type="submit">{t.send}</button>
        <div className="form-note" role="status">
          {checked && (
            <p>
              <strong>{t.previewTitle}</strong> {t.previewBody}{' '}
              <a className="link" href={`mailto:${email}`} dir="ltr">{email}</a>
            </p>
          )}
        </div>
      </form>
    </div>
  )
}
