import { useState, type ReactNode } from 'react'
import { BarChart3, BookOpen, BrainCircuit, Calculator, House, Moon, Sun } from 'lucide-react'
import { AppShell } from '@astryxdesign/core/AppShell'
import { Center } from '@astryxdesign/core/Center'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { Divider } from '@astryxdesign/core/Divider'
import { HStack } from '@astryxdesign/core/HStack'
import { Icon } from '@astryxdesign/core/Icon'
import { IconButton } from '@astryxdesign/core/IconButton'
import { Link } from '@astryxdesign/core/Link'
import { Text } from '@astryxdesign/core/Text'
import { TopNav, TopNavHeading, TopNavItem } from '@astryxdesign/core/TopNav'
import { VStack } from '@astryxdesign/core/VStack'
import { estimateDisclaimer, independence } from '../lib/format'
import { useRouter } from '../lib/router'
import { projects } from '../projects/registry'

const navIcons = {
  mlp: BarChart3,
  'dl-genai': BrainCircuit,
} as const

export function SiteShell({ theme, toggleTheme, children }: { theme: 'light' | 'dark'; toggleTheme: () => void; children: ReactNode }) {
  const { pathname } = useRouter()
  const [aboutOpen, setAboutOpen] = useState(false)

  return (
    <>
      <AppShell
        className="site-shell"
        height="auto"
        contentPadding={4}
        topNav={(
          <TopNav
            label="Primary navigation"
            className="app-no-print"
            heading={(
              <TopNavHeading
                logo={<Icon icon={Calculator} size="md" color="accent" />}
                superheading="IITM BS"
                heading="Project Score Calculator"
                headingHref="/"
                logoLabel="Project Score Calculator home"
              />
            )}
            startContent={(
              <>
                <TopNavItem label="Home" href="/" isSelected={pathname === '/'} icon={<Icon icon={House} size="sm" />} />
                {projects.map((project) => (
                  <TopNavItem
                    key={project.id}
                    label={project.name}
                    href={project.path}
                    isSelected={pathname === project.path}
                    icon={<Icon icon={navIcons[project.id]} size="sm" />}
                  />
                ))}
              </>
            )}
            endContent={(
              <HStack gap={1} align="center">
                <IconButton
                  label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                  tooltip={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                  variant="ghost"
                  icon={<Icon icon={theme === 'light' ? Moon : Sun} size="md" />}
                  onClick={toggleTheme}
                />
                <IconButton label="About this calculator" tooltip="About" variant="ghost" icon={<Icon icon={BookOpen} size="md" />} onClick={() => setAboutOpen(true)} />
              </HStack>
            )}
          />
        )}
      >
        <Center axis="horizontal" width="100%">
          <VStack width="100%" maxWidth={1200} gap={6} paddingBlock={4}>
            {children}
            <VStack as="footer" gap={3} width="100%" paddingBlockStart={4} className="app-no-print">
              <Divider />
              <HStack justify="between" align="start" gap={4} wrap="wrap" width="100%">
                <VStack gap={1} maxWidth={600}>
                  <Text weight="semibold">IITM BS Project Score Calculator</Text>
                  <Text type="supporting" textWrap="pretty">{independence}</Text>
                  <Text type="supporting" textWrap="pretty">{estimateDisclaimer}</Text>
                </VStack>
                <VStack gap={1.5}>
                  <Text type="supporting" weight="semibold">Calculators</Text>
                  <Link href="/" type="supporting">Home</Link>
                  {projects.map((project) => <Link key={project.id} href={project.path} type="supporting">{project.name}</Link>)}
                </VStack>
              </HStack>
              <Divider />
              <HStack justify="between" align="center" gap={2} wrap="wrap" width="100%">
                <Text type="supporting">Developed by Mustafa Nadim (24F3002017), IIT Madras BS student.</Text>
                <HStack gap={3} align="center" wrap="wrap">
                  <Link href="https://github.com/24f3002017" isExternalLink type="supporting">GitHub profile</Link>
                  <Text type="supporting" color="secondary">© 2026 IITM BS Project Score Calculator</Text>
                </HStack>
              </HStack>
              <HStack as="nav" aria-label="Legal" gap={3} wrap="wrap">
                <Link href="/privacy" type="supporting" aria-current={pathname === '/privacy' ? 'page' : undefined}>Privacy Policy</Link>
                <Link href="/terms" type="supporting" aria-current={pathname === '/terms' ? 'page' : undefined}>Terms and Conditions</Link>
              </HStack>
            </VStack>
          </VStack>
        </Center>
      </AppShell>
      <Dialog isOpen={aboutOpen} onOpenChange={setAboutOpen} width={540} padding={5}>
        <VStack gap={3}>
          <DialogHeader title="About this calculator" onOpenChange={setAboutOpen} hasDivider />
          <Text>
            IITM BS Project Score Calculator is a student-made tool for estimating marks and checking published passing rules for IIT Madras BS project courses.
          </Text>
          <Text>Use the Kaggle scores published for your competition. Each calculator includes its scoring methodology and the dates for any historical rules it references.</Text>
          <Text type="supporting">
            Developed by Mustafa Nadim (24F3002017), IIT Madras BS student. <Link href="https://github.com/24f3002017" isExternalLink>GitHub profile</Link>
          </Text>
          <Divider />
          <Text type="supporting">{independence}</Text>
          <Text type="supporting">{estimateDisclaimer}</Text>
          <Text type="supporting">Inputs for each calculator are saved in this browser. All calculations run on your device.</Text>
        </VStack>
      </Dialog>
    </>
  )
}
