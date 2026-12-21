import styled from 'styled-components'

export const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`

export const Top = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`

export const Label = styled.label`
  font-size: 1.4rem;
  font-weight: 600;
  color: var(--admin-muted);
`

export const Tabs = styled.div`
  display: flex;
  gap: 0.4rem;

  button {
    padding: 0.4rem 1rem;
    border: none;
    border-radius: 0.6rem;
    background: none;
    color: var(--admin-muted);
    font: inherit;
    font-size: 1.3rem;
    cursor: pointer;

    &[aria-selected='true'] {
      background: var(--admin-border);
      color: var(--white);
    }
  }
`

export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;

  button {
    min-width: 3.6rem;
    height: 3.2rem;
    padding: 0 1rem;
    border: 1px solid var(--admin-border-strong);
    border-radius: 0.6rem;
    background: var(--background);
    color: var(--white);
    font: inherit;
    font-size: 1.3rem;
    font-weight: 700;
    cursor: pointer;

    &:hover {
      border-color: var(--highlight);
    }
  }
`

export const Help = styled.p`
  color: var(--admin-muted);
  font-size: 1.3rem !important;

  code {
    padding: 0.1rem 0.4rem;
    border-radius: 0.4rem;
    background: var(--admin-border);
    font-size: 1.2rem;
  }
`

export const Preview = styled.div`
  min-height: 28rem;
  padding: 1.6rem 2rem;
  border: 1px solid var(--admin-border-strong);
  border-radius: 0.8rem;
  background: var(--background);

  > * + * {
    margin-top: 1.2rem;
  }

  h1,
  h2,
  h3 {
    line-height: 1.2;
  }

  ul,
  ol {
    padding-left: 2.4rem;
  }

  blockquote {
    padding-left: 1.6rem;
    border-left: 3px solid var(--highlight);
    color: var(--admin-muted);
  }

  .empty {
    color: var(--admin-muted);
  }
`
