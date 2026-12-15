
import { useEffect, useState } from 'react'

import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from '../api/projects'

import {
  getBlogposts,
  createBlogpost,
  updateBlogpost,
  deleteBlogpost,
} from '../api/blogposts'

const settings = {
  projects: {
    title: 'Projecten beheren',
    singular: 'project',
    list: getProjects,
    create: createProject,
    update: updateProject,
    remove: deleteProject,
    dateField: 'datum',
    fields: [
      { key: 'titel', label: 'Titel', type: 'text' },
      { key: 'beschrijving', label: 'Beschrijving', type: 'textarea' },
      { key: 'categorie', label: 'Categorie', type: 'text' },
      { key: 'gitHubUrl', label: 'GitHub URL', type: 'url' },
      { key: 'datum', label: 'Datum', type: 'date' },
    ],
  },
  blogposts: {
    title: 'Blogposts beheren',
    singular: 'blogpost',
    list: getBlogposts,
    create: createBlogpost,
    update: updateBlogpost,
    remove: deleteBlogpost,
    dateField: 'publicatiedatum',
    fields: [
      { key: 'titel', label: 'Titel', type: 'text' },
      { key: 'inhoud', label: 'Inhoud', type: 'textarea' },
      { key: 'publicatiedatum', label: 'Publicatiedatum', type: 'date' },
    ],
  },
}

function emptyForm(kind) {
  const values = {}

  for (const field of settings[kind].fields) {
    values[field.key] =
      field.type === 'date'
        ? new Date().toISOString().slice(0, 10)
        : ''
  }

  return values
}

function ResourceManager({ kind }) {
  const config = settings[kind]

  const [items, setItems] = useState([])
  const [form, setForm] = useState(() => emptyForm(kind))
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    config.list()
      .then(data => {
        if (active) setItems(data)
      })
      .catch(() => {
        if (active) setError('Gegevens laden is niet gelukt.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [config])

  async function refreshItems() {
    const data = await config.list()
    setItems(data)
  }

  function resetForm() {
    setForm(emptyForm(kind))
    setEditingId(null)
  }

  function editItem(item) {
    const values = {}

    for (const field of config.fields) {
      const value = item[field.key] ?? ''

      values[field.key] =
        field.type === 'date'
          ? String(value).slice(0, 10)
          : value
    }

    setForm(values)
    setEditingId(item.id)
    setError('')
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')

    const data = {
      ...form,
      [config.dateField]: `${form[config.dateField]}T12:00:00`,
    }

    try {
      if (editingId === null) {
        await config.create(data)
        setMessage('Nieuw item is toegevoegd.')
      } else {
        await config.update(editingId, data)
        setMessage('Item is bijgewerkt.')
      }

      await refreshItems()
      resetForm()
    } catch (err) {
      setError(err.message || 'Opslaan is niet gelukt.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Weet je zeker dat je "${item.titel}" wilt verwijderen?`
    )

    if (!confirmed) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      await config.remove(item.id)
      await refreshItems()

      if (editingId === item.id) {
        resetForm()
      }

      setMessage('Item is verwijderd.')
    } catch (err) {
      setError(err.message || 'Verwijderen is niet gelukt.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <h2>{config.title}</h2>

      <h3>
        {editingId === null
          ? `Nieuw ${config.singular} toevoegen`
          : `${config.singular} met ID ${editingId} wijzigen`}
      </h3>

      <form onSubmit={handleSubmit}>
        {config.fields.map(field => (
          <div key={field.key}>
            <label htmlFor={`${kind}-${field.key}`}>
              {field.label}
            </label>
            <br />

            {field.type === 'textarea' ? (
              <textarea
                id={`${kind}-${field.key}`}
                value={form[field.key]}
                onChange={event => {
                  setForm({
                    ...form,
                    [field.key]: event.target.value,
                  })
                }}
                required
              />
            ) : (
              <input
                id={`${kind}-${field.key}`}
                type={field.type}
                value={form[field.key]}
                onChange={event => {
                  setForm({
                    ...form,
                    [field.key]: event.target.value,
                  })
                }}
                required
              />
            )}
          </div>
        ))}

        <button type="submit" disabled={busy}>
          {busy
            ? 'Bezig...'
            : editingId === null
              ? 'Toevoegen'
              : 'Wijzigingen opslaan'}
        </button>

        {editingId !== null && (
          <button type="button" onClick={resetForm}>
            Annuleren
          </button>
        )}
      </form>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <h3>Bestaande items</h3>

      {loading ? (
        <p>Gegevens laden...</p>
      ) : items.length === 0 ? (
        <p>Er zijn nog geen items.</p>
      ) : (
        <ul>
          {items.map(item => (
            <li key={item.id}>
              <strong>{item.titel}</strong>
              {' — ID: '}{item.id}{' '}

              <button
                type="button"
                disabled={busy}
                onClick={() => editItem(item)}
              >
                Wijzigen
              </button>

              {' '}

              <button
                type="button"
                disabled={busy}
                onClick={() => handleDelete(item)}
              >
                Verwijderen
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function ManageContent() {
  return (
    <section>
      <h1>Beheeromgeving</h1>
      <p>Hier kunnen Editor en Admin de inhoud beheren.</p>

      <ResourceManager kind="projects" />

      <hr />

      <ResourceManager kind="blogposts" />
    </section>
  )
}
