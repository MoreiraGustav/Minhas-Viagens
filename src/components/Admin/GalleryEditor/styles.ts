import styled, { css } from 'styled-components'

export const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1.2rem;
`

const tile = css`
  position: relative;
  aspect-ratio: 4 / 3;
  border-radius: 0.8rem;
  overflow: hidden;
`

export const Item = styled.div<{ $uploading?: boolean }>`
  ${tile}
  background: var(--admin-border);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    opacity: ${({ $uploading }) => ($uploading ? 0.4 : 1)};
  }
`

export const Cover = styled.span`
  position: absolute;
  top: 0.8rem;
  left: 0.8rem;
  padding: 0.2rem 0.8rem;
  border-radius: 99rem;
  background: var(--highlight);
  font-size: 1.2rem;
  font-weight: 700;
`

export const ItemActions = styled.div`
  position: absolute;
  right: 0.6rem;
  bottom: 0.6rem;
  display: flex;
  gap: 0.4rem;

  button {
    width: 3rem;
    height: 3rem;
    border: none;
    border-radius: 0.6rem;
    background: rgba(3, 5, 24, 0.85);
    color: var(--white);
    font-size: 1.4rem;
    cursor: pointer;

    &:hover:not(:disabled) {
      background: var(--highlight);
    }

    &:disabled {
      opacity: 0.35;
      cursor: default;
    }
  }
`

export const Progress = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 1.4rem;
  font-weight: 600;
`

export const DropZone = styled.button<{ $active: boolean }>`
  ${tile}
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  border: 2px dashed
    ${({ $active }) =>
      $active ? 'var(--highlight)' : 'var(--admin-border-strong)'};
  background: ${({ $active }) =>
    $active ? 'rgba(226, 14, 141, 0.08)' : 'transparent'};
  color: var(--white);
  font: inherit;
  cursor: pointer;

  span {
    color: var(--admin-muted);
    font-size: 1.3rem;
  }

  &:hover {
    border-color: var(--highlight);
  }
`
