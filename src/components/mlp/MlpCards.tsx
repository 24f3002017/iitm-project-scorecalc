import type { ReactNode } from 'react'
import {
  AlertCircle, Award, BarChart3, BookOpen, Clipboard, Flag, FlaskConical, Mic, Printer, RotateCcw, ShieldCheck, Target,
} from 'lucide-react'
import { Badge } from '@astryxdesign/core/Badge'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput'
import { Collapsible, CollapsibleGroup } from '@astryxdesign/core/Collapsible'
import { Divider } from '@astryxdesign/core/Divider'
import { HStack } from '@astryxdesign/core/HStack'
import { Icon } from '@astryxdesign/core/Icon'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'
import { Selector } from '@astryxdesign/core/Selector'
import { Slider } from '@astryxdesign/core/Slider'
import { Table, type TableColumn } from '@astryxdesign/core/Table'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { gradeLabel, passingGrades } from '../../config/grading'
import { marks } from '../../lib/format'
import { valueOf } from '../../lib/validation'
import {
  reverseLeaderboard, type GradePlan, type ProjectResult,
} from '../../projects/mlp/calculations'
import { competition as c } from '../../projects/mlp/config'
import type { MlpInputs, UpdateMlpInput } from '../../projects/mlp/types'
import {
  bestInput, countInput, cutoffInput, notebookInput, penaltyInput, targetInput, vivaInput,
} from '../../projects/mlp/validation'
import type { MarkSource, Status } from '../../types'
import { BreakdownRow, NumberField, ResponsiveGrid, SectionCard, StatusBadge } from '../ui'

interface CalculatorProps {
  inputs: MlpInputs
  update: UpdateMlpInput
  result: ProjectResult
}

export function MlpHeaderActions({ hasInput, onExample, onReset }: { hasInput: boolean; onExample: () => void; onReset: () => void }) {
  return (
    <HStack gap={2} wrap="wrap" align="center" className="app-no-print">
      <Button label={hasInput ? 'Reload example' : 'Load example'} variant="secondary" icon={<Icon icon={FlaskConical} size="sm" />} onClick={onExample} />
      <Button label="Reset" variant="ghost" icon={<Icon icon={RotateCcw} size="sm" />} onClick={onReset} />
    </HStack>
  )
}

function ReverseLeaderboard({ inputs, update, result }: CalculatorProps) {
  const validated = targetInput(inputs.targetLeaderboard)
  const target = valueOf(validated)
  const reverse = target !== null && result.cutoff !== null ? reverseLeaderboard(target, result.cutoff, result.best) : null
  return (
    <Collapsible
      defaultIsOpen={false}
      trigger={(
        <VStack gap={0}>
          <Text weight="semibold">Reverse leaderboard calculator</Text>
          <Text type="supporting">Find the Kaggle score for your target marks</Text>
        </VStack>
      )}
    >
      <VStack gap={3} paddingBlockStart={2} width="100%">
        <NumberField
          label={`How many leaderboard marks are you targeting? (out of ${c.leaderboardMax})`}
          raw={inputs.targetLeaderboard}
          onChange={(value) => update('targetLeaderboard', value)}
          validation={validated}
        />
        <ResponsiveGrid minWidth={110} maxColumns={3} breakpoint={560} gap={2}>
          <VStack gap={0.5}>
            <Text type="supporting">Required Kaggle score</Text>
            <Text weight="semibold" hasTabularNumbers>{reverse ? String(reverse.required) : '—'}</Text>
          </VStack>
          <VStack gap={0.5}>
            <Text type="supporting">Current Kaggle score</Text>
            <Text weight="semibold" hasTabularNumbers>{result.best ?? '—'}</Text>
          </VStack>
          <VStack gap={0.5}>
            <Text type="supporting">Improvement needed</Text>
            <Text weight="semibold" hasTabularNumbers>
              {reverse?.improvement == null ? '—' : Number(reverse.improvement.toPrecision(12))}
            </Text>
          </VStack>
        </ResponsiveGrid>
        {reverse?.achieved != null && (
          <StatusBadge status={reverse.achieved ? 'met' : 'pending'} label={reverse.achieved ? 'Score target reached' : 'Improvement needed'} />
        )}
        {result.cutoff === null && <Text type="supporting">Enter a valid official cutoff score above to calculate a target.</Text>}
        {target === 0 && <Text type="supporting">To cross the cutoff, your Kaggle score must be strictly higher than it.</Text>}
      </VStack>
    </Collapsible>
  )
}

