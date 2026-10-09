import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { getSettings } from '../services/settings.service';

export const getPublicSettings = catchAsync(async (_req: Request, res: Response) => {
  const settings = await getSettings();
  res.json({
    data: {
      restaurantName: settings.restaurantName,
      logoUrl: settings.logoUrl,
      contactEmail: settings.contactEmail,
      contactPhone: settings.contactPhone,
      address: settings.address,
      openingHours: settings.openingHours,
      isTaxInclusive: settings.isTaxInclusive,
      gstPercent: settings.gstPercent,
      serviceChargePercent: settings.serviceChargePercent,
      packagingFee: settings.packagingFee,
      acceptingOnlineOrders: settings.acceptingOnlineOrders,
      acceptingReservations: settings.acceptingReservations,
      acceptingBanquetInquiries: settings.acceptingBanquetInquiries,
      privacyPolicyText: settings.privacyPolicyText,
      termsText: settings.termsText,
    },
  });
});
