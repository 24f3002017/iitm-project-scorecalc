import { useEffect, useRef, type ReactNode } from 'react'
import { Heading } from '@astryxdesign/core/Heading'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function LegalDocument({ title, description, children }: {
  title: string
  description: string
  children: ReactNode
}) {
  useDocumentTitle(`${title} | IITM BS Project Score Calculator`)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])

  return (
    <VStack as="article" aria-labelledby="legal-title" gap={5} width="100%" maxWidth="52ch">
      <VStack as="header" gap={2}>
        <Heading ref={heading} id="legal-title" tabIndex={-1} level={1} type="display-2">{title}</Heading>
        <Text as="p" color="secondary">{description}</Text>
      </VStack>
      {children}
    </VStack>
  )
}