export function MlpLeaderboardCard({ inputs, update, result }: CalculatorProps) {
  const { leaderboard } = result
  const percentage = leaderboard?.percentage ?? 0
  const best = inputs.best.trim()
  const cutoff = inputs.cutoff.trim()
  const substituted = leaderboard
    ? `${c.leaderboardMax} × (${best} − ${cutoff}) / (${c.topScore} − ${cutoff})`
    : `${c.leaderboardMax} × (Your score − Cutoff) / (${c.topScore} − Cutoff)`
  return (
    <SectionCard
      id="leaderboard"
      title="Leaderboard calculator"
      description="Convert your best Kaggle score into project marks."
      icon={BarChart3}
      aside={<StatusBadge status={!leaderboard ? 'pending' : leaderboard.crossed ? 'met' : 'unmet'} label={!leaderboard ? 'Awaiting scores' : leaderboard.crossed ? 'Cutoff crossed' : 'Cutoff not crossed'} />}
    >
      <ResponsiveGrid minWidth={190} maxColumns={2} breakpoint={560} gap={3}>
        <NumberField
          label="Your best Kaggle score"
          raw={inputs.best}
          onChange={(value) => update('best', value)}
          validation={bestInput(inputs.best)}
          placeholder="Enter score"
          description={`Fixed top score: ${c.topScore}`}
        />
        <NumberField
          label="Official cutoff score"
          raw={inputs.cutoff}
          onChange={(value) => update('cutoff', value)}
          validation={cutoffInput(inputs.cutoff)}
          placeholder="Enter cutoff"
          description={`Must be below ${c.topScore}`}
        />
      </ResponsiveGrid>
      <VStack gap={2} width="100%">
        <HStack justify="between" align="center" wrap="wrap" gap={2} width="100%">
          <VStack gap={0.5}>
            <Text type="supporting">Leaderboard marks</Text>
            <HStack gap={1} align="center">
              <Text type="display-3" weight="bold" hasTabularNumbers>{marks(leaderboard?.marks ?? null)}</Text>
              <Text type="large" color="secondary">/ {c.leaderboardMax}</Text>
            </HStack>
          </VStack>
          <Text type="supporting">{leaderboard ? `${percentage.toFixed(2)}% earned` : `${c.leaderboardMax} marks max`}</Text>
        </HStack>
        <ProgressBar
          label="Leaderboard marks earned"
          value={percentage}
          max={100}
          hasValueLabel
          formatValueLabel={(value) => `${value.toFixed(2)}%`}
        />
        <Text type="code" as="p" wordBreak="break-word" color="secondary">
          {substituted}{leaderboard && ` → ${marks(leaderboard.marks)} marks`}
        </Text>
        {leaderboard && !leaderboard.crossed && (
          <Text type="supporting">The cutoff must be strictly exceeded. Scores at or below it earn zero marks.</Text>
        )}
      </VStack>
      <Divider />
      <ReverseLeaderboard inputs={inputs} update={update} result={result} />
    </SectionCard>
  )
}

