import type { ReactNode } from 'react'
import {
  BookOpen, BrainCircuit, CheckCircle2, Clipboard, Clock3, FileText, FlaskConical, Gauge, Mic, Printer, Rocket, RotateCcw, Scale,
  ShieldCheck, Target, TriangleAlert,
} from 'lucide-react'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput'
import { Collapsible, CollapsibleGroup } from '@astryxdesign/core/Collapsible'
import { Divider } from '@astryxdesign/core/Divider'
import { HStack } from '@astryxdesign/core/HStack'
import { Icon } from '@astryxdesign/core/Icon'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList'
import { Selector } from '@astryxdesign/core/Selector'
import { Slider } from '@astryxdesign/core/Slider'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { gradeLabel } from '../../config/grading'
import { marks } from '../../lib/format'
import { valueOf } from '../../lib/validation'
import { type DlResult } from '../../projects/dl-genai/calculations'
import { dlConfig as d } from '../../projects/dl-genai/config'
import { dlPassLabels } from '../../projects/dl-genai/format'
import type { DlInputs, UpdateDlInput } from '../../projects/dl-genai/types'
import {
  milestoneMarksInput, notebookMarksInput, projectReportInput, vivaMarksInput,
} from '../../projects/dl-genai/validation'
import type { Status, Validation } from '../../types'
import { BreakdownRow, NumberField, ResponsiveGrid, SectionCard, StatusBadge } from '../ui'
import { LeaderboardCard } from '../LeaderboardCard'

interface CalculatorProps {
  inputs: DlInputs
  update: UpdateDlInput
  result: DlResult
}

export function DlHeaderActions({ hasInput, onExample, onReset }: { hasInput: boolean; onExample: () => void; onReset: () => void }) {
  return (
    <HStack gap={2} wrap="wrap" align="center" className="app-no-print">
      <Button label={hasInput ? 'Reload example' : 'Load example'} variant="secondary" icon={<Icon icon={FlaskConical} size="sm" />} onClick={onExample} />
      <Button label="Reset" variant="ghost" icon={<Icon icon={RotateCcw} size="sm" />} onClick={onReset} />
    </HStack>
  )
}

function MarkSliderCard({
  id, title, description, icon, name, maximum, raw, validation, onRawChange, aside, notice, sliderMax = maximum,
}: {
  id: string
  title: string
  description: string
  icon: typeof Gauge
  name: string
  maximum: number
  raw: string
  validation: Validation<number>
  onRawChange: (value: string) => void
  aside: ReactNode
  notice?: ReactNode
  sliderMax?: number
}) {
  const current = valueOf(validation)
  return (
    <SectionCard id={id} title={title} description={description} icon={icon} aside={aside}>
      <VStack gap={3} width="100%">
        <NumberField
          label={name}
          raw={raw}
          onChange={onRawChange}
          validation={validation}
          placeholder="—"
          description={`Out of ${maximum}`}
        />
        <Slider
          label={`Adjust ${name.toLowerCase()}`}
          isLabelHidden
          value={Math.min(current ?? 0, sliderMax)}
          min={0}
          max={sliderMax}
          step={0.01}
          valueDisplay="none"
          onChange={(value: number) => onRawChange(String(Math.round(value * 100) / 100))}
          width="100%"
        />
        {notice}
      </VStack>
    </SectionCard>
  )
}

export function DlKaggleCard({ inputs, update, result }: CalculatorProps) {
  return (
    <LeaderboardCard
      id="kaggle"
      title="Kaggle leaderboard calculator"
      inputs={inputs}
      result={result}
      update={update}
      cutoffMet={result.cutoffReached}
      cutoffRule="DL & GenAI requires reaching the cutoff with a trained model. Confirm the trained-model requirement in the checklist."
    />
  )
}

