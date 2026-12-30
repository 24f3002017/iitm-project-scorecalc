import { Heading } from '@astryxdesign/core/Heading'
import { Link } from '@astryxdesign/core/Link'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { LegalDocument } from '../components/LegalDocument'
import { independence } from '../lib/format'

export function TermsPage() {
  return (
    <LegalDocument
      title="Terms and Conditions"
      description="Use the calculator to plan and explore scenarios. Estimated scores are not official academic results."
    >
      <VStack gap={2}>
        <Heading level={2}>Independent student project</Heading>
        <Text as="p">{independence}</Text>
      </VStack>
      <VStack gap={2}>
        <Heading level={2}>How to use the estimates</Heading>
        <Text as="p">Scores, grade projections, and eligibility checks are for information and planning. They depend on the values you enter and the rules described in each calculator’s methodology. Check the official guidelines for your course and term before making academic decisions.</Text>
      </VStack>
      <VStack gap={2}>
        <Heading level={2}>Official results and decisions</Heading>
        <Text as="p">The calculator does not submit marks or determine your official grade, viva outcome, or project eligibility. If an estimate differs from your published result or the course team’s decision, rely on the official result or decision.</Text>
      </VStack>
      <VStack gap={2}>
        <Heading level={2}>Privacy</Heading>
        <Text as="p">See the <Link href="/privacy">Privacy Policy</Link> for how calculator inputs are saved and how hosting requests are handled.</Text>
      </VStack>
    </LegalDocument>
  )
}