export function MlpSubmissionCard({ inputs, update, result }: CalculatorProps) {
  const { submission } = result
  return (
    <SectionCard
      id="submission"
      title="Submission marks"
      description="Count valid submissions made from your registered notebook."
      icon={Flag}
      aside={<Text type="label" color="accent" hasTabularNumbers>{marks(valueOf(submission))} / {c.submissionMax}</Text>}
    >
      <ResponsiveGrid minWidth={190} maxColumns={2} breakpoint={560} gap={3}>
        <NumberField
          label="Your valid submissions"
          raw={inputs.submissions}
          onChange={(value) => update('submissions', value)}
          validation={countInput(inputs.submissions)}
          placeholder="Enter count"
          inputMode="numeric"
        />
        <NumberField
          label="Leaderboard maximum"
          raw={inputs.maximumSubmissions}
          onChange={(value) => update('maximumSubmissions', value)}
          validation={countInput(inputs.maximumSubmissions)}
          placeholder="Enter maximum"
          inputMode="numeric"
        />
      </ResponsiveGrid>
      <CheckboxInput
        label={`My public leaderboard score is in the top ${c.topPercent}%.`}
        value={inputs.topTwenty}
        onChange={(checked) => update('topTwenty', checked)}
      />
      {submission.kind === 'invalid'
        ? <Banner status="error" title={submission.rule} description={submission.message} />
        : <Text type="supporting">{submission.rule}</Text>}
    </SectionCard>
  )
}

export function MlpMilestonesCard({ inputs, update, result }: CalculatorProps) {
  return (
    <SectionCard
      id="milestones"
      title="Milestones"
      description="Each completed milestone adds one mark."
      icon={Target}
      aside={<Text type="label" color="accent" hasTabularNumbers>{result.milestones ?? '—'} / {c.milestoneMax}</Text>}
    >
      <VStack gap={2} width="100%">
        <Text type="label">How many milestones have you completed?</Text>
        <SegmentedControl
          label="Completed milestones"
          value={inputs.milestones === null ? '' : String(inputs.milestones)}
          onChange={(value) => update('milestones', value === '' ? null : Number(value))}
          layout="fill"
          size="md"
        >
          {Array.from({ length: c.milestoneMax + 1 }, (_, count) => (
            <SegmentedControlItem key={count} value={String(count)} label={String(count)} />
          ))}
        </SegmentedControl>
        {result.milestones !== null && result.milestones < c.milestoneMinimum
          ? <Banner status="warning" title="At least two milestones are mandatory to complete the project." />
          : <Text type="supporting">Choose how many of the {c.milestoneMax} milestones you have completed.</Text>}
      </VStack>
    </SectionCard>
  )
}

function MarkSliderCard({
  id, title, description, icon, name, maximum, minimum, raw, validation, source, sourceOptions,
  onRawChange, onSourceChange, aside, warning,
}: {
  id: string
  title: string
  description: string
  icon: typeof BookOpen
  name: string
  maximum: number
  minimum?: number
  raw: string
  validation: ReturnType<typeof notebookInput>
  source: MarkSource
  sourceOptions: readonly (readonly [MarkSource, string])[]
  onRawChange: (value: string) => void
  onSourceChange: (value: MarkSource) => void
  aside: ReactNode
  warning?: ReactNode
}) {
  const current = valueOf(validation)
  return (
    <SectionCard id={id} title={title} description={description} icon={icon} aside={aside}>
      <VStack gap={3} width="100%">
        <ResponsiveGrid minWidth={190} maxColumns={2} breakpoint={560} gap={3}>
          <VStack gap={1}>
            <Text type="label">{title} mode</Text>
            <SegmentedControl
              label={`${title} source`}
              value={source}
              onChange={(value) => onSourceChange(value as MarkSource)}
              layout="fill"
              size="sm"
            >
              {sourceOptions.map(([key, label]) => <SegmentedControlItem key={key} value={key} label={label} />)}
            </SegmentedControl>
          </VStack>
          <NumberField
            label={name}
            raw={raw}
            onChange={onRawChange}
            validation={validation}
            placeholder="—"
            description={`Out of ${maximum}`}
          />
        </ResponsiveGrid>
        <Slider
          label={`Adjust ${name.toLowerCase()}`}
          isLabelHidden
          value={current ?? 0}
          min={0}
          max={maximum}
          step={0.01}
          valueDisplay="none"
          onChange={(value: number) => {
            onRawChange(String(Math.round(value * 100) / 100))
          }}
          marks={minimum === undefined ? undefined : [{ value: minimum, label: `${minimum} minimum` }]}
          width="100%"
        />
        {warning}
      </VStack>
    </SectionCard>
  )
}

