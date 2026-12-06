export type Tier = 'none' | 'breached' | 'critical' | 'weak' | 'fair' | 'good' | 'excellent'
export interface LevelInfo { index: number; name: string; tier: Tier; color: string; meaning: string; action: string }
export const LEVEL_NAMES = ['Compromised','Exposed','Defenseless','Negligible','Critically Weak','Dangerously Weak','Severely Weak','Extremely Weak','Very Weak','Quite Weak','Weak','Moderately Weak','Fairly Weak','Slightly Weak','Marginally Weak','Borderline','Adequate','Moderate','Fair','Acceptable','Slightly Strong','Fairly Strong','Moderately Strong','Strong','Quite Strong','Very Strong','Extremely Strong','Highly Secure','Fortified','Unbreakable'] as const
const tierOf = (i: number): Tier => i <= 3 ? 'breached' : i <= 9 ? 'critical' : i <= 14 ? 'weak' : i <= 19 ? 'fair' : i <= 24 ? 'good' : 'excellent'
const TEXT: Record<Exclude<Tier, 'none'>, [string, string]> = {
  breached: ['Attackers will guess this almost immediately.', 'Stop using it everywhere and replace it now.'],
  critical: ['Easy to crack with basic tools.', 'Replace it with a long, random password or passphrase.'],
  weak: ['Resists casual guessing but not a determined attacker.', 'Add length and remove predictable patterns.'],
  fair: ['Decent for low-risk accounts, but not for important ones.', 'Lengthen it and add randomness for email, banking and work.'],
  good: ['Hard to crack with today’s tools.', 'Fine to use. Pair it with two-factor authentication.'],
  excellent: ['Practically out of reach for current attackers.', 'Keep it unique and store it in a password manager.'],
}
/** Smooth gradient: red -> orange -> amber -> yellow -> green -> cyan (25) -> violet (29). */
export const getLevelColor = (i: number): string => {
  const c = Math.max(0, Math.min(29, i))
  const hue = c <= 25 ? (c / 25) * 180 : 180 + ((c - 25) / 4) * 90
  return `hsl(${Math.round(hue)} 85% 55%)`
}
export const LEVELS: LevelInfo[] = LEVEL_NAMES.map((name, index) => {
  const tier = tierOf(index) as Exclude<Tier, 'none'>
  return { index, name, tier, color: getLevelColor(index), meaning: TEXT[tier][0], action: TEXT[tier][1] }
})
export const EMPTY_LEVEL: LevelInfo = { index: -1, name: 'No password yet', tier: 'none', color: 'hsl(220 15% 55%)', meaning: 'Type a password to see how strong it is.', action: 'Start typing.' }
export const levelIndexFromScore = (score: number) => Math.max(0, Math.min(29, Math.floor((score * 30) / 100)))
export const getLevel = (score: number): LevelInfo => LEVELS[levelIndexFromScore(score)]
