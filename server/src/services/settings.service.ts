import { Settings, ISettings } from '../models/Settings';
import { env } from '../config/env';

let cachedSettingsId: string | null = null;

export async function getSettings(): Promise<ISettings> {
  if (cachedSettingsId) {
    const existing = await Settings.findById(cachedSettingsId);
    if (existing) return existing;
  }

  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({
      restaurantName: env.restaurantDefaults.name,
      gstPercent: env.restaurantDefaults.gstPercent,
      serviceChargePercent: env.restaurantDefaults.serviceChargePercent,
      packagingFee: env.restaurantDefaults.packagingFee,
    });
  }
  cachedSettingsId = settings.id;
  return settings;
}

export async function updateSettings(patch: Partial<ISettings>): Promise<ISettings> {
  const settings = await getSettings();
  Object.assign(settings, patch);
  await settings.save();
  return settings;
}
