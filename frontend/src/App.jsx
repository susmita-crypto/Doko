import { useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './auth'

function Field({ label, name, error, hint, ...input }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} required aria-invalid={Boolean(error)} aria-describedby={`${name}-note`} {...input} />
      <p id={`${name}-note`} className={error ? 'error' : 'hint'}>{error || hint}</p>
    </div>
  )
}

function AuthForm({ title, button, onSend, check, footer, children }) {
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.target))
    const fields = check?.(form)
    if (fields) return setError({ fields })
    setBusy(true)
    setError(null)
    try {
      await onSend(form) // the page changes by itself when this succeeds
    } catch (e) {
      setError(e)
      setBusy(false)
    }
  }
  const fields = error?.fields || {}
  return (
    <main className="card">
      <h1>{title}</h1>
      <form onSubmit={submit}>
        {error?.message && !Object.keys(fields).length ? <p className="error box" role="alert">{error.message}</p> : null}
        {children(fields)}
        <button disabled={busy}>{busy ? 'Please wait…' : button}</button>
      </form>
      <p>{footer}</p>
    </main>
  )
}

function Login() {
  const { login } = useAuth()
  const location = useLocation()
  const notice = location.state?.notice
  return (
    <AuthForm title="Log in" button="Log in" onSend={login} footer={<>New here? <Link to="/register">Create an account</Link></>}>
      {(errors) => <>
        {notice ? <p className="hint box" role="status">{notice}</p> : null}
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <Field label="Password" name="password" type="password" autoComplete="current-password" error={errors.password} />
      </>}
    </AuthForm>
  )
}

function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const check = (f) => (f.password !== f.confirm ? { confirm: 'The passwords are not the same.' } : null)
  const submit = async ({ full_name, email, password }) => {
    await register({ full_name, email, password })
    navigate('/login', { replace: true, state: { notice: 'Account created. Please log in.' } })
  }
  return (
    <AuthForm title="Create an account" button="Sign up" check={check} onSend={submit}
      footer={<>Already registered? <Link to="/login">Log in</Link></>}>
      {(errors) => <>
        <Field label="Full name" name="full_name" autoComplete="name" maxLength={100} error={errors.full_name} />
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <Field label="Password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters" error={errors.password} />
        <Field label="Password again" name="confirm" type="password" autoComplete="new-password" error={errors.confirm} />
      </>}
    </AuthForm>
  )
}

function Home() {
  const { user, logout } = useAuth()
  return <main className="card"><h1>Welcome, {user.full_name}</h1><p>You are logged in as {user.email}.</p><button onClick={logout}>Log out</button></main>
}

export default function App() {
  const { user } = useAuth()
  const guest = (page) => (user ? <Navigate to="/" replace /> : page)
  return (
    <Routes>
      <Route path="/" element={user ? <Home /> : <Navigate to="/login" replace />} />
      <Route path="/login" element={guest(<Login />)} />
      <Route path="/register" element={guest(<Register />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
