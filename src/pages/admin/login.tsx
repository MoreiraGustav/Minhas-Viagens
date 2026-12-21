import { FormEvent, useState } from 'react'
import { useRouter } from 'next/router'
import { NextSeo } from 'next-seo'
import styled from 'styled-components'

import { Alert, Button, Field, Input } from '@/components/Admin/ui'
import { Wrapper as AdminWrapper } from '@/templates/Admin/Layout/styles'

const Screen = styled(AdminWrapper)`
  display: grid;
  place-items: center;
  padding: 2.4rem 1.6rem;
`

const Form = styled.form`
  width: 100%;
  max-width: 40rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 3.2rem;
  border-radius: 1.6rem;
  background: var(--admin-surface);
  border: 1px solid var(--admin-border);

  h1 {
    font-size: 2.6rem;
  }

  p {
    margin-top: 0.4rem;
    color: var(--admin-muted);
  }
`

// Aceita apenas caminhos internos do painel como destino pós-login
const safeNext = (next: unknown) =>
  typeof next === 'string' && /^\/admin(\/|$)/.test(next) ? next : '/admin'

export default function AdminLogin() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.get('email'),
          password: form.get('password')
        })
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Não foi possível entrar')

      router.replace(safeNext(router.query.next))
    } catch (err) {
      setError((err as Error).message)
      setLoading(false)
    }
  }

  return (
    <Screen>
      <NextSeo title="Entrar · Painel" noindex nofollow />

      <Form onSubmit={handleSubmit}>
        <div>
          <h1>Painel</h1>
          <p>Entre para gerenciar o Minhas Viagens.</p>
        </div>

        {error && <Alert role="alert">{error}</Alert>}

        <Field>
          E-mail
          <Input
            name="email"
            type="email"
            autoComplete="username"
            required
            autoFocus
          />
        </Field>

        <Field>
          Senha
          <Input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </Field>

        <Button type="submit" disabled={loading}>
          {loading ? 'Entrando…' : 'Entrar'}
        </Button>
      </Form>
    </Screen>
  )
}
