export type ApiErrorShape = {
  error?: string;
  reason?: string;
  message?: string;
  valid?: boolean;
};

export type VerifyQrRequest =
  | { qrData: string }
  | { inviteId: string; token: string };

export type VerifyQrResponse = {
  valid: boolean;
  reason?: string;
  team?: {
    id: string;
    teamName: string;
    leaderName: string;
    leaderEmail: string | null;
    teamSize: number;
  };
  entry?: {
    token: string;
    expiresAt: string;
  };
};

export type ShortlistInvite = {
  id: string;
  team_name: string;
  leader_name: string;
  leader_email: string | null;
  team_size: number;
  payment_status: 'pending' | 'paid' | 'verified' | 'rejected' | null;
  payment_image_url: string | null;
  submitted_team_details: {
    leader?: { name?: string; email?: string };
    members?: Array<{ name?: string }>;
  } | null;
  verification_email_status: 'sent' | 'failed' | null;
  verification_email_error: string | null;
  entry_qr_expires_at: string | null;
  created_at: string;
};