export function MlpAssessedMarks({ inputs, update }: CalculatorProps) {
  const notebook = valueOf(notebookInput(inputs.notebook))
  const viva = valueOf(vivaInput(inputs.viva))
  return (
    <>
      <MarkSliderCard
        id="notebook"
        title="Notebook marks"
        description="Use an estimate until your notebook marks are available."
        icon={BookOpen}
        name="Notebook marks"
        maximum={c.notebookMax}
        raw={inputs.notebook}
        validation={notebookInput(inputs.notebook)}
        source={inputs.notebookSource}
        sourceOptions={[['expected', 'Estimated'], ['actual', 'Actual']]}
        onRawChange={(value) => update('notebook', value)}
        onSourceChange={(value) => update('notebookSource', value)}
        aside={<Text type="label" color="accent" hasTabularNumbers>{marks(notebook)} / {c.notebookMax}</Text>}
      />
      <MarkSliderCard
        id="viva"
        title="Level-2 viva marks"
        description="Enter actual marks or try a score for planning."
        icon={Mic}
        name="Viva marks"
        maximum={c.vivaMax}
        minimum={c.vivaMinimum}
        raw={inputs.viva}
        validation={vivaInput(inputs.viva)}
        source={inputs.vivaSource}
        sourceOptions={[['expected', 'Expected'], ['actual', 'Actual']]}
        onRawChange={(value) => update('viva', value)}
        onSourceChange={(value) => update('vivaSource', value)}
        aside={<Text type="label" color="accent" hasTabularNumbers>{marks(viva)} / {c.vivaMax}</Text>}
        warning={viva !== null && viva < c.vivaMinimum
          ? <Banner status="warning" title={`Minimum required Level-2 viva marks: ${c.vivaMinimum}/${c.vivaMax}.`} />
          : undefined}
      />
    </>
  )
}

const termOptions = [
  { value: 'january', label: c.theoryTerms.january.label },
  { value: 'may', label: c.theoryTerms.may.label },
  { value: 'september', label: c.theoryTerms.september.label },
]
const batchOptions = [
  { value: 'unknown', label: 'Not confirmed' },
  { value: 'batch1', label: 'Batch 1' },
  { value: 'batch2', label: 'Batch 2' },
]
const bonusOptions = [
  { value: 'pending', label: 'Not confirmed' },
  { value: 'met', label: 'Confirmed eligible' },
  { value: 'unmet', label: 'Confirmed ineligible' },
]

export function MlpBonusCard({ inputs, update, result }: CalculatorProps) {
  const canConfirm = Boolean(inputs.theory && c.theoryTerms[inputs.theory].bonusEligible && inputs.batch === 'batch1')
  return (
    <SectionCard
      id="adjustments"
      title="Bonus and penalty"
      description="Adjust your estimate for bonus eligibility and late registration."
      icon={Award}
    >
      <ResponsiveGrid minWidth={190} maxColumns={2} breakpoint={560} gap={3}>
        <Selector
          label="MLP theory completion term"
          options={termOptions}
          hasClear
          value={inputs.theory || null}
          onChange={(value) => update('theory', (value ?? '') as MlpInputs['theory'])}
          placeholder="Select theory term"
          width="100%"
        />
        <Selector
          label="Level-2 viva batch"
          options={batchOptions}
          value={inputs.batch}
          onChange={(value) => update('batch', (value ?? 'unknown') as MlpInputs['batch'])}
          width="100%"
        />
        {canConfirm && (
          <Selector
            label="Bonus eligibility"
            options={bonusOptions}
            value={inputs.bonusEligibility}
            onChange={(value) => update('bonusEligibility', (value ?? 'pending') as Status)}
            width="100%"
          />
        )}
      </ResponsiveGrid>
      <HStack gap={2} align="center" wrap="wrap">
        <StatusBadge status={result.bonus.marks === null ? 'pending' : 'met'} label={result.bonus.marks === null ? 'Bonus pending' : `+${result.bonus.marks} bonus marks`} />
        <Text type="supporting">{result.bonus.reason}</Text>
      </HStack>
      <NumberField
        label="Registration penalty marks (optional)"
        raw={inputs.penalty}
        onChange={(value) => update('penalty', value)}
        validation={penaltyInput(inputs.penalty)}
        description={`Zero is assumed until confirmed. Enter the applicable deduction of ${c.latePenaltyPerWeek} mark per late week.`}
        isOptional
      />
    </SectionCard>
  )
}