export function DlNotebookCard({ inputs, update, result }: CalculatorProps) {
  return (
    <MarkSliderCard
      id="notebook"
      title="Notebook and code quality"
      description="Enter the marks for your notebook and code quality component."
      icon={BookOpen}
      name="Notebook and code quality marks"
      maximum={d.notebookMax}
      raw={inputs.notebookMarks}
      validation={notebookMarksInput(inputs.notebookMarks)}
      onRawChange={(value) => update('notebookMarks', value)}
      aside={<Text type="label" color="accent" hasTabularNumbers>{marks(result.notebook)} / {d.notebookMax}</Text>}
    />
  )
}

export function DlReportCard({ inputs, update, result }: CalculatorProps) {
  const { reportTotal, reportSubmission } = result
  return (
    <SectionCard
      id="report"
      title="Report marks"
      description="Enter your report evaluation marks and confirm whether you submitted it."
      icon={FileText}
    >
      <ResponsiveGrid minWidth={190} maxColumns={2} breakpoint={560} gap={3}>
        <NumberField
          label="Project report marks"
          raw={inputs.projectReportMarks}
          onChange={(value) => update('projectReportMarks', value)}
          validation={projectReportInput(inputs.projectReportMarks)}
          description={`Out of ${d.projectReportMax}`}
        />
        <RadioList
          label="Did you submit your project report?"
          value={inputs.reportSubmitted}
          onChange={(value: string | null) => update('reportSubmitted', value === 'yes' || value === 'no' ? value : '')}
          orientation="horizontal"
          isClearable
          description={reportSubmission === null ? 'Pending: select Yes or No.' : `Awarded ${marks(reportSubmission)} / ${d.reportSubmissionMax} marks`}
        >
          <RadioListItem label="Yes" value="yes" />
          <RadioListItem label="No" value="no" />
        </RadioList>
      </ResponsiveGrid>
      <BreakdownRow label="Report total" value={`${marks(reportTotal)} / ${d.reportMax}`} strong />
    </SectionCard>
  )
}

export function DlVivaCard({ inputs, update, result }: CalculatorProps) {
  const policy = result.eligibility.policy
  const notice = policy.level === 'redo'
    ? <Banner status="error" title={policy.title} description={policy.description} />
    : policy.level === 'discretion'
      ? <Banner status="warning" title={policy.title} description={policy.description} />
      : <Text type="supporting">{policy.description}</Text>
  return (
    <MarkSliderCard
      id="viva"
      title="Level-2 viva"
      description="Enter your Level-2 viva marks. The published mark maximum is 40."
      icon={Mic}
      name="Level-2 viva marks"
      maximum={d.vivaMax}
      raw={inputs.vivaMarks}
      validation={vivaMarksInput(inputs.vivaMarks)}
      onRawChange={(value) => update('vivaMarks', value)}
      aside={<Text type="label" color="accent" hasTabularNumbers>{marks(result.viva)} / {d.vivaMax}</Text>}
      notice={notice}
    />
  )
}

export function DlMilestoneCard({ inputs, update, result }: CalculatorProps) {
  return (
    <MarkSliderCard
      id="milestones"
      title="Milestones"
      description="Enter the marks for the milestone component."
      icon={Target}
      name="Milestone marks"
      maximum={d.milestoneMax}
      raw={inputs.milestoneMarks}
      validation={milestoneMarksInput(inputs.milestoneMarks)}
      onRawChange={(value) => update('milestoneMarks', value)}
      aside={<Text type="label" color="accent" hasTabularNumbers>{marks(result.milestones)} / {d.milestoneMax}</Text>}
      notice={<Text type="supporting">Passing criteria require at least {d.milestoneMinimum} of {d.milestoneTotal} milestones submitted. Confirm this in the passing checklist.</Text>}
    />
  )
}

