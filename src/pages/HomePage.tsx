import { ArrowRight, BarChart3, BrainCircuit, Check, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { HStack } from '@astryxdesign/core/HStack'
import { Heading } from '@astryxdesign/core/Heading'
import { Icon } from '@astryxdesign/core/Icon'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { PageHeader, ResponsiveGrid } from '../components/ui'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { projects } from '../projects/registry'

const projectIcons = {
  mlp: BarChart3,
  'dl-genai': BrainCircuit,
} as const

export function HomePage() {
  useDocumentTitle('IITM BS Project Score Calculator')
  return (
    <VStack gap={8} width="100%">
      <PageHeader
        title="IITM BS Project Score Calculator"
        description="Calculate project marks, estimate grades, and check published passing requirements for IIT Madras BS project courses. Everything runs locally in your browser."
      />

      <VStack gap={4}>
        <VStack gap={1}>
          <Heading level={2}>Choose a calculator</Heading>
          <Text color="secondary">Pick the project course you want to evaluate.</Text>
        </VStack>
        <ResponsiveGrid minWidth={300} maxColumns={2} breakpoint={680} gap={4}>
          {projects.map((project) => {
            const ProjectIcon = projectIcons[project.id]
            return (
              <Card key={project.id} padding={5} elevation="low" width="100%">
                <VStack gap={4} height="100%" justify="between">
                  <VStack gap={4}>
                    <HStack gap={2} align="center">
                      <Icon icon={ProjectIcon} size="lg" color="accent" />
                      <VStack gap={0.5}>
                        <Heading level={3}>{project.name}</Heading>
                        <Text type="supporting">{project.fullName}, {project.term}</Text>
                      </VStack>
                    </HStack>
                    <Text textWrap="pretty">{project.shortDescription}</Text>
                    <VStack gap={1}>
                      {project.details.map((detail) => (
                        <HStack key={detail} gap={1.5} align="center">
                          <Icon icon={Check} size="sm" color="success" />
                          <Text type="supporting">{detail}</Text>
                        </HStack>
                      ))}
                    </VStack>
                  </VStack>
                  <Button
                    label={`Open ${project.name} calculator`}
                    href={project.path}
                    variant="primary"
                    width="100%"
                    endContent={<Icon icon={ArrowRight} size="sm" />}
                  />
                </VStack>
              </Card>
            )
          })}
        </ResponsiveGrid>
      </VStack>

      <Card variant="muted" padding={5} width="100%">
        <VStack gap={3}>
          <Heading level={2}>Built for quick what-if checks</Heading>
          <ResponsiveGrid minWidth={220} maxColumns={3} breakpoint={620} gap={4}>
            <HStack gap={2} align="start">
              <Icon icon={ShieldCheck} size="md" color="secondary" />
              <VStack gap={0.5}>
                <Text weight="semibold">Passing stays separate</Text>
                <Text type="supporting" textWrap="pretty">Eligibility and viva requirements are checked apart from the letter grade.</Text>
              </VStack>
            </HStack>
            <HStack gap={2} align="start">
              <Icon icon={LockKeyhole} size="md" color="secondary" />
              <VStack gap={0.5}>
                <Text weight="semibold">Local and private</Text>
                <Text type="supporting" textWrap="pretty">Inputs stay in this browser. No account, server, analytics, or external API.</Text>
              </VStack>
            </HStack>
            <HStack gap={2} align="start">
              <Icon icon={BarChart3} size="md" color="secondary" />
              <VStack gap={0.5}>
                <Text weight="semibold">Rules are documented</Text>
                <Text type="supporting" textWrap="pretty">Each calculator lists its published sources, formulas, and limits.</Text>
              </VStack>
            </HStack>
          </ResponsiveGrid>
        </VStack>
      </Card>
    </VStack>
  )
}
