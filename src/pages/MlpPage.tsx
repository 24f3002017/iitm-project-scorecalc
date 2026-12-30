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
  MlpAssessedMarks, MlpBonusCard, MlpEligibilityCard, MlpHeaderActions, MlpLeaderboardCard, MlpMethodology,
  MlpMilestonesCard, MlpPlannerCard, MlpSubmissionCard, MlpSummaryCard,
} from '../components/mlp/MlpCards'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { projectResult } from '../projects/mlp/calculations'
import { competition as c } from '../projects/mlp/config'
import { scoreText } from '../projects/mlp/format'
import { mlpDefaults, mlpExample, restoreMlpInputs } from '../projects/mlp/inputs'
import type { MlpInputs, UpdateMlpInput } from '../projects/mlp/types'
import { projectById } from '../projects/registry'

type ConfirmMode = 'example' | 'reset'

export function MlpPage() {
  const project = projectById('mlp')
  useDocumentTitle(`${project.name} Score Calculator | IITM BS Project Score Calculator`)
  const [inputs, setInputs] = useLocalStorage(project.storageKey, restoreMlpInputs)
  const [confirm, setConfirm] = useState<ConfirmMode | null>(null)
  const [copyFallbackOpen, setCopyFallbackOpen] = useState(false)
  const showToast = useToast()
  const result = projectResult(inputs)
  const update: UpdateMlpInput = (key, value) => setInputs((previous) => ({ ...previous, [key]: value }))
  const calculatorProps = { inputs, update, result }
  const hasInput = (Object.keys(mlpDefaults) as (keyof MlpInputs)[]).some((key) => inputs[key] !== mlpDefaults[key])

  function loadExample() {
    if (hasInput) {
      setConfirm('example')
      return
    }
    setInputs(mlpExample)
    showToast({ body: 'Hypothetical example loaded.', uniqueID: 'mlp-example' })
  }

  function applyConfirm() {
    if (confirm === 'reset') {
      setInputs(mlpDefaults)
      showToast({ body: 'Calculator reset.', uniqueID: 'mlp-reset' })
    } else if (confirm === 'example') {
      setInputs(mlpExample)
      showToast({ body: 'Hypothetical example loaded.', uniqueID: 'mlp-example' })
    }
    setConfirm(null)
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(scoreText(result, inputs))
      showToast({ body: 'Score summary copied.', uniqueID: 'mlp-copy' })
    } catch {
      setCopyFallbackOpen(true)
    }
  }

  const confirmTitle = confirm === 'reset' ? 'Reset the MLP calculator?' : 'Replace current inputs with the example?'
  const confirmDescription = confirm === 'reset'
    ? 'This clears your saved MLP scores and eligibility selections in this browser.'
    : 'Loading the hypothetical example will replace the values currently saved in this browser.'

  return (
    <VStack gap={6} width="100%">
      <VStack gap={3} width="100%">
        <PageHeader
          title="MLP Project Score Calculator"
          description={`For ${c.termLabel}, calculate Kaggle leaderboard marks, project totals, viva targets, grades, and mandatory passing requirements for the Machine Learning Practice project.`}
          actions={<MlpHeaderActions hasInput={hasInput} onExample={loadExample} onReset={() => hasInput ? setConfirm('reset') : showToast({ body: 'Calculator is already at its defaults.' })} />}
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
          <MlpLeaderboardCard {...calculatorProps} />
          <HStack justify="center" className="mobile-only-jump">
            <Link href="#score-summary" type="supporting">Jump to score summary</Link>
          </HStack>
          <MlpSubmissionCard {...calculatorProps} />
          <MlpMilestonesCard {...calculatorProps} />
          <MlpAssessedMarks {...calculatorProps} />
          <MlpBonusCard {...calculatorProps} />
        </VStack>
        <VStack gap={4} width="100%">
          <MlpSummaryCard result={result} inputs={inputs} onCopy={copySummary} onPrint={() => window.print()} />
          <MlpEligibilityCard {...calculatorProps} />
          <MlpPlannerCard result={result} />
        </VStack>
      </ResponsiveGrid>

      <MlpMethodology />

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
