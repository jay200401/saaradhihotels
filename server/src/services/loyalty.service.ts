import { IUser } from '../models/User';
import { ISettings } from '../models/Settings';
import { LoyaltyTier } from '../utils/constants';

const TIER_THRESHOLDS: { tier: LoyaltyTier; minPoints: number }[] = [
  { tier: 'PLATINUM', minPoints: 5000 },
  { tier: 'GOLD', minPoints: 2000 },
  { tier: 'SILVER', minPoints: 500 },
  { tier: 'BRONZE', minPoints: 0 },
];

export function applyEarnedPoints(user: IUser, grandTotal: number, settings: ISettings) {
  const earned = Math.floor(grandTotal * settings.loyaltyPointsPerCurrency);
  user.loyaltyPoints += earned;
  user.loyaltyTier = TIER_THRESHOLDS.find((t) => user.loyaltyPoints >= t.minPoints)!.tier;
  return earned;
}
