import styled from 'styled-components'

// Tokens do painel ficam no wrapper para não afetar o site público
export const Wrapper = styled.div`
  --admin-surface: #0a0e28;
  --admin-border: #1d2246;
  --admin-border-strong: #2e3566;
  --admin-muted: #9aa0c3;
  --admin-success: #3ccf8e;
  --admin-warning: #f5b544;
  --admin-danger: #ff5c7a;

  min-height: 100%;
  font-size: 1.6rem;
  line-height: 1.5;

  p,
  a {
    font-size: inherit;
    line-height: inherit;
  }
`

export const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 1000;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.6rem 3.2rem;
  padding: 1.6rem 2.4rem;
  background: rgba(3, 5, 24, 0.92);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--admin-border);
`

export const Brand = styled.a`
  color: var(--white);
  font-weight: 700;
  text-decoration: none;

  span {
    margin-left: 0.6rem;
    padding: 0.2rem 0.8rem;
    border-radius: 99rem;
    background: var(--highlight);
    font-size: 1.2rem;
    vertical-align: middle;
  }
`

export const Nav = styled.nav`
  display: flex;
  gap: 0.4rem;

  a {
    padding: 0.6rem 1.2rem;
    border-radius: 0.8rem;
    color: var(--admin-muted);
    text-decoration: none;

    &:hover {
      color: var(--white);
    }

    &[aria-current='page'] {
      background: var(--admin-surface);
      color: var(--white);
    }
  }
`

export const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;
  margin-left: auto;

  a,
  button {
    background: none;
    border: none;
    color: var(--admin-muted);
    font: inherit;
    text-decoration: none;
    cursor: pointer;

    &:hover {
      color: var(--white);
    }
  }
`

export const Main = styled.main`
  max-width: 112rem;
  margin: 0 auto;
  padding: 3.2rem 2.4rem 6.4rem;

  @media (max-width: 600px) {
    padding: 2.4rem 1.6rem 4.8rem;
  }
`