export function DlBonusCard({ inputs, update, result }: CalculatorProps) {
  return (
    <SectionCard
      id="bonus"
      title="Deployment bonus"
      description="Add the confirmed deployment bonus when it applies to your project."
      icon={Rocket}
    >
      <CheckboxInput
        label={`Add the +${d.bonusMax} deployment bonus`}
        description={`The bonus is added to the base score, and the final score is capped at ${d.finalMax}/${d.finalMax}.`}
        value={inputs.deploymentBonus}
        onChange={(checked) => update('deploymentBonus', checked)}
      />
      <Text type="supporting">{result.bonus.reason}</Text>
    </SectionCard>
  )
}

function dlGradePlanText(result: DlResult) {
  const { grade } = result
  if (!grade) return 'Complete all component marks to see your final score and projected grade.'
  if (grade.current.letter === 'U') {
    return `Below 40 marks: U (Fail). ${marks(grade.needed)} more marks reach E. Passing is evaluated separately below.`
  }
  if (!grade.next || grade.needed === null) return 'You have reached the highest grade (S). Final score still cannot exceed 100.'
  return `Grade ${grade.current.letter} starts at ${grade.current.threshold} marks. ${marks(grade.needed)} more marks reach ${grade.next.letter}.`
}

export function DlSummaryCard({ result, inputs, onCopy, onPrint }: {
  result: DlResult
  inputs: DlInputs
  onCopy: () => void
  onPrint: () => void
}) {
  const { kaggle, notebook, projectReport, reportSubmission, viva, milestones, bonus, base, finalScore, maximum, grade, eligibility } = result
  const items = [
    { label: 'Kaggle performance', value: marks(kaggle), max: d.kaggleMax },
    { label: 'Notebook and code quality', value: marks(notebook), max: d.notebookMax },
    { label: 'Project report', value: marks(projectReport), max: d.projectReportMax },
    { label: 'Report submission', value: reportSubmission === null ? 'Pending' : marks(reportSubmission), max: reportSubmission === null ? null : d.reportSubmissionMax },
    { label: 'Level-2 viva', value: marks(viva), max: d.vivaMax },
    { label: 'Milestones', value: marks(milestones), max: d.milestoneMax },
  ]
  return (
    <SectionCard
      id="score-summary"
      title="Score summary"
      description="Live estimate based on your current inputs."
      icon={Clipboard}
      variant="muted"
    >
      <ResponsiveGrid minWidth={140} maxColumns={2} breakpoint={360} gap={4}>
        <VStack gap={0.5}>
          <Text type="supporting">Final score</Text>
          <HStack gap={1} align="center" wrap="wrap">
            <Text type="display-2" weight="bold" color="accent" hasTabularNumbers>{marks(finalScore)}</Text>
            <Text type="large" color="secondary">/ {maximum}</Text>
          </HStack>
        </VStack>
        <VStack gap={0.5}>
          <Text type="supporting">Projected grade</Text>
          <Text type="large" weight="semibold">
            {grade ? gradeLabel(grade.current) : '—'}
          </Text>
        </VStack>
      </ResponsiveGrid>
      {finalScore !== null && (
        <ProgressBar
          label="Final score out of 100"
          value={finalScore}
          max={d.finalMax}
          hasValueLabel
          formatValueLabel={(value, max) => `${marks(value)} / ${max}`}
          marks={[{ value: d.passingMinimum, label: `Pass threshold ${d.passingMinimum}` }]}
          variant={finalScore < d.passingMinimum ? 'error' : grade?.current.letter === 'E' || grade?.current.letter === 'D' ? 'warning' : 'success'}
        />
      )}
      <Text color="secondary">{dlGradePlanText(result)}</Text>
      <HStack gap={2} align="center" wrap="wrap">
        <Text type="supporting">Passing status</Text>
        <StatusBadge status={eligibility.overall} label={dlPassLabels[eligibility.overall]} />
      </HStack>
      <Divider />
      <VStack gap={1.5} width="100%">
        <Text type="label">Marks breakdown</Text>
        {items.map((item) => (
          <BreakdownRow key={item.label} label={item.label} value={`${item.value}${item.max ? ` / ${item.max}` : ''}`} />
        ))}
        <Divider />
        <BreakdownRow label="Base score" value={`${marks(base)} / ${d.baseMax}`} strong />
        <BreakdownRow label="Deployment bonus" value={`+${marks(bonus.marks)}`} />
        <BreakdownRow label="Final score (capped at 100)" value={`${marks(finalScore)} / ${d.finalMax}`} strong />
      </VStack>
      <Text type="supporting">
        {inputs.example ? 'Example values are hypothetical and saved in this browser.' : 'Inputs are saved in this browser.'}
      </Text>
      <HStack gap={2} wrap="wrap" className="app-no-print">
        <Button label="Copy summary" variant="secondary" icon={<Icon icon={Clipboard} size="sm" />} onClick={onCopy} />
        <Button label="Print results" variant="secondary" icon={<Icon icon={Printer} size="sm" />} onClick={onPrint} />
      </HStack>
    </SectionCard>
  )
}

