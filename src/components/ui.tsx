import type { ReactNode } from 'react'
import { AlertCircle, Check, Clock3, TriangleAlert, type LucideIcon } from 'lucide-react'
import { Badge } from '@astryxdesign/core/Badge'
import { Card } from '@astryxdesign/core/Card'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { Grid } from '@astryxdesign/core/Grid'
import { HStack } from '@astryxdesign/core/HStack'
import { Heading } from '@astryxdesign/core/Heading'
import { Icon } from '@astryxdesign/core/Icon'
import { Text } from '@astryxdesign/core/Text'
import { TextArea } from '@astryxdesign/core/TextArea'
import { TextInput } from '@astryxdesign/core/TextInput'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { VStack } from '@astryxdesign/core/VStack'
import type { Status, Validation } from '../types'

export type BadgeStatus = Status | 'discretion'

const statusConfig: Record<BadgeStatus, { variant: 'success' | 'error' | 'warning'; icon: LucideIcon; label: string }> = {
  met: { variant: 'success', icon: Check, label: 'Met' },
  unmet: { variant: 'error', icon: AlertCircle, label: 'Not met' },
  pending: { variant: 'warning', icon: Clock3, label: 'Pending' },
  discretion: { variant: 'warning', icon: TriangleAlert, label: 'Viva Policy discretion' },
}

export function StatusBadge({ status, label }: { status: BadgeStatus; label?: ReactNode }) {
  const config = statusConfig[status]
  return <Badge variant={config.variant} label={label ?? config.label} icon={<Icon icon={config.icon} size="xsm" />} />
}

export function PageHeader({ title, description, actions }: {
  title: string
  description: string
  actions?: ReactNode
}) {
  return (
    <HStack justify="between" align="end" wrap="wrap" gap={4} width="100%">
      <VStack gap={1.5} maxWidth={660}>
        <Heading level={1} type="display-2" textWrap="balance">{title}</Heading>
        <Text type="large" color="secondary" textWrap="pretty">{description}</Text>
      </VStack>
      {actions}
    </HStack>
  )
}

export function SectionCard({ id, title, description, icon: IconComponent, aside, children, variant = 'default' }: {
  id?: string
  title: string
  description?: string
  icon?: LucideIcon
  aside?: ReactNode
  children: ReactNode
  variant?: 'default' | 'muted'
}) {
  return (
    <Card id={id} padding={4} width="100%" variant={variant}>
      <VStack gap={3} width="100%">
        <HStack gap={2} align="start" width="100%">
          {IconComponent && <Icon icon={IconComponent} size="md" color="secondary" />}
          <VStack gap={0.5} width="100%">
            <HStack justify="between" align="start" gap={2} wrap="wrap" width="100%">
              <Heading level={2}>{title}</Heading>
              {aside}
            </HStack>
            {description && <Text type="supporting" textWrap="pretty">{description}</Text>}
          </VStack>
        </HStack>
        {children}
      </VStack>
    </Card>
  )
}

export function NumberField({ label, raw, onChange, validation, description, placeholder, inputMode = 'decimal', isOptional, isReadOnly, status }: {
  label: string
  raw: string
  onChange: (value: string) => void
  validation?: Validation
  description?: string
  placeholder?: string
  inputMode?: 'decimal' | 'numeric' | 'text'
  isOptional?: boolean
  isReadOnly?: boolean
  status?: { type: 'error' | 'warning' | 'success'; message?: string }
}) {
  const errorStatus = validation?.kind === 'invalid' ? { type: 'error' as const, message: validation.message } : undefined
  const resolvedStatus = status ?? errorStatus
  return (
    <TextInput
      label={label}
      value={raw}
      onChange={onChange}
      description={description}
      placeholder={placeholder}
      inputMode={inputMode}
      isOptional={isOptional}
      isReadOnly={isReadOnly}
      status={resolvedStatus}
      width="100%"
      autoComplete="off"
      hasSpellCheck={false}
    />
  )
}

export function BreakdownRow({ label, value, hint, strong }: { label: string; value: ReactNode; hint?: string; strong?: boolean }) {
  return (
    <HStack justify="between" align="center" gap={3} width="100%">
      <HStack gap={1} align="center">
        <Text type={strong ? 'body' : 'supporting'} weight={strong ? 'semibold' : undefined}>{label}</Text>
        {hint && <Text type="supporting" color="secondary">{hint}</Text>}
      </HStack>
      <Text type={strong ? 'body' : 'supporting'} weight={strong ? 'bold' : 'semibold'} hasTabularNumbers>{value}</Text>
    </HStack>
  )
}

type GridGap = 0 | 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 | 10

export function ResponsiveGrid({ children, minWidth = 190, maxColumns = 2, breakpoint = 560, gap = 3, align }: {
  children: ReactNode
  minWidth?: number
  maxColumns?: number
  breakpoint?: number
  gap?: GridGap
  align?: 'start' | 'center' | 'end' | 'stretch'
}) {
  const isWide = useMediaQuery(`(min-width: ${breakpoint}px)`)
  return (
    <Grid columns={isWide ? { minWidth, max: maxColumns } : 1} gap={gap} align={align} width="100%">
      {children}
    </Grid>
  )
}


export function CopyFallbackDialog({ isOpen, onOpenChange, summary }: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  summary: string
}) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} width={560} padding={5}>
      <VStack gap={3} width="100%">
        <DialogHeader title="Copy score summary" onOpenChange={onOpenChange} hasDivider />
        <Text type="supporting">Clipboard access is unavailable in this browser. Select and copy the summary below.</Text>
        <TextArea
          label="Score summary text"
          value={summary}
          rows={12}
          isReadOnly
          hasSpellCheck={false}
          width="100%"
          onFocus={(event) => event.currentTarget.select()}
        />
      </VStack>
    </Dialog>
  )
}
