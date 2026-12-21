import styled from 'styled-components'

export const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`

export const SearchRow = styled.div`
  display: flex;
  gap: 0.8rem;
`

export const Results = styled.ul`
  list-style: none;
  border: 1px solid var(--admin-border-strong);
  border-radius: 0.8rem;
  overflow: hidden;

  button {
    width: 100%;
    padding: 1rem 1.2rem;
    border: none;
    background: var(--background);
    color: var(--white);
    font: inherit;
    font-size: 1.4rem;
    text-align: left;
    cursor: pointer;

    &:hover {
      background: var(--admin-border);
    }
  }

  li + li button {
    border-top: 1px solid var(--admin-border);
  }
`

export const MapBox = styled.div`
  height: 36rem;
  border-radius: 0.8rem;
  overflow: hidden;
  border: 1px solid var(--admin-border-strong);

  .leaflet-container {
    cursor: crosshair;
  }
`