const statusOptions = [
  { value: 'pending', label: 'Pending / Unknown' },
  { value: 'met', label: 'Met' },
  { value: 'unmet', label: 'Not met' },
]

type UserRequirementKey = 'registration' | 'cutoffConfirmed' | 'milestonesEligibility' | 'levelOne'

const requirementInputKeys: Record<string, UserRequirementKey | undefined> = {
  registration: 'registration',
  cutoff: 'cutoffConfirmed',
  milestones: 'milestonesEligibility',
  levelOne: 'levelOne',
}

export function DlEligibilityCard({ inputs, update, result }: CalculatorProps) {
  const { requirements, met, overall, standardPass, policy } = result.eligibility
  const descriptions: Record<string, string> = {
    registration: 'Confirm registration by your term’s published deadline.',
    cutoff: 'The score must reach the cutoff you entered above. Confirm that you achieved it with a trained model by your term’s deadline.',
    milestones: `At least ${d.milestoneMinimum} of ${d.milestoneTotal} milestones submitted. Confirm this against your own project records.`,
    levelOne: 'Level-1 viva with 7 checkpoints cleared.',
    total: `Final score of at least ${d.passingMinimum}/100. This is computed from the marks entered above.`,
    viva: `Level-2 viva of at least ${d.vivaMinimum}/40. This is computed from the viva marks entered above.`,
  }
  return (
    <SectionCard
      id="eligibility"
      title="Passing eligibility"
      description="Check the published passing criteria separately from the letter grade."
      icon={ShieldCheck}
      aside={<StatusBadge status={overall} label={dlPassLabels[overall]} />}
    >
      <HStack justify="between" align="center" wrap="wrap" gap={2} width="100%">
        <Text weight="semibold">{met} of {requirements.length} standard requirements met</Text>
        <Text type="supporting">
          {standardPass === null ? 'Standard pass status pending' : standardPass ? 'Meets all standard criteria' : 'Does not meet all standard criteria'}
        </Text>
      </HStack>
      {policy.level === 'discretion' && (
        <Banner
          status="warning"
          title="Viva Policy instructor-discretion band"
          description="The Viva Policy allows the project to be passed with a D/E grade at instructor discretion for this viva result. Standard passing criteria are still shown separately."
        />
      )}
      <VStack gap={3} width="100%">
        {requirements.map(({ key, name, status }, index) => {
          const inputKey = requirementInputKeys[key]
          return (
            <VStack key={key} gap={1.5} width="100%">
              {index > 0 && <Divider />}
              <HStack justify="between" align="center" wrap="wrap" gap={2} width="100%">
                <Text weight="semibold">{name}</Text>
                <StatusBadge status={status} />
              </HStack>
              <Text type="supporting">{descriptions[key]}</Text>
              {inputKey && (
                <Selector
                  label={`Reported status: ${name}`}
                  isLabelHidden
                  options={statusOptions}
                  value={inputs[inputKey]}
                  onChange={(value) => update(inputKey, (value ?? 'pending') as Status)}
                  width="100%"
                  size="sm"
                />
              )}
            </VStack>
          )
        })}
      </VStack>
      <Text type="supporting">
        The calculator records your own confirmation for qualitative criteria. Use the Clear / status options to update them; official project clearance is determined by IIT Madras.
      </Text>
      <Text type="supporting">
        Official project criteria also cover at least three model types (from-scratch, pretrained, and a model of your choice), W&B runs and comparisons, and a commit history spanning more than three weeks. These qualitative requirements are not scored automatically here.
      </Text>
    </SectionCard>
  )
}

