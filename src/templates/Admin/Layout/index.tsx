import Link from 'next/link'
import { useRouter } from 'next/router'
import { NextSeo } from 'next-seo'

import { api } from '@/lib/admin/client'

import * as S from './styles'

type AdminLayoutProps = {
  title: string
  children: React.ReactNode
}

const NAV = [
  { href: '/admin', label: 'Locais', match: /^\/admin(\/places.*)?$/ },
  { href: '/admin/pages', label: 'Páginas', match: /^\/admin\/pages/ }
]

export default function AdminLayout({ title, children }: AdminLayoutProps) {
  const router = useRouter()

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => null)
    router.replace('/admin/login')
  }

  return (
    <S.Wrapper>
      <NextSeo title={`${title} · Painel`} noindex nofollow />

      <S.Header>
        <S.Brand as={Link} href="/admin">
          Minhas Viagens <span>Painel</span>
        </S.Brand>

        <S.Nav aria-label="Seções do painel">
          {NAV.map(({ href, label, match }) => (
            <Link
              key={href}
              href={href}
              aria-current={match.test(router.pathname) ? 'page' : undefined}
            >
              {label}
            </Link>
          ))}
        </S.Nav>

        <S.HeaderActions>
          <a href="/" target="_blank" rel="noreferrer">
            Ver site ↗
          </a>
          <button type="button" onClick={logout}>
            Sair
          </button>
        </S.HeaderActions>
      </S.Header>

      <S.Main>{children}</S.Main>
    </S.Wrapper>
  )
}
