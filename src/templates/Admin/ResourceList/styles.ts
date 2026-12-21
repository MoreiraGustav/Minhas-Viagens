import styled from 'styled-components'

export const Search = styled.div`
  max-width: 40rem;
  margin-bottom: 1.6rem;
`

export const List = styled.ul`
  list-style: none;
  border: 1px solid var(--admin-border);
  border-radius: 1.2rem;
  overflow: hidden;
`

export const Row = styled.li`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 20rem 13rem auto;
  align-items: center;
  gap: 1.6rem;
  padding: 1.4rem 2rem;
  background: var(--admin-surface);

  & + & {
    border-top: 1px solid var(--admin-border);
  }

  @media (max-width: 860px) {
    grid-template-columns: minmax(0, 1fr) auto;
  }
`

export const Info = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;

  a {
    color: var(--white);
    font-weight: 600;
    text-decoration: none;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    &:hover {
      color: var(--highlight);
    }
  }

  span {
    color: var(--admin-muted);
    font-size: 1.3rem;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`

export const Date = styled.span`
  color: var(--admin-muted);
  font-size: 1.3rem;

  @media (max-width: 860px) {
    display: none;
  }
`

export const RowActions = styled.div`
  display: flex;
  justify-content: flex-end;

  @media (max-width: 860px) {
    grid-column: 1 / -1;
    justify-content: flex-start;
    margin-left: -0.8rem;
  }
`
