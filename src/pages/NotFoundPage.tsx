import { ArrowLeft } from 'lucide-react'
import { Button } from '@astryxdesign/core/Button'
import { Center } from '@astryxdesign/core/Center'
import { HStack } from '@astryxdesign/core/HStack'
import { Heading } from '@astryxdesign/core/Heading'
import { Icon } from '@astryxdesign/core/Icon'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useRouter } from '../lib/router'
import { projects } from '../projects/registry'

export function NotFoundPage() {
  useDocumentTitle('Page not found | IITM BS Project Score Calculator')
  const { pathname } = useRouter()
  return (
    <Center paddingBlock={10} width="100%">
      <VStack gap={3} maxWidth={560} align="center">
        <Text type="label" color="accent">404</Text>
        <Heading level={1} type="display-2">Page not found</Heading>
        <Text color="secondary" justify="center">
          There is no calculator at <Text type="code">{pathname}</Text>. Choose a project calculator or return home.
        </Text>
        <HStack gap={2} wrap="wrap" justify="center">
          <Button label="Go home" href="/" variant="primary" icon={<Icon icon={ArrowLeft} size="sm" />} />
          {projects.map((project) => (
            <Button key={project.id} label={project.name} href={project.path} variant="secondary" />
          ))}
        </HStack>
      </VStack>
    </Center>
  )
}