export function DlVivaPolicyCard({ result }: { result: DlResult }) {
  const { policy } = result.eligibility
  const badgeStatus = policy.level === 'redo' ? 'unmet' : policy.level === 'discretion' ? 'discretion' : policy.level === 'standard' ? 'met' : 'pending'
  const badgeLabel = policy.level === 'redo' ? 'U grade and redo' : policy.level === 'discretion' ? 'Instructor discretion' : policy.level === 'standard' ? 'Standard policy' : 'Pending'
  return (
    <SectionCard
      id="viva-policy"
      title="Viva Policy check"
      description="DLGenAI Viva Policy effective September 2026 onwards."
      icon={Scale}
      aside={<StatusBadge status={badgeStatus} label={badgeLabel} />}
    >
      {policy.level === 'redo'
        ? <Banner status="error" title={policy.title} description={policy.description} />
        : policy.level === 'discretion'
          ? <Banner status="warning" title={policy.title} description={policy.description} />
          : <VStack gap={1.5} width="100%">
              <HStack gap={2} align="center">
                <Icon icon={policy.level === 'standard' ? CheckCircle2 : Clock3} size="md" color={policy.level === 'standard' ? 'success' : 'warning'} />
                <Text weight="semibold">{policy.title}</Text>
              </HStack>
              <Text type="supporting">{policy.description}</Text>
            </VStack>}
      <VStack gap={2} width="100%">
        <Text type="supporting">Level-2 viva below {d.vivaDiscretionFloor}/40: U grade and redo with full fee.</Text>
        <Text type="supporting">Level-2 viva {d.vivaDiscretionFloor} to below {d.vivaDiscretionBelow}/40: the project may be passed with a D or E grade at the instructor’s discretion.</Text>
        <Text type="supporting">Standard passing still requires a final score of at least {d.passingMinimum}/100 and a Level-2 viva of at least {d.vivaMinimum}/40.</Text>
        <HStack gap={2} align="center" wrap="wrap">
          <Icon icon={TriangleAlert} size="sm" color="warning" />
          <Text type="supporting">This tool records the policy rules for planning and does not make the official decision.</Text>
        </HStack>
      </VStack>
    </SectionCard>
  )
}

