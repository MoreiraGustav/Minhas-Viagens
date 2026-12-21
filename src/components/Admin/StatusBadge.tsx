import styled from 'styled-components'

import { PublishStatus } from '@/lib/admin/types'

const LABELS: Record<PublishStatus, string> = {
  published: 'Publicado',
  changed: 'Alterações não publicadas',
  draft: 'Rascunho'
}

const COLORS: Record<PublishStatus, string> = {
  published: 'var(--admin-success)',
  changed: 'var(--admin-warning)',
  draft: 'var(--admin-muted)'
}

const Badge = styled.span<{ $status: PublishStatus }>`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 1.3rem;
  white-space: nowrap;
  color: ${({ $status }) => COLORS[$status]};

  &::before {
    content: '';
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 50%;
    background: currentColor;
  }
`

const StatusBadge = ({ status }: { status: PublishStatus }) => (
  <Badge $status={status}>{LABELS[status]}</Badge>
)

export default StatusBadge
