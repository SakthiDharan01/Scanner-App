import { request } from './client';
import type { ShortlistInvite, VerifyQrRequest, VerifyQrResponse } from './types';

export function verifyQr(payload: VerifyQrRequest, scanKey: string) {
  return request<VerifyQrResponse>('/api/event/verify-qr', {
    method: 'POST',
    headers: {
      'x-scan-key': scanKey,
    },
    body: payload,
  });
}

export async function getShortlist(adminKey: string) {
  const query = new URLSearchParams({ adminKey }).toString();
  return request<{ success: boolean; invites: ShortlistInvite[] }>(`/api/admin/shortlist?${query}`);
}

export function createShortlistTeam(
  payload: {
    teamName: string;
    leaderName: string;
    leaderEmail?: string;
    teamSize: number;
  },
  adminKey: string
) {
  return request<{ success: boolean; paymentLink: string }>('/api/admin/shortlist', {
    method: 'POST',
    body: {
      ...payload,
      adminKey,
    },
  });
}

export function deleteShortlistTeam(id: string, adminKey: string) {
  return request<{ success: boolean; id: string }>('/api/admin/shortlist', {
    method: 'DELETE',
    body: {
      id,
      adminKey,
    },
  });
}

export function verifyPaidTeam(id: string, adminKey: string) {
  return request<{ success: boolean; emailSent: boolean; warning?: string | null }>('/api/admin/shortlist/verify', {
    method: 'POST',
    body: {
      id,
      adminKey,
    },
  });
}

export function resendPaymentEmail(id: string, adminKey: string) {
  return request<{ success: boolean; sentTo: string; paymentLink: string }>('/api/admin/shortlist/send-payment-email', {
    method: 'POST',
    body: {
      id,
      adminKey,
    },
  });
}