function gradePlanText(result: ProjectResult, vivaSource: MlpInputs['vivaSource']) {
  const { grade, plans } = result
  if (!grade) return 'Complete the required inputs to see your estimate.'
  if (grade.current.letter === 'U') {
    return `Below 40 marks: U (Fail). ${marks(grade.needed)} more marks reach E.`
  }
  if (!grade.next || grade.needed === null) return 'You have reached the highest grade (S).'
  const nextPlan = plans?.find((plan) => plan.letter === grade.next?.letter)
  const next = grade.next
  const target = vivaSource === 'actual'
    ? 'No viva marks remain to earn with this actual result.'
    : nextPlan?.achievable
      ? `Achievable with ${marks(nextPlan.display)}/${c.vivaMax} in the viva.`
      : 'The current scores put this grade beyond the viva maximum.'
  return `Grade ${grade.current.letter} starts at ${grade.current.threshold} marks. ${marks(grade.needed)} more marks for ${next.letter}. ${target}`
}

export function MlpSummaryCard({ result, inputs, onCopy, onPrint }: {
  result: ProjectResult
  inputs: MlpInputs
  onCopy: () => void
  onPrint: () => void
}) {
  const { total, maximum, grade, leaderboard, submission, notebook, milestones, viva, bonus, penalty, base } = result
  const items = [
    { label: 'Leaderboard', value: marks(leaderboard?.marks ?? null), max: c.leaderboardMax },
    { label: 'Submissions', value: marks(valueOf(submission)), max: c.submissionMax },
    { label: 'Milestones', value: marks(milestones), max: c.milestoneMax },
    { label: 'Notebook', value: marks(notebook), max: c.notebookMax, hint: inputs.notebookSource === 'expected' ? 'Est.' : 'Actual' },
    { label: 'Level-2 viva', value: marks(viva), max: c.vivaMax, hint: inputs.vivaSource === 'expected' ? 'Expected' : 'Actual' },
    { label: 'Bonus', value: bonus.marks === null ? 'Pending' : `+${marks(bonus.marks)}`, max: null },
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
          <Text type="supporting">Estimated total</Text>
          <HStack gap={1} align="center" wrap="wrap">
            <Text type="display-2" weight="bold" hasTabularNumbers>{marks(total)}</Text>
            <Text type="large" color="secondary">/ {maximum ?? '—'}</Text>
          </HStack>
        </VStack>
        <VStack gap={0.5}>
          <Text type="supporting">Projected grade</Text>
          <Text type="display-2" weight="bold" color={grade?.current.letter === 'U' ? 'secondary' : 'accent'}>
            {grade ? gradeLabel(grade.current) : '—'}
          </Text>
        </VStack>
      </ResponsiveGrid>
      {total !== null && (
        <ProgressBar
          label="Estimated total score"
          value={Math.min(total, maximum ?? c.baseMax)}
          max={maximum ?? c.baseMax}
          hasValueLabel
          formatValueLabel={(value, max) => `${marks(value)} / ${max}`}
          variant={grade?.current.letter === 'U' ? 'error' : grade?.current.letter === 'E' || grade?.current.letter === 'D' ? 'warning' : 'success'}
        />
      )}
      <Text color="secondary">{gradePlanText(result, inputs.vivaSource)}</Text>
      <Divider />
      <VStack gap={1.5} width="100%">
        <Text type="label">Marks breakdown</Text>
        {items.map((item) => (
          <BreakdownRow key={item.label} label={item.label} hint={item.hint} value={`${item.value}${item.max ? ` / ${item.max}` : ''}`} />
        ))}
        <BreakdownRow label="Registration penalty" value={`${penalty !== null && penalty > 0 ? '−' : ''}${marks(penalty)}`} />
        <Divider />
        <BreakdownRow label="Base score" value={`${marks(base)} / ${c.baseMax}`} strong />
      </VStack>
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

export function MlpEligibilityCard({ inputs, update, result }: CalculatorProps) {
  const { requirements, met, overall } = result.eligibility
  const term = inputs.theory ? c.theoryTerms[inputs.theory] : null
  const descriptions: Record<(typeof requirements)[number]['key'], string> = {
    registration: `Registration deadline: ${c.registrationDeadline}.`,
    cutoffDeadline: term ? `Cutoff deadline: ${term.cutoffDeadline}. Confirm this separately from your current score.` : 'Select your theory term to see the applicable cutoff deadline.',
    milestones: result.milestones === null ? 'Select your completed milestones in the calculator.' : `${result.milestones} of ${c.milestoneMax} completed.`,
    levelOne: term ? `Complete both vivas by ${term.vivaDeadline}.` : 'Report your confirmed clearance in the designated batch.',
    levelTwo: inputs.vivaSource === 'expected' && result.viva !== null && result.viva >= c.vivaMinimum
      ? 'The expected score meets the mark requirement. Confirm clearance and enter actual marks.'
      : `Confirm clearance and enter actual marks of at least ${c.vivaMinimum}/${c.vivaMax}.`,
  }
  return (
    <SectionCard
      id="eligibility"
      title="Passing eligibility"
      description="Track the mandatory project requirements separately from the grade."
      icon={ShieldCheck}
      aside={<StatusBadge status={overall} />}
    >
      <Text weight="semibold">{met} of {requirements.length} requirements met</Text>
      <VStack gap={3} width="100%">
        {requirements.map(({ key, name, status }, index) => (
          <VStack key={key} gap={1.5} width="100%">
            {index > 0 && <Divider />}
            <HStack justify="between" align="center" wrap="wrap" gap={2} width="100%">
              <Text weight="semibold">{name}</Text>
              <StatusBadge status={status} />
            </HStack>
            <Text type="supporting">{descriptions[key]}</Text>
            {key !== 'milestones' && (
              <Selector
                label={key === 'levelTwo' ? 'Reported Level-2 viva clearance' : `Reported status: ${name}`}
                isLabelHidden
                options={statusOptions}
                value={inputs[key]}
                onChange={(value) => update(key, (value ?? 'pending') as Status)}
                width="100%"
                size="sm"
              />
            )}
          </VStack>
        ))}
      </VStack>
      <Text type="supporting">Eligibility reflects the information you enter. IIT Madras determines official project clearance.</Text>
    </SectionCard>
  )
}

interface PlannerRow extends Record<string, unknown> {
  letter: string
  threshold: number
  plan: GradePlan | null
}

export function MlpPlannerCard({ result }: { result: ProjectResult }) {
  const rows: PlannerRow[] = passingGrades.map((grade) => ({
    letter: grade.letter,
    threshold: grade.threshold,
    plan: result.plans?.find((plan) => plan.letter === grade.letter) ?? null,
  }))
  const columns: TableColumn<PlannerRow>[] = [
    { key: 'letter', header: 'Grade', renderCell: (row) => <Text weight="semibold">{row.letter}</Text> },
    { key: 'threshold', header: 'Total needed', renderCell: (row) => <Text hasTabularNumbers>{row.threshold}</Text> },
    {
      key: 'viva', header: 'Viva needed', renderCell: (row) => (
        <Text hasTabularNumbers>{row.plan ? (row.plan.achievable ? `${marks(row.plan.display)} / ${c.vivaMax}` : '—') : '—'}</Text>
      ),
    },
    {
      key: 'status', header: 'Status', renderCell: (row) => {
        if (!row.plan) return <Text type="supporting">Complete inputs</Text>
        return row.plan.achievable ? <StatusBadge status="met" label="Achievable" /> : <Badge variant="error" icon={<Icon icon={AlertCircle} size="xsm" />} label="Not achievable" />
      },
    },
  ]
  return (
    <SectionCard
      id="planner"
      title="Target grade planner"
      description="See what you need to earn in the Level-2 viva."
      icon={Target}
    >
      {!result.plans && <Text type="supporting">Complete your pre-viva marks and bonus status to see your targets.</Text>}
      <Table
        data={rows}
        columns={columns}
        idKey="letter"
        density="compact"
        dividers="rows"
        accessibility={undefined}
        emptyState={false}
      />
      <Text type="supporting">
        Targets use the confirmed grade thresholds, round viva marks upward, and assume all other components stay fixed. Mandatory passing requirements still apply.
      </Text>
    </SectionCard>
  )
}

const methods = [
  {
    id: 'leaderboard',
    title: 'Leaderboard formula',
    pages: 'Page 4',
    official: 'The guidelines scale your best score against the cutoff and the top leaderboard score.',
    detail: `For ${c.term}, L = ${c.leaderboardMax} × (Best − Cutoff) ÷ (${c.topScore} − Cutoff). The top score is fixed and the official cutoff is entered by the student. Scores at or below the cutoff earn zero marks. Crossing the cutoff requires a strictly higher score.`,
  },
  {
    id: 'submission',
    title: 'Submission formula',
    pages: 'Pages 4–5',
    official: `The top ${c.topPercent}% on the public leaderboard earn ${c.submissionMax} marks. Otherwise, fewer than ${c.submissionMinimum} valid submissions earn zero marks. For all other counts, S = ${c.submissionMax} × (N − ${c.submissionMinimum}) ÷ (Nmax − ${c.submissionMinimum}).`,
    detail: `Only submissions from the registered notebook count. Enter the observed leaderboard maximum. The formula requires Nmax above ${c.submissionMinimum}. A zero denominator leaves the formula result incomplete.`,
  },
  {
    id: 'total',
    title: 'Total score and registration penalty',
    pages: 'Pages 1, 4–5',
    official: `The base score combines notebook, milestones, leaderboard, submissions and Level-2 viva. Late registration costs ${c.latePenaltyPerWeek} mark per week.`,
    detail: `This term awards one mark per completed milestone. The estimate adds confirmed bonus marks and subtracts the entered penalty. It assumes zero penalty initially and leaves partial-week rounding to the official assessment.`,
  },
  {
    id: 'bonus',
    title: 'Bonus eligibility',
    pages: 'Pages 2–3',
    official: `May and September 2026 theory students can earn up to ${c.bonusMax} bonus marks in Batch 1. Batch 2 and January 2026 or earlier earn zero.`,
    detail: `Confirm your batch and eligibility before the bonus enters your estimate. A confirmed five-mark bonus raises the maximum estimate to ${c.baseMax + c.bonusMax}.`,
  },
  {
    id: 'eligibility',
    title: 'Mandatory passing requirements',
    pages: 'Pages 1–5, 7–9',
    official: `Successful registration, crossing the cutoff by your term deadline, at least ${c.milestoneMinimum} milestones, Level-1 viva clearance, and Level-2 viva clearance with at least ${c.vivaMinimum}/${c.vivaMax} are mandatory.`,
    detail: 'Current scores and expected viva marks help with planning. Deadline compliance and viva clearance depend on the actual outcomes you report.',
  },
  {
    id: 'grades',
    title: 'Confirmed grade scale and planning',
    pages: 'Confirmed rules',
    official: 'Both calculators use the confirmed continuous thresholds: S ≥ 90, A ≥ 80, B ≥ 70, C ≥ 60, D ≥ 50, E ≥ 40, and U (Fail) below 40.',
    detail: 'The planner subtracts all fixed marks from each target threshold, applies the viva minimum, and rounds the displayed requirement upward to the next hundredth where needed. The reverse leaderboard calculator rearranges the leaderboard formula to find the required Kaggle score.',
  },
]

export function MlpMethodology() {
  return (
    <SectionCard
      id="methodology"
      title="Methodology and assumptions"
      description="Sources and implementation notes for the MLP calculator."
      icon={BookOpen}
    >
      <CollapsibleGroup type="multiple" hasDividers>
        {methods.map((method) => (
          <Collapsible
            key={method.id}
            value={method.id}
            trigger={(
              <HStack justify="between" align="center" gap={2} wrap="wrap" width="100%">
                <Text weight="semibold">{method.title}</Text>
                <Text type="supporting">{method.pages}</Text>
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