const methods = [
  {
    id: 'leaderboard',
    title: 'Kaggle leaderboard formula',
    source: 'Confirmed scoring formula',
    official: `Kaggle marks = ${d.kaggleMax} × (Best − Cutoff) ÷ (Top − Cutoff).`,
    detail: 'Use your competition’s official cutoff and top score. A score below the cutoff earns zero and does not meet the score requirement. A score equal to the cutoff earns zero but reaches the cutoff. The reverse calculator rearranges the same formula.',
  },
  {
    id: 'formula',
    title: 'Component weights and base score',
    source: 'Official DL & GenAI guidelines',
    official: `The published components total 100: Kaggle performance ${d.kaggleMax}, notebook and code quality ${d.notebookMax}, project report ${d.projectReportMax}, report submission ${d.reportSubmissionMax}, Level-2 viva ${d.vivaMax}, and milestones ${d.milestoneMax}.`,
    detail: `Base score = Kaggle marks + notebook marks + project report marks + report submission marks + Level-2 viva marks + milestone marks. Each input is validated against its individual maximum. The base score is out of ${d.baseMax}.`,
  },
  {
    id: 'report',
    title: 'Report and report submission weights',
    source: 'Confirmed final grade split',
    official: `The final grade split confirms project report ${d.projectReportMax} marks and report submission ${d.reportSubmissionMax} marks, for ${d.reportMax} marks combined.`,
    detail: d.reportGuidance,
  },
  {
    id: 'cap',
    title: 'Deployment bonus and final cap',
    source: 'Confirmed scoring formula',
    official: `A deployment bonus of up to ${d.bonusMax} marks may apply. The confirmed final formula is min(100, base + deploymentBonus).`,
    detail: `The deployment bonus is optional and user-confirmed. Base score is not capped before the bonus; the final score is capped at ${d.finalMax}. For example, base 98 with bonus 5 gives 100, and base 87 with bonus 5 gives 92.`,
  },
  {
    id: 'grades',
    title: 'Confirmed grade scale',
    source: 'Confirmed grading rules',
    official: 'Both calculators use continuous thresholds: S ≥ 90, A ≥ 80, B ≥ 70, C ≥ 60, D ≥ 50, E ≥ 40, and U (Fail) below 40.',
    detail: 'Grades are separate from project passing. A grade boundary is applied to the final score after the 100-point cap.',
  },
  {
    id: 'passing',
    title: 'Passing criteria',
    source: 'Official DL & GenAI guidelines',
    official: `Standard passing requires a final score of at least ${d.passingMinimum}/100 and a Level-2 viva of at least ${d.vivaMinimum}/40, together with registration, reaching the competition’s official cutoff with a trained model, at least ${d.milestoneMinimum} of ${d.milestoneTotal} milestones, and Level-1 viva clearance.`,
    detail: 'The checklist records confirmed user-reported status for qualitative items and computed status for score- and viva-based requirements. Additional project-quality criteria are listed in the eligibility section.',
  },
  {
    id: 'policy',
    title: 'Viva Policy (September 2026 onwards)',
    source: 'DLGenAI Viva Policy',
    official: `A Level-2 viva below ${d.vivaDiscretionFloor}/40 receives a U grade and redo. A viva from ${d.vivaDiscretionFloor} to below ${d.vivaDiscretionBelow}/40 may be passed with a D/E grade at instructor discretion.`,
    detail: 'The policy status is displayed independently for every viva mark. It does not override the standard passing checklist display, and official decisions remain with IIT Madras.',
  },
  {
    id: 'deadlines',
    title: `Forms and deadlines (${d.term})`,
    source: 'Official DL & GenAI guidelines',
    official: `Registration Form 1: ${d.registrationFormDeadline}. Report and deployment Forms 2 and 3: ${d.reportFormDeadline}. Cutoff and viva deadlines: ${d.deadlines.januaryOrEarlier.cutoff} and ${d.deadlines.januaryOrEarlier.viva} for January 2026 or earlier, and ${d.deadlines.mayOrSeptember.cutoff} and ${d.deadlines.mayOrSeptember.viva} for May or September 2026.`,
    detail: 'Deadlines are shown for reference and are not used in the score arithmetic.',
  },
]

export function DlMethodology() {
  return (
    <SectionCard
      id="methodology"
      title="Methodology and assumptions"
      description="Sources and implementation notes for the DL & GenAI calculator."
      icon={BrainCircuit}
    >
      <CollapsibleGroup type="multiple" hasDividers>
        {methods.map((method) => (
          <Collapsible
            key={method.id}
            value={method.id}
            trigger={(
              <HStack justify="between" align="center" gap={2} wrap="wrap" width="100%">
                <Text weight="semibold">{method.title}</Text>
                <Text type="supporting">{method.source}</Text>
              </HStack>
            )}
          >
            <VStack gap={1.5} paddingBlockEnd={3} width="100%">
              <Text type="supporting"><Text weight="semibold">Official rule.</Text> {method.official}</Text>
              <Text type="supporting"><Text weight="semibold">Calculator implementation.</Text> {method.detail}</Text>
            </VStack>
          </Collapsible>
        ))}
      </CollapsibleGroup>
    </SectionCard>
  )
}
