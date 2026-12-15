
import { useEffect, useState } from 'react'
import {
  Link,
  Routes,
  Route,
  useParams,
  useNavigate,
  useLocation,
} from 'react-router-dom'

import { getProjects, getProjectById } from './api/projects'
import { getBlogposts, getBlogpostById } from './api/blogposts'

import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
} from './api/auth'

import ManageContent from './components/ManageContent'

function Home() {
  return (
    <section>
      <h1>Mijn Portfolio</h1>
      <p>Welkom op mijn portfolio website.</p>
      <p>Bekijk mijn projecten en blogposts.</p>
    </section>
  )
}

function ListPage({ kind }) {
  const isProject = kind === 'projects'
  const loader = isProject ? getProjects : getBlogposts

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    setLoading(true)
    setError('')

    loader(controller.signal)
      .then(data => setItems(data))
      .catch(err => {
        if (err.name !== 'AbortError') {
          setError('Gegevens konden niet worden geladen.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [loader])

  if (loading) return <p>Gegevens laden...</p>
  if (error) return <p role="alert">{error}</p>
  if (items.length === 0) return <p>Er zijn nog geen items.</p>

  return (
    <section>
      <h1>{isProject ? 'Mijn projecten' : 'Mijn blogposts'}</h1>

      {items.map(item => (
        <article key={item.id}>
          <h2>{item.titel}</h2>

          {isProject ? (
            <p>{item.beschrijving}</p>
          ) : (
            <p>
              Gepubliceerd:{' '}
              {new Date(item.publicatiedatum)
                .toLocaleDateString('nl-NL')}
            </p>
          )}

          <Link to={`/${kind}/${item.id}`}>
            {isProject ? 'Bekijk project' : 'Lees blogpost'}
          </Link>

          <hr />
        </article>
      ))}
    </section>
  )
}

function DetailPage({ kind }) {
  const { id } = useParams()
  const isProject = kind === 'projects'
  const loader = isProject ? getProjectById : getBlogpostById

  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    setItem(null)
    setError('')
    setLoading(true)

    loader(id, controller.signal)
      .then(data => setItem(data))
      .catch(err => {
        if (err.name === 'AbortError') return

        setError(
          err.status === 404
            ? 'Dit item bestaat niet.'
            : 'Item kon niet worden geladen.'
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [id, loader])

  if (loading) return <p>Item laden...</p>
  if (error) return <p role="alert">{error}</p>
  if (!item) return null

  return (
    <section>
      <Link to={`/${kind}`}>
        Terug naar {isProject ? 'projecten' : 'blogposts'}
      </Link>

      <h1>{item.titel}</h1>

      {isProject ? (
        <>
          <p>{item.beschrijving}</p>
          <p>Categorie: {item.categorie}</p>
          <p>
            Datum:{' '}
            {new Date(item.datum).toLocaleDateString('nl-NL')}
          </p>

          {item.gitHubUrl && (
            <a
              href={item.gitHubUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Bekijk op GitHub
            </a>
          )}
        </>
      ) : (
        <>
          <p>
            Gepubliceerd:{' '}
            {new Date(item.publicatiedatum)
              .toLocaleDateString('nl-NL')}
          </p>
          <p>{item.inhoud}</p>
        </>
      )}
    </section>
  )
}

function AuthPage({ mode, onLogin }) {
  const navigate = useNavigate()
  const location = useLocation()
  const isRegister = mode === 'register'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isRegister) {
        await registerUser(email, password)

        navigate('/login', {
          replace: true,
          state: { registered: true },
        })
      } else {
        await onLogin(email, password)
        navigate('/projects', { replace: true })
      }
    } catch (err) {
      if (err.status === 401) {
        setError('Onjuiste inloggegevens.')
      } else if (err.status === 400) {
        setError(
          'Controleer je invoer. Het account kan ook al bestaan.'
        )
      } else {
        setError('De actie is niet gelukt.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h1>{isRegister ? 'Registreren' : 'Inloggen'}</h1>

      {!isRegister && location.state?.registered && (
        <p role="status">
          Registratie gelukt! Je kunt nu inloggen.
        </p>
      )}

      {isRegister && (
        <p>Nieuwe gebruikers krijgen automatisch Gast.</p>
      )}

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor={`${mode}-email`}>E-mailadres</label>
          <br />
          <input
            id={`${mode}-email`}
            type="email"
            value={email}
            onChange={event => setEmail(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor={`${mode}-password`}>Wachtwoord</label>
          <br />
          <input
            id={`${mode}-password`}
            type="password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading
            ? 'Bezig...'
            : isRegister ? 'Registreren' : 'Inloggen'}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}
    </section>
  )
}

export default function App() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let active = true

    getCurrentUser()
      .then(currentUser => {
        if (active) setUser(currentUser)
      })
      .catch(() => {
        if (active) {
          setAuthError('Aanmeldstatus kon niet worden geladen.')
        }
      })
      .finally(() => {
        if (active) setCheckingSession(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleLogin(email, password) {
    await loginUser(email, password)

    const currentUser = await getCurrentUser()

    if (!currentUser) {
      throw new Error('Aanmeldstatus ontbreekt.')
    }

    setUser(currentUser)
    setAuthError('')
  }

  async function handleLogout() {
    try {
      await logoutUser()
      setUser(null)
      setAuthError('')
      navigate('/')
    } catch {
      setAuthError('Uitloggen is niet gelukt.')
    }
  }

  const canManage =
    user?.roles?.includes('Editor') ||
    user?.roles?.includes('Admin')

  return (
    <div>
      <header>
        <h2>Mijn Portfolio</h2>

        <nav aria-label="Hoofdnavigatie">
          <Link to="/">Home</Link>{' | '}
          <Link to="/projects">Projecten</Link>{' | '}
          <Link to="/blogposts">Blogposts</Link>

          {canManage && (
            <>
              {' | '}
              <Link to="/beheer">Beheer</Link>
            </>
          )}

          {!checkingSession && !user && (
            <>
              {' | '}
              <Link to="/login">Inloggen</Link>
              {' | '}
              <Link to="/register">Registreren</Link>
            </>
          )}
        </nav>

        {checkingSession ? (
          <p role="status">Aanmeldstatus controleren...</p>
        ) : user ? (
          <div>
            <p>
              Ingelogd als: <strong>{user.email}</strong>
            </p>

            <p>Rol: {user.roles.join(', ')}</p>

            <button type="button" onClick={handleLogout}>
              Uitloggen
            </button>
          </div>
        ) : (
          <p>Niet ingelogd</p>
        )}

        {authError && <p role="alert">{authError}</p>}
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/projects"
            element={<ListPage kind="projects" />}
          />

          <Route
            path="/projects/:id"
            element={<DetailPage kind="projects" />}
          />

          <Route
            path="/blogposts"
            element={<ListPage kind="blogposts" />}
          />

          <Route
            path="/blogposts/:id"
            element={<DetailPage kind="blogposts" />}
          />

          <Route
            path="/login"
            element={
              <AuthPage mode="login" onLogin={handleLogin} />
            }
          />

          <Route
            path="/register"
            element={<AuthPage mode="register" />}
          />

          <Route
            path="/beheer"
            element={
              checkingSession ? (
                <p>Aanmeldstatus controleren...</p>
              ) : canManage ? (
                <ManageContent />
              ) : (
                <p role="alert">
                  Geen toegang. Alleen Editor en Admin
                  mogen de inhoud beheren.
                </p>
              )
            }
          />

          <Route
            path="*"
            element={<h1>404 - Pagina niet gevonden</h1>}
          />
        </Routes>
      </main>
    </div>
  )
}
