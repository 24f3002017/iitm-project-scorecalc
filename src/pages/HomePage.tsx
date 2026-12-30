import { ArrowRight, BarChart3, BrainCircuit } from 'lucide-react'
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
    <VStack gap={6} width="100%">
      <PageHeader
        title="IITM BS Project Score Calculator"
        description="Estimate your project marks and grade using your term’s Kaggle scores. Your inputs stay in this browser."
      />

      <VStack gap={4}>
        <Heading level={2}>Choose your project</Heading>
        <ResponsiveGrid minWidth={300} maxColumns={2} breakpoint={680} gap={4}>
          {projects.map((project) => {
            const ProjectIcon = projectIcons[project.id]
            return (
              <Card key={project.id} className={`course-card course-card-${project.id}`} padding={4} width="100%">
                <VStack gap={5} height="100%" justify="between" align="start">
                  <VStack gap={3}>
                    <HStack gap={2} align="center">
                      <Icon icon={ProjectIcon} size="lg" color="accent" />
                      <VStack gap={0.5}>
                        <Heading level={3}>{project.name}</Heading>
                        <Text color="secondary">{project.fullName}</Text>
                      </VStack>
                    </HStack>
                    <Text textWrap="pretty">{project.shortDescription}</Text>
                  </VStack>
                  <Button
                    label={`Open ${project.id === 'mlp' ? 'MLP' : 'DL & GenAI'} calculator`}
                    href={project.path}
                    variant="primary"
                    size="lg"
                    endContent={<Icon icon={ArrowRight} size="sm" />}
                  />
                </VStack>
              </Card>
            )
          })}
        </ResponsiveGrid>
      </VStack>

    </VStack>
  )
}
