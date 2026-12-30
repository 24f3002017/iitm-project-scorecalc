import { useState } from 'react'
import { AlertDialog } from '@astryxdesign/core/AlertDialog'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { HStack } from '@astryxdesign/core/HStack'
import { Link } from '@astryxdesign/core/Link'
import { useToast } from '@astryxdesign/core/Toast'
import { VStack } from '@astryxdesign/core/VStack'
import { CopyFallbackDialog, PageHeader, ResponsiveGrid } from '../components/ui'
import {
  DlBonusCard, DlEligibilityCard, DlHeaderActions, DlKaggleCard, DlMethodology, DlMilestoneCard, DlNotebookCard,
  DlReportCard, DlSummaryCard, DlVivaCard, DlVivaPolicyCard,
} from '../components/dl-genai/DlCards'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { projectResult } from '../projects/dl-genai/calculations'
import { dlConfig as d } from '../projects/dl-genai/config'
import { scoreText } from '../projects/dl-genai/format'
import { dlDefaults, dlExample, restoreDlInputs } from '../projects/dl-genai/inputs'
import type { DlInputs, UpdateDlInput } from '../projects/dl-genai/types'
import { projectById } from '../projects/registry'

type ConfirmMode = 'example' | 'reset'

export function DlPage() {
  const project = projectById('dl-genai')
  useDocumentTitle(`${project.name} Score Calculator | IITM BS Project Score Calculator`)
  const [inputs, setInputs] = useLocalStorage(project.storageKey, restoreDlInputs)
  const [confirm, setConfirm] = useState<ConfirmMode | null>(null)
  const [copyFallbackOpen, setCopyFallbackOpen] = useState(false)
  const showToast = useToast()
  const result = projectResult(inputs)
  const update: UpdateDlInput = (key, value) => setInputs((previous) => ({ ...previous, [key]: value }))
  const calculatorProps = { inputs, update, result }
  const hasInput = (Object.keys(dlDefaults) as (keyof DlInputs)[]).some((key) => inputs[key] !== dlDefaults[key])

  function loadExample() {
    if (hasInput) {
      setConfirm('example')
      return
    }
    setInputs(dlExample)
    showToast({ body: 'Hypothetical example loaded.', uniqueID: 'dl-example' })
  }

  function applyConfirm() {
    if (confirm === 'reset') {
      setInputs(dlDefaults)
      showToast({ body: 'Calculator reset.', uniqueID: 'dl-reset' })
    } else if (confirm === 'example') {
      setInputs(dlExample)
      showToast({ body: 'Hypothetical example loaded.', uniqueID: 'dl-example' })
    }
    setConfirm(null)
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(scoreText(result, inputs))
      showToast({ body: 'Score summary copied.', uniqueID: 'dl-copy' })
    } catch {
      setCopyFallbackOpen(true)
    }
  }

  const confirmTitle = confirm === 'reset' ? 'Reset the DL & GenAI calculator?' : 'Replace current inputs with the example?'
  const confirmDescription = confirm === 'reset'
    ? 'This clears your saved DL & GenAI marks and eligibility selections in this browser.'
    : 'Loading the hypothetical example will replace the values currently saved in this browser.'

  return (
    <VStack gap={6} width="100%">
      <VStack gap={3} width="100%">
        <PageHeader
          title="DL & GenAI Project Score Calculator"
          description={`For ${d.termLabel}, combine component marks into the base score, apply the capped deployment bonus, estimate your grade, and check the passing criteria and Viva Policy.`}
          actions={<DlHeaderActions hasInput={hasInput} onExample={loadExample} onReset={() => hasInput ? setConfirm('reset') : showToast({ body: 'Calculator is already at its defaults.' })} />}
        />
        {inputs.example && (
          <Banner
            status="info"
            title="Hypothetical example loaded"
            description="These values are illustrative and do not represent an actual student result."
            endContent={<Button label="Clear example" variant="ghost" size="sm" onClick={() => setConfirm('reset')} />}
          />
        )}
      </VStack>

      <ResponsiveGrid minWidth={400} maxColumns={2} breakpoint={960} gap={4} align="start">
        <VStack gap={4} width="100%">
          <DlKaggleCard {...calculatorProps} />
          <HStack justify="center" className="mobile-only-jump">
            <Link href="#score-summary" type="supporting">Jump to score summary</Link>
          </HStack>
          <DlNotebookCard {...calculatorProps} />
          <DlReportCard {...calculatorProps} />
          <DlVivaCard {...calculatorProps} />
          <DlMilestoneCard {...calculatorProps} />
          <DlBonusCard {...calculatorProps} />
        </VStack>
        <VStack gap={4} width="100%">
          <DlSummaryCard result={result} inputs={inputs} onCopy={copySummary} onPrint={() => window.print()} />
          <DlEligibilityCard {...calculatorProps} />
          <DlVivaPolicyCard result={result} />
        </VStack>
      </ResponsiveGrid>

      <DlMethodology />

      <CopyFallbackDialog
        isOpen={copyFallbackOpen}
        onOpenChange={setCopyFallbackOpen}
        summary={scoreText(result, inputs)}
      />

      <AlertDialog
        isOpen={confirm !== null}
        onOpenChange={(open) => { if (!open) setConfirm(null) }}
        title={confirmTitle}
        description={confirmDescription}
        actionLabel={confirm === 'reset' ? 'Reset calculator' : 'Load example'}
        actionVariant={confirm === 'reset' ? 'destructive' : 'primary'}
        onAction={applyConfirm}
        cancelLabel="Cancel"
      />
    </VStack>
  )
}
