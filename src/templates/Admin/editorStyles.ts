import styled from 'styled-components'

export const Back = styled.a`
  display: inline-block;
  margin-bottom: 1.2rem;
  color: var(--admin-muted);
  font-size: 1.4rem !important;
  text-decoration: none;

  &:hover {
    color: var(--white);
  }
`

export const HeaderInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1.6rem;
`

export const Messages = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;

  &:not(:empty) {
    margin-bottom: 2.4rem;
  }
`

export const CardTitle = styled.h2`
  margin-bottom: 1.6rem;
  font-size: 1.8rem;
`

export const Spacer = styled.div`
  height: 1.6rem;
`

// Barra de ações fixa no rodapé da tela
export const Footer = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 900;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.2rem;
  margin: 0 -2.4rem;
  padding: 1.6rem 2.4rem;
  background: rgba(3, 5, 24, 0.92);
  backdrop-filter: blur(8px);
  border-top: 1px solid var(--admin-border);

  > :last-child {
    margin-left: auto;
  }

  @media (max-width: 600px) {
    margin: 0 -1.6rem;
    padding: 1.2rem 1.6rem;
  }
`

export const FooterStart = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
`
