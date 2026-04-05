import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { env } from '@/core/config/env';

type Role = 'scanner' | 'admin';

const SCAN_KEY_STORAGE = 'prismatic.scan.key';
const ADMIN_KEY_STORAGE = 'prismatic.admin.key';
const ROLE_STORAGE = 'prismatic.role';

type RoleState = {
  role: Role;
  scanKey: string;
  adminKey: string;
  initialized: boolean;
  setRole: (role: Role) => Promise<void>;
  setScanKey: (key: string) => Promise<void>;
  setAdminKey: (key: string) => Promise<void>;
  initialize: () => Promise<void>;
};

export const useRoleStore = create<RoleState>((set, get) => ({
  role: 'scanner',
  scanKey: env.defaultScanKey,
  adminKey: env.defaultAdminKey,
  initialized: false,

  initialize: async () => {
    if (get().initialized) return;

    const [storedRole, storedScanKey, storedAdminKey] = await Promise.all([
      SecureStore.getItemAsync(ROLE_STORAGE),
      SecureStore.getItemAsync(SCAN_KEY_STORAGE),
      SecureStore.getItemAsync(ADMIN_KEY_STORAGE),
    ]);

    set({
      role: storedRole === 'admin' ? 'admin' : 'scanner',
      scanKey: storedScanKey || env.defaultScanKey,
      adminKey: storedAdminKey || env.defaultAdminKey,
      initialized: true,
    });
  },

  setRole: async (role) => {
    set({ role });
    await SecureStore.setItemAsync(ROLE_STORAGE, role);
  },

  setScanKey: async (scanKey) => {
    set({ scanKey });
    await SecureStore.setItemAsync(SCAN_KEY_STORAGE, scanKey);
  },

  setAdminKey: async (adminKey) => {
    set({ adminKey });
    await SecureStore.setItemAsync(ADMIN_KEY_STORAGE, adminKey);
  },
}));
