import { BarChart3 } from 'lucide-react'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import { Divider } from '@astryxdesign/core/Divider'
import { HStack } from '@astryxdesign/core/HStack'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import { marks } from '../lib/format'
import { leaderboardMax, reverseLeaderboard, targetInput, type LeaderboardInputs, type LeaderboardResult } from '../lib/leaderboard'
import { valueOf } from '../lib/validation'
import { BreakdownRow, NumberField, ResponsiveGrid, SectionCard, StatusBadge } from './ui'

const fields = [
  { key: 'best', label: 'Your best Kaggle score' },
  { key: 'cutoff', label: 'Official cutoff score' },
  { key: 'topScore', label: 'Top leaderboard score' },
] as const

export function LeaderboardCard({ id, title, inputs, result, update, cutoffMet, cutoffRule }: {
  id: string
  title: string
  inputs: LeaderboardInputs
  result: LeaderboardResult
  update: (key: keyof LeaderboardInputs, value: string) => void
  cutoffMet: boolean | null
  cutoffRule: string
}) {
  const { leaderboard, best, cutoff, top } = result
  const hasInvalidScore = Object.values(result.fields).some((field) => field.kind === 'invalid')
  const targetValidation = targetInput(inputs.targetLeaderboard)
  const target = valueOf(targetValidation)
  const reverse = target !== null && cutoff !== null && top !== null ? reverseLeaderboard(target, cutoff, top, best) : null

  return (
    <SectionCard id={id} title={title} icon={BarChart3} description="Enter the scores from your Kaggle competition to calculate marks.">
      <ResponsiveGrid minWidth={142} maxColumns={3} breakpoint={600} gap={2}>
        {fields.map(({ key, label }) => (
          <NumberField key={key} label={label} raw={inputs[key]} onChange={(value) => update(key, value)} validation={result.fields[key]} />
        ))}
      </ResponsiveGrid>
      <VStack className="leaderboard-result" gap={2} padding={3}>
        <HStack justify="between" align="center" wrap="wrap" gap={2}>
          <VStack gap={0.5}>
            <Text type="supporting">Leaderboard marks</Text>
            <HStack gap={1} align="center">
              <Text type="display-3" color="accent" hasTabularNumbers>{marks(leaderboard?.marks ?? null)}</Text>
              <Text color="secondary">/ {leaderboardMax}</Text>
            </HStack>
          </VStack>
          <StatusBadge
            status={hasInvalidScore || cutoffMet === false ? 'unmet' : cutoffMet ? 'met' : 'pending'}
            label={hasInvalidScore ? 'Check scores' : cutoffMet === null ? 'Awaiting scores' : cutoffMet ? 'Cutoff met' : 'Cutoff not met'}
          />
        </HStack>
        {leaderboard && (
          <ProgressBar label="Share of leaderboard marks earned" value={leaderboard.percentage} hasValueLabel formatValueLabel={(value) => `${marks(value)}%`} />
        )}
        <Text type="code" as="p" wordBreak="break-word" color="secondary">
          {leaderboard
            ? `${leaderboardMax} × (${inputs.best.trim()} − ${inputs.cutoff.trim()}) ÷ (${inputs.topScore.trim()} − ${inputs.cutoff.trim()})${leaderboard.marks > 0 ? ` = ${marks(leaderboard.marks)}` : ''}`
            : `${leaderboardMax} × (Your score − Cutoff) ÷ (Top score − Cutoff)`}
        </Text>
        <Text type="supporting">{cutoffRule} Scores at or below the cutoff earn zero marks.</Text>
      </VStack>
      <Divider />
      <Collapsible defaultIsOpen={false} trigger={<Text weight="semibold">Reverse leaderboard calculator</Text>}>
        <VStack gap={2} paddingBlockStart={2}>
          <NumberField
            label={`Target leaderboard marks (out of ${leaderboardMax})`}
            raw={inputs.targetLeaderboard}
            onChange={(value) => update('targetLeaderboard', value)}
            validation={targetValidation}
          />
          {cutoff === null || top === null
            ? <Text type="supporting">Enter a valid cutoff and top score to calculate your target.</Text>
            : <>
                <BreakdownRow
                  label="Required Kaggle score"
                  value={reverse ? String(Number(reverse.required.toPrecision(15))) : '—'}
                  strong
                />
                <BreakdownRow label="Current Kaggle score" value={best === null ? '—' : inputs.best.trim()} />
                <BreakdownRow label="Improvement needed" value={reverse?.improvement == null ? '—' : String(Number(reverse.improvement.toPrecision(12)))} />
                {reverse?.achieved === true && <Text type="supporting">Score target reached</Text>}
              </>}
        </VStack>
      </Collapsible>
    </SectionCard>
  )
}
