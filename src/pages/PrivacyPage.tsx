import { Heading } from '@astryxdesign/core/Heading'
import { Link } from '@astryxdesign/core/Link'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { LegalDocument } from '../components/LegalDocument'

export function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      description="How the independently developed IITM BS Project Score Calculator handles your inputs and what happens when you visit the site."
    >
      <VStack gap={2}>
        <Heading level={2}>What stays in your browser</Heading>
        <Text as="p">The calculators run on your device. The app uses your browser’s local storage to remember your marks, eligibility selections, and light or dark theme. It does not require an account or send calculator inputs or results to a server.</Text>
        <Text as="p">Use Reset in each calculator to restore its default inputs. To remove saved inputs and the theme preference from this browser profile, clear the site data for this address in your browser settings.</Text>
      </VStack>
      <VStack gap={2}>
        <Heading level={2}>What the hosting provider receives</Heading>
        <Text as="p">
          Loading the site sends normal web requests to the hosting provider. The provider may process request information such as your IP address, requested URLs, browser details, and timestamps to deliver, operate, and secure the site. See the{' '}
          <Link href="https://vercel.com/legal/privacy-notice" isExternalLink>Vercel Privacy Notice</Link>
          {' '}or, if you are using a copy hosted on Netlify, the{' '}
          <Link href="https://www.netlify.com/privacy/" isExternalLink>Netlify Privacy Statement</Link>.
        </Text>
      </VStack>
      <VStack gap={2}>
        <Heading level={2}>Analytics</Heading>
        <Text as="p">The calculator app includes no analytics scripts or tracking integrations. That does not rule out request logging or other processing by the hosting provider.</Text>
      </VStack>
      <VStack gap={2}>
        <Heading level={2}>Copying, printing, and external links</Heading>
        <Text as="p">Copy uses your device’s clipboard, and Print opens your browser’s print dialog. If you share the results or follow an external link, the recipient or external site handles any information you provide under its own practices.</Text>
      </VStack>
    </LegalDocument>
  )
}
