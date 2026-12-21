// Peças visuais compartilhadas pelas telas do painel
import styled, { css } from 'styled-components'

export const Card = styled.section`
  background: var(--admin-surface);
  border: 1px solid var(--admin-border);
  border-radius: 1.2rem;
  padding: 2.4rem;
`

export const PageHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.6rem;
  margin-bottom: 2.4rem;

  h1 {
    font-size: 2.8rem;
  }
`

type ButtonProps = { $variant?: 'primary' | 'secondary' | 'danger' | 'ghost' }

const buttonStyles = css<ButtonProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  min-height: 4rem;
  padding: 0 1.6rem;
  border-radius: 0.8rem;
  border: 1px solid transparent;
  font: inherit;
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background 0.2s,
    border-color 0.2s,
    color 0.2s;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid var(--highlight);
    outline-offset: 2px;
  }

  ${({ $variant = 'primary' }) =>
    ({
      primary: css`
        background: var(--highlight);
        color: #fff;
        &:hover:not(:disabled) {
          background: #c40b7a;
        }
      `,
      secondary: css`
        background: transparent;
        border-color: var(--admin-border-strong);
        color: var(--white);
        &:hover:not(:disabled) {
          border-color: var(--white);
        }
      `,
      danger: css`
        background: transparent;
        border-color: var(--admin-danger);
        color: var(--admin-danger);
        &:hover:not(:disabled) {
          background: var(--admin-danger);
          color: #fff;
        }
      `,
      ghost: css`
        background: transparent;
        color: var(--admin-muted);
        min-height: 3.2rem;
        padding: 0 0.8rem;
        &:hover:not(:disabled) {
          color: var(--white);
        }
      `
    })[$variant]}
`

export const Button = styled.button<ButtonProps>`
  ${buttonStyles}
`

export const ButtonLink = styled.a<ButtonProps>`
  ${buttonStyles}
`

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  font-size: 1.4rem;
  font-weight: 600;
  color: var(--admin-muted);

  small {
    font-weight: 400;
  }
`

const inputStyles = css`
  width: 100%;
  min-height: 4.4rem;
  padding: 1rem 1.2rem;
  border-radius: 0.8rem;
  border: 1px solid var(--admin-border-strong);
  background: var(--background);
  color: var(--white);
  font: inherit;
  font-size: 1.6rem;
  font-weight: 400;

  &:focus {
    outline: none;
    border-color: var(--highlight);
  }

  &[aria-invalid='true'] {
    border-color: var(--admin-danger);
  }
`

export const Input = styled.input`
  ${inputStyles}
`

export const TextArea = styled.textarea`
  ${inputStyles}
  min-height: 28rem;
  resize: vertical;
  line-height: 1.6;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 1.5rem;
`

export const Grid = styled.div<{ $columns?: number }>`
  display: grid;
  gap: 2rem;
  grid-template-columns: repeat(
    ${({ $columns = 2 }) => $columns},
    minmax(0, 1fr)
  );

  @media (max-width: 720px) {
    grid-template-columns: minmax(0, 1fr);
  }
`

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2.4rem;
`

export const Alert = styled.div<{ $tone?: 'error' | 'warning' | 'success' }>`
  padding: 1.2rem 1.6rem;
  border-radius: 0.8rem;
  font-size: 1.5rem;
  line-height: 1.5;
  ${({ $tone = 'error' }) => {
    const color = {
      error: 'var(--admin-danger)',
      warning: 'var(--admin-warning)',
      success: 'var(--admin-success)'
    }[$tone]
    return css`
      border: 1px solid ${color};
      color: ${color};
      background: color-mix(in srgb, ${color} 10%, transparent);
    `
  }}
`

export const Muted = styled.p`
  color: var(--admin-muted);
  font-size: 1.5rem;
`

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1.2rem;
  justify-content: flex-end;
`
