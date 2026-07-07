import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type AuthRole = 'admin' | 'representative' | 'member';
export type AccountStatus = 'pending' | 'approved';
export type AccountState = 'active' | 'suspended' | 'deactivated' | 'removed';
export type RepresentativeRequestStatus = 'none' | 'requested' | 'approved';
export type AccountHistoryEvent =
  | 'login'
  | 'password_setup'
  | 'password_change'
  | 'password_reset'
  | 'credentials_issued'
  | 'suspended'
  | 'deactivated'
  | 'removed'
  | 'reverted';

export const ADMIN_USER_ID = 'admin';
export const ADMIN_PASSWORD = 'admin123';
export const SUPER_ADMIN_ID = ADMIN_USER_ID;
export const SUPER_ADMIN_PASSWORD = ADMIN_PASSWORD;

export type AccountHistoryEntry = {
  atISO: string;
  event: AccountHistoryEvent;
  actor?: 'admin' | 'representative' | 'system';
  note?: string;
};

export type UserAccount = {
  userId: string;
  password: string;
  role: AuthRole;
  status: AccountStatus;
  accountState: AccountState;
  passwordResetRequired: boolean;
  fullName: string;
  email: string;
  mobileNumber: string;
  address: string;
  churchName: string;
  familyHeadName: string;
  relationship: string;
  profilePhoto: string;
  proofDocument: string;
  representativeRequestStatus: RepresentativeRequestStatus;
  generatedRepresentativeId?: string;
  generatedRepresentativePassword?: string;
  sourceMemberId?: string;
  credentialIssuedAt?: string;
  passwordChangedAt?: string;
  lastLoginAt?: string;
  loginHistory: AccountHistoryEntry[];
};

export type AuthSession = {
  role: AuthRole;
  userId: string;
  authToken: string;
  needsPasswordSetup?: boolean;
  passwordSetupReason?: 'first_login' | 'admin_reset';
};

type PasswordResetChallenge = {
  otp: string;
  expiresAt: number;
};

type MemberRegistrationInput = {
  fullName: string;
  email: string;
  mobileNumber: string;
  address: string;
  churchName: string;
  familyHeadName: string;
  relationship: string;
  profilePhoto: string;
  password: string;
  confirmPassword: string;
  proofDocument: string;
};

type RepresentativeCredentialInput = {
  representativeUserId?: string;
  representativePassword?: string;
  requirePasswordChange?: boolean;
};

type AuthResult = {
  ok: boolean;
  message: string;
};

type PasswordResetResult = AuthResult & {
  otp?: string;
};

type AuthState = {
  isHydrated: boolean;
  isAuthenticated: boolean;
  currentSession: AuthSession | null;
  currentAccount: UserAccount | null;
  accounts: UserAccount[];
  roleSessions: Partial<Record<AuthRole, AuthSession>>;
  login: (userId: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  registerMember: (input: MemberRegistrationInput) => Promise<AuthResult & { userId?: string }>;
  requestRepresentativeAccess: () => Promise<AuthResult>;
  approvePendingMember: (userId: string) => Promise<AuthResult>;
  approveRepresentativeRequest: (
    memberUserId: string,
    credentials?: RepresentativeCredentialInput,
  ) => Promise<AuthResult & { representativeUserId?: string; representativePassword?: string }>;
  resetRepresentativePassword: (representativeUserId: string) => Promise<AuthResult & { representativePassword?: string }>;
  changeRepresentativePassword: (representativeUserId: string, newPassword: string, confirmPassword: string) => Promise<AuthResult>;
  suspendRepresentativeAccount: (representativeUserId: string) => Promise<AuthResult>;
  deactivateRepresentativeAccount: (representativeUserId: string) => Promise<AuthResult>;
  removeRepresentativeAccess: (representativeUserId: string) => Promise<AuthResult>;
  revertRepresentativeToMember: (representativeUserId: string) => Promise<AuthResult>;
  completeRepresentativePasswordSetup: (newPassword: string, confirmPassword: string) => Promise<AuthResult>;
  requestPasswordReset: (userId: string, verification?: { churchName?: string }) => Promise<PasswordResetResult>;
  confirmPasswordReset: (userId: string, otp: string, newPassword: string, confirmPassword: string) => Promise<AuthResult>;
};

const AUTH_STORAGE_KEY = 'faithconnect_auth_state_v5';
const LEGACY_SESSION_KEY = 'faithconnect_session_v2';
const LEGACY_ADMIN_SESSION_KEY = 'faithconnect_admin_session_v1';
const OTP_TTL_MS = 10 * 60 * 1000;
const HISTORY_LIMIT = 25;

const buildToken = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const buildOtp = () => `${Math.floor(100000 + Math.random() * 900000)}`;

const normalize = (value: string) => value.trim().toLowerCase();
const nowIso = () => new Date().toISOString();

export const getRoleLabel = (role?: AuthRole | null) => {
  switch (role) {
    case 'admin':
      return 'Admin';
    case 'representative':
      return 'Church Representative';
    case 'member':
      return 'Member';
    default:
      return 'User';
  }
};

const getAccountStateLabel = (state: AccountState) => {
  switch (state) {
    case 'active':
      return 'Active';
    case 'suspended':
      return 'Suspended';
    case 'deactivated':
      return 'Deactivated';
    case 'removed':
      return 'Removed';
    default:
      return 'Active';
  }
};

export const getRepresentativeStateLabel = getAccountStateLabel;

const buildUniqueUserId = (prefix: 'MBR' | 'REP', accounts: UserAccount[]) => {
  const existing = new Set(accounts.map(account => account.userId.toLowerCase()));
  let next = '';

  do {
    next = `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  } while (existing.has(next.toLowerCase()));

  return next;
};

const normalizeHistoryEntry = (entry: unknown): AccountHistoryEntry | null => {
  if (!entry || typeof entry !== 'object') {
    return null;
  }

  const candidate = entry as Partial<AccountHistoryEntry> & { event?: string; atISO?: string };
  if (typeof candidate.atISO !== 'string' || typeof candidate.event !== 'string') {
    return null;
  }

  return {
    atISO: candidate.atISO,
    event: candidate.event as AccountHistoryEvent,
    actor:
      candidate.actor === 'admin' || candidate.actor === 'representative' || candidate.actor === 'system'
        ? candidate.actor
        : undefined,
    note: typeof candidate.note === 'string' ? candidate.note : undefined,
  };
};

const normalizeHistory = (history: unknown): AccountHistoryEntry[] => {
  if (!Array.isArray(history)) {
    return [];
  }

  return history.map(normalizeHistoryEntry).filter((entry): entry is AccountHistoryEntry => Boolean(entry));
};

type PersistedUserAccount = Partial<Omit<UserAccount, 'userId' | 'password' | 'role' | 'status' | 'fullName' | 'email' | 'mobileNumber' | 'address' | 'churchName' | 'familyHeadName' | 'relationship' | 'profilePhoto' | 'proofDocument' | 'representativeRequestStatus'>> &
  Pick<
    UserAccount,
    | 'userId'
    | 'password'
    | 'role'
    | 'status'
    | 'fullName'
    | 'email'
    | 'mobileNumber'
    | 'address'
    | 'churchName'
    | 'familyHeadName'
    | 'relationship'
    | 'profilePhoto'
    | 'proofDocument'
    | 'representativeRequestStatus'
  >;

const VALID_ACCOUNT_STATES: AccountState[] = ['active', 'suspended', 'deactivated', 'removed'];
const toAccountState = (v: unknown): AccountState =>
  VALID_ACCOUNT_STATES.includes(v as AccountState) ? (v as AccountState) : 'active';

const normalizeAccount = (account: PersistedUserAccount): UserAccount => ({
  userId: account.userId,
  password: account.password,
  role: account.role,
  status: account.status,
  accountState: toAccountState(account.accountState),
  passwordResetRequired: account.passwordResetRequired ?? false,
  fullName: account.fullName,
  email: account.email,
  mobileNumber: account.mobileNumber,
  address: account.address,
  churchName: account.churchName,
  familyHeadName: account.familyHeadName,
  relationship: account.relationship,
  profilePhoto: account.profilePhoto,
  proofDocument: account.proofDocument,
  representativeRequestStatus: account.representativeRequestStatus,
  generatedRepresentativeId: account.generatedRepresentativeId,
  generatedRepresentativePassword: account.generatedRepresentativePassword,
  sourceMemberId: account.sourceMemberId,
  credentialIssuedAt: account.credentialIssuedAt,
  passwordChangedAt: account.passwordChangedAt,
  lastLoginAt: account.lastLoginAt,
  loginHistory: normalizeHistory(account.loginHistory),
});

const addHistoryEntry = (account: UserAccount, entry: AccountHistoryEntry): UserAccount => ({
  ...account,
  loginHistory: [...account.loginHistory, entry].slice(-HISTORY_LIMIT),
});

const createSeedAccounts = (): UserAccount[] => [
  normalizeAccount({
    userId: ADMIN_USER_ID,
    password: ADMIN_PASSWORD,
    role: 'admin',
    status: 'approved',
    fullName: 'System Administrator',
    email: 'admin@faithconnect.local',
    mobileNumber: '+1 555 000 0001',
    address: 'Head Office',
    churchName: 'FaithConnect Central',
    familyHeadName: 'System Account',
    relationship: 'Administrator',
    profilePhoto: '',
    proofDocument: '',
    representativeRequestStatus: 'none',
  }),
  normalizeAccount({
    userId: 'REP-1001',
    password: 'rep12345',
    role: 'representative',
    status: 'approved',
    fullName: 'Grace Representative',
    email: 'rep@faithconnect.local',
    mobileNumber: '+1 555 000 0002',
    address: 'Grace Community Church',
    churchName: 'Grace Community Church',
    familyHeadName: 'Grace Fellowship',
    relationship: 'Church Representative',
    profilePhoto: '',
    proofDocument: '',
    representativeRequestStatus: 'approved',
    sourceMemberId: 'mem-1',
    accountState: 'active',
    passwordResetRequired: false,
    credentialIssuedAt: nowIso(),
    passwordChangedAt: nowIso(),
    loginHistory: [
      {
        atISO: nowIso(),
        event: 'credentials_issued',
        actor: 'admin',
        note: 'Seed representative account.',
      },
    ],
  }),
  normalizeAccount({
    userId: 'mem-1',
    password: 'member123',
    role: 'member',
    status: 'approved',
    fullName: 'Grace Mathew',
    email: 'grace@example.com',
    mobileNumber: '+1 (555) 214-8097',
    address: '12 Faith Street',
    churchName: 'Grace Community Church',
    familyHeadName: 'Joseph Mathew',
    relationship: 'Daughter',
    profilePhoto: '',
    proofDocument: '',
    representativeRequestStatus: 'none',
  }),
  normalizeAccount({
    userId: 'mem-2',
    password: 'staff123',
    role: 'member',
    status: 'approved',
    fullName: 'Daniel Joseph',
    email: 'daniel@example.com',
    mobileNumber: '+1 (555) 711-2840',
    address: '15 Hope Street',
    churchName: 'Grace Community Church',
    familyHeadName: 'Daniel Joseph',
    relationship: 'Head',
    profilePhoto: '',
    proofDocument: '',
    representativeRequestStatus: 'none',
  }),
  normalizeAccount({
    userId: 'mem-3',
    password: 'member123',
    role: 'member',
    status: 'approved',
    fullName: 'Sarah Williams',
    email: 'sarah@example.com',
    mobileNumber: '+1 (555) 630-1188',
    address: '22 Grace Avenue',
    churchName: 'Hope Fellowship',
    familyHeadName: 'Thomas Williams',
    relationship: 'Daughter',
    profilePhoto: '',
    proofDocument: '',
    representativeRequestStatus: 'none',
  }),
  normalizeAccount({
    userId: 'mem-4',
    password: 'staff123',
    role: 'member',
    status: 'approved',
    fullName: 'Michael Thomas',
    email: 'michael@example.com',
    mobileNumber: '+1 (555) 402-9355',
    address: '18 Life Road',
    churchName: 'New Life Chapel',
    familyHeadName: 'Michael Thomas',
    relationship: 'Head',
    profilePhoto: '',
    proofDocument: '',
    representativeRequestStatus: 'none',
  }),
  normalizeAccount({
    userId: 'mem-5',
    password: 'member123',
    role: 'member',
    status: 'approved',
    fullName: 'Rebecca Paul',
    email: 'rebecca@example.com',
    mobileNumber: '+1 (555) 819-4402',
    address: '9 Peace Crescent',
    churchName: 'Hope Fellowship',
    familyHeadName: 'Paul Samuel',
    relationship: 'Wife',
    profilePhoto: '',
    proofDocument: '',
    representativeRequestStatus: 'none',
  }),
  normalizeAccount({
    userId: 'MBR-2001',
    password: 'pending123',
    role: 'member',
    status: 'pending',
    fullName: 'Pending Member',
    email: 'pending.member@example.com',
    mobileNumber: '+1 555 000 0004',
    address: '32 Hope Avenue',
    churchName: 'Hope Fellowship',
    familyHeadName: 'Pending Family Head',
    relationship: 'Member',
    profilePhoto: '',
    proofDocument: '',
    representativeRequestStatus: 'none',
  }),
  normalizeAccount({
    userId: 'MBR-2002',
    password: 'member123',
    role: 'member',
    status: 'approved',
    fullName: 'Jane Doe',
    email: 'jane@example.com',
    mobileNumber: '+1 555 000 0005',
    address: '42 Main St',
    churchName: 'Grace Community Church',
    familyHeadName: 'John Doe',
    relationship: 'Wife',
    profilePhoto: '',
    proofDocument: '',
    representativeRequestStatus: 'requested',
    accountState: 'active'
  }),
];

const AuthContext = createContext<AuthState | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [currentSession, setCurrentSession] = useState<AuthSession | null>(null);
  const [roleSessions, setRoleSessions] = useState<Partial<Record<AuthRole, AuthSession>>>({});
  const [resetChallenges, setResetChallenges] = useState<Record<string, PasswordResetChallenge>>({});
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<{
            accounts: PersistedUserAccount[];
            currentSession: AuthSession | null;
            roleSessions: Partial<Record<AuthRole, AuthSession>>;
          }>;

          if (Array.isArray(parsed.accounts) && parsed.accounts.length > 0) {
            if (!cancelled) {
              setAccounts(parsed.accounts.map(normalizeAccount));
              setCurrentSession(parsed.currentSession ?? null);
              setRoleSessions(parsed.roleSessions ?? {});
            }
            return;
          }
        }

        const legacyRaw =
          (await AsyncStorage.getItem(LEGACY_SESSION_KEY)) ?? (await AsyncStorage.getItem(LEGACY_ADMIN_SESSION_KEY));
        if (legacyRaw) {
          await AsyncStorage.removeItem(LEGACY_SESSION_KEY);
          await AsyncStorage.removeItem(LEGACY_ADMIN_SESSION_KEY);
        }

        if (!cancelled) {
          setAccounts(createSeedAccounts());
          setCurrentSession(null);
          setRoleSessions({});
        }
      } catch {
        if (!cancelled) {
          setAccounts(createSeedAccounts());
          setCurrentSession(null);
          setRoleSessions({});
        }
      } finally {
        if (!cancelled) {
          setIsHydrated(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    AsyncStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        accounts,
        currentSession,
        roleSessions,
      }),
    ).catch(() => undefined);
  }, [accounts, currentSession, isHydrated, roleSessions]);

  const currentAccount = useMemo(
    () => accounts.find(account => account.userId === currentSession?.userId && account.role === currentSession?.role) ?? null,
    [accounts, currentSession],
  );

  const updateRepresentativeSessionIfCurrent = useCallback(
    (representativeUserId: string, updater: (session: AuthSession) => AuthSession) => {
      const matches = (session?: AuthSession | null) =>
        Boolean(session && session.role === 'representative' && normalize(session.userId) === normalize(representativeUserId));

      setCurrentSession(prev => (matches(prev) ? updater(prev as AuthSession) : prev));
      setRoleSessions(prev => {
        if (!matches(prev.representative)) {
          return prev;
        }

        return {
          ...prev,
          representative: updater(prev.representative as AuthSession),
        };
      });
    },
    [],
  );

  const clearRepresentativeSessionIfCurrent = useCallback((representativeUserId: string) => {
    const matches = (session?: AuthSession | null) =>
      Boolean(session && session.role === 'representative' && normalize(session.userId) === normalize(representativeUserId));

    setCurrentSession(prev => (matches(prev) ? null : prev));
    setRoleSessions(prev => {
      if (!matches(prev.representative)) {
        return prev;
      }

      const next = { ...prev };
      delete next.representative;
      return next;
    });
  }, []);

  const requestRepresentativeAccess = useCallback(async () => {
    if (currentSession?.role !== 'member') {
      return { ok: false, message: 'Representative requests are available from an approved member account.' };
    }

    const account = accounts.find(item => item.userId === currentSession.userId && item.role === 'member');
    if (!account) {
      return { ok: false, message: 'Current member account was not found.' };
    }

    if (account.status !== 'approved') {
      return { ok: false, message: 'Only approved members can request representative access.' };
    }

    if (account.representativeRequestStatus === 'requested') {
      return { ok: false, message: 'Your representative request is already pending.' };
    }

    if (account.representativeRequestStatus === 'approved' || account.generatedRepresentativeId) {
      return { ok: false, message: 'Representative access has already been approved.' };
    }

    setAccounts(prev =>
      prev.map(item =>
        item.userId === account.userId && item.role === 'member'
          ? { ...item, representativeRequestStatus: 'requested' }
          : item,
      ),
    );

    return { ok: true, message: 'Representative request submitted for admin review.' };
  }, [accounts, currentSession]);

  const login = useCallback(
    async (userId: string, password: string) => {
      const cleanUserId = userId.trim();
      const cleanPassword = password.trim();

      if (!cleanUserId || !cleanPassword) {
        return { ok: false, message: 'User ID and password are required.' };
      }

      const account = accounts.find(item => normalize(item.userId) === normalize(cleanUserId));
      if (!account || account.password !== cleanPassword) {
        return { ok: false, message: 'Invalid credentials.' };
      }

      if (account.role !== 'admin') {
        if (account.status !== 'approved') {
          return { ok: false, message: 'This account is pending approval.' };
        }

        if (account.accountState === 'suspended') {
          return { ok: false, message: 'This account is suspended.' };
        }

        if (account.accountState === 'deactivated') {
          return { ok: false, message: 'This account is deactivated.' };
        }

        if (account.accountState === 'removed') {
          return { ok: false, message: 'This account has been removed.' };
        }
      }

      const nextSession: AuthSession = {
        role: account.role,
        userId: account.userId,
        authToken: buildToken(),
        needsPasswordSetup: account.role === 'representative' && account.passwordResetRequired,
        passwordSetupReason: account.role === 'representative' && account.passwordResetRequired ? 'first_login' : undefined,
      };

      const loginEntry: AccountHistoryEntry = {
        atISO: nowIso(),
        event: 'login',
        actor: account.role === 'admin' ? 'admin' : account.role === 'representative' ? 'representative' : 'system',
        note: nextSession.needsPasswordSetup ? 'Representative must create a new secure password.' : undefined,
      };

      setAccounts(prev =>
        prev.map(item =>
          item.userId === account.userId && item.role === account.role
            ? {
                ...addHistoryEntry(item, loginEntry),
                lastLoginAt: loginEntry.atISO,
              }
            : item,
        ),
      );
      setCurrentSession(nextSession);
      setRoleSessions(prev => ({ ...prev, [account.role]: nextSession }));

      return {
        ok: true,
        message:
          account.role === 'representative' && nextSession.needsPasswordSetup
            ? 'Representative login successful. Please create a new secure password.'
            : `${getRoleLabel(account.role)} login successful.`,
      };
    },
    [accounts],
  );

  const logout = useCallback(async () => {
    if (!currentSession) {
      return;
    }

    const sessionToClear = currentSession;
    setCurrentSession(null);
    setRoleSessions(prev => {
      const next = { ...prev };
      delete next[sessionToClear.role];
      return next;
    });
    setResetChallenges({});
  }, [currentSession]);

  const registerMember = useCallback(
    async (input: MemberRegistrationInput) => {
      const fullName = input.fullName.trim();
      const email = input.email.trim();
      const mobileNumber = input.mobileNumber.trim();
      const address = input.address.trim();
      const churchName = input.churchName.trim();
      const familyHeadName = input.familyHeadName.trim();
      const relationship = input.relationship.trim();
      const profilePhoto = input.profilePhoto.trim();
      const proofDocument = input.proofDocument.trim();
      const password = input.password.trim();
      const confirmPassword = input.confirmPassword.trim();

      if (
        !fullName ||
        !email ||
        !mobileNumber ||
        !address ||
        !churchName ||
        !familyHeadName ||
        !relationship ||
        !password ||
        !confirmPassword
      ) {
        return { ok: false, message: 'Please complete every required member registration field.' };
      }

      if (password !== confirmPassword) {
        return { ok: false, message: 'Passwords do not match.' };
      }

      const normalizedEmail = normalize(email);
      const normalizedMobile = normalize(mobileNumber);
      if (accounts.some(account => normalize(account.email) === normalizedEmail)) {
        return { ok: false, message: 'That email address is already registered.' };
      }

      if (accounts.some(account => normalize(account.mobileNumber) === normalizedMobile)) {
        return { ok: false, message: 'That mobile number is already registered.' };
      }

      const userId = buildUniqueUserId('MBR', accounts);
      const nextAccount: UserAccount = {
        userId,
        password,
        role: 'member',
        status: 'pending',
        accountState: 'active',
        passwordResetRequired: false,
        fullName,
        email,
        mobileNumber,
        address,
        churchName,
        familyHeadName,
        relationship,
        profilePhoto,
        proofDocument,
        representativeRequestStatus: 'none',
        loginHistory: [],
      };

      setAccounts(prev => [nextAccount, ...prev]);
      return { ok: true, message: 'Member registration submitted and is pending approval.', userId };
    },
    [accounts],
  );

  const approvePendingMember = useCallback(
    async (userId: string) => {
      if (currentSession?.role !== 'admin') {
        return { ok: false, message: 'Admin access required.' };
      }

      const cleanUserId = userId.trim();
      const target = accounts.find(account => account.role === 'member' && normalize(account.userId) === normalize(cleanUserId));
      if (!target) {
        return { ok: false, message: 'Pending member not found.' };
      }

      if (target.status === 'approved') {
        return { ok: true, message: 'Member is already approved.' };
      }

      setAccounts(prev =>
        prev.map(account =>
          account.userId === target.userId && account.role === 'member'
            ? { ...account, status: 'approved', accountState: 'active', passwordResetRequired: false }
            : account,
        ),
      );

      return { ok: true, message: 'Member approved successfully.' };
    },
    [accounts, currentSession?.role],
  );

  const approveRepresentativeRequest = useCallback(
    async (memberUserId: string, credentials?: RepresentativeCredentialInput) => {
      if (currentSession?.role !== 'admin') {
        return { ok: false, message: 'Admin access required.' };
      }

      const cleanUserId = memberUserId.trim();
      const member = accounts.find(account => account.role === 'member' && normalize(account.userId) === normalize(cleanUserId));
      if (!member) {
        return { ok: false, message: 'Approved member not found.' };
      }

      if (member.status !== 'approved') {
        return { ok: false, message: 'The member must be approved before promotion to representative.' };
      }

      if (member.representativeRequestStatus !== 'requested' && !member.generatedRepresentativeId) {
        return { ok: false, message: 'No representative request is pending for this member.' };
      }

      const generatedRepresentativeId =
        credentials?.representativeUserId?.trim() || member.generatedRepresentativeId || buildUniqueUserId('REP', accounts);
      const generatedRepresentativePassword =
        credentials?.representativePassword?.trim() || member.generatedRepresentativePassword || `Rep@${buildOtp()}`;
      const requirePasswordChange = credentials?.requirePasswordChange ?? true;

      const matchingAccount = accounts.find(
        account => account.role === 'representative' && normalize(account.userId) === normalize(generatedRepresentativeId),
      );
      const passwordIssuedAt = nowIso();
      const nextRepresentativeAccount: UserAccount = normalizeAccount({
        userId: generatedRepresentativeId,
        password: generatedRepresentativePassword,
        role: 'representative',
        status: 'approved',
        accountState: 'active',
        passwordResetRequired: requirePasswordChange,
        fullName: member.fullName,
        email: member.email,
        mobileNumber: member.mobileNumber,
        address: member.address,
        churchName: member.churchName,
        familyHeadName: member.familyHeadName,
        relationship: member.relationship,
        profilePhoto: member.profilePhoto,
        proofDocument: member.proofDocument,
        representativeRequestStatus: 'approved',
        sourceMemberId: member.userId,
        generatedRepresentativeId,
        generatedRepresentativePassword,
        credentialIssuedAt: passwordIssuedAt,
        passwordChangedAt: requirePasswordChange ? undefined : passwordIssuedAt,
        loginHistory: [
          {
            atISO: passwordIssuedAt,
            event: 'credentials_issued',
            actor: 'admin',
            note: 'Representative credentials created by admin.',
          },
        ],
      });

      setAccounts(prev => {
        const next = prev.map(account => {
          if (account.userId === member.userId && account.role === 'member') {
            return {
              ...account,
              representativeRequestStatus: 'approved' as const,
              generatedRepresentativeId,
              generatedRepresentativePassword,
            };
          }

          if (matchingAccount && account.userId === matchingAccount.userId && account.role === 'representative') {
            return {
              ...account,
              password: generatedRepresentativePassword,
              accountState: 'active' as AccountState,
              passwordResetRequired: requirePasswordChange,
              fullName: member.fullName,
              email: member.email,
              mobileNumber: member.mobileNumber,
              address: member.address,
              churchName: member.churchName,
              familyHeadName: member.familyHeadName,
              relationship: member.relationship,
              profilePhoto: member.profilePhoto,
              proofDocument: member.proofDocument,
              representativeRequestStatus: 'approved' as RepresentativeRequestStatus,
              sourceMemberId: member.userId,
              generatedRepresentativeId,
              generatedRepresentativePassword,
              credentialIssuedAt: passwordIssuedAt,
              passwordChangedAt: requirePasswordChange ? account.passwordChangedAt : passwordIssuedAt,
              loginHistory: [...account.loginHistory, nextRepresentativeAccount.loginHistory[0]].slice(-HISTORY_LIMIT),
            };
          }

          return account;
        });

        if (matchingAccount) {
          return next;
        }

        return [nextRepresentativeAccount, ...next];
      });

      return {
        ok: true,
        message: 'Representative credentials generated successfully.',
        representativeUserId: generatedRepresentativeId,
        representativePassword: generatedRepresentativePassword,
      };
    },
    [accounts, currentSession?.role],
  );

  const resetRepresentativePassword = useCallback(
    async (representativeUserId: string) => {
      if (currentSession?.role !== 'admin') {
        return { ok: false, message: 'Admin access required.' };
      }

      const cleanUserId = representativeUserId.trim();
      const target = accounts.find(account => account.role === 'representative' && normalize(account.userId) === normalize(cleanUserId));
      if (!target) {
        return { ok: false, message: 'Representative account not found.' };
      }

      if (target.accountState === 'removed') {
        return { ok: false, message: 'Removed representative accounts cannot be reset.' };
      }

      const temporaryPassword = `Rep@${buildOtp()}`;
      const updatedAt = nowIso();

      setAccounts(prev =>
        prev.map(account => {
          if (account.userId === target.userId && account.role === 'representative') {
            return {
              ...account,
              password: temporaryPassword,
              passwordResetRequired: true,
              credentialIssuedAt: updatedAt,
              passwordChangedAt: updatedAt,
              loginHistory: addHistoryEntry(account, {
                atISO: updatedAt,
                event: 'password_reset',
                actor: 'admin',
                note: 'Admin forced a password reset.',
              }).loginHistory,
            };
          }

          if (target.sourceMemberId && account.role === 'member' && account.userId === target.sourceMemberId) {
            return {
              ...account,
              generatedRepresentativePassword: temporaryPassword,
            };
          }

          return account;
        }),
      );

      updateRepresentativeSessionIfCurrent(target.userId, session => ({
        ...session,
        needsPasswordSetup: true,
        passwordSetupReason: 'admin_reset',
      }));

      return {
        ok: true,
        message: 'Representative password reset successfully.',
        representativePassword: temporaryPassword,
      };
    },
    [accounts, currentSession?.role, updateRepresentativeSessionIfCurrent],
  );

  const changeRepresentativePassword = useCallback(
    async (representativeUserId: string, newPassword: string, confirmPassword: string) => {
      const cleanPassword = newPassword.trim();
      const cleanConfirmPassword = confirmPassword.trim();

      if (!cleanPassword || !cleanConfirmPassword) {
        return { ok: false, message: 'Please enter and confirm the new password.' };
      }

      if (cleanPassword !== cleanConfirmPassword) {
        return { ok: false, message: 'Passwords do not match.' };
      }

      const cleanUserId = representativeUserId.trim();
      const target = accounts.find(account => account.role === 'representative' && normalize(account.userId) === normalize(cleanUserId));
      if (!target) {
        return { ok: false, message: 'Representative account not found.' };
      }

      if (
        currentSession?.role !== 'admin' &&
        !(currentSession?.role === 'representative' && normalize(currentSession.userId) === normalize(target.userId))
      ) {
        return { ok: false, message: 'Admin or the current representative account is required.' };
      }

      if (target.accountState === 'removed') {
        return { ok: false, message: 'Removed representative accounts cannot be changed.' };
      }

      const updatedAt = nowIso();

      setAccounts(prev =>
        prev.map(account => {
          if (account.userId === target.userId && account.role === 'representative') {
            return {
              ...account,
              password: cleanPassword,
              passwordResetRequired: false,
              passwordChangedAt: updatedAt,
              loginHistory: addHistoryEntry(account, {
                atISO: updatedAt,
                event: 'password_change',
                actor: currentSession?.role === 'admin' ? 'admin' : 'representative',
                note: 'Representative password updated.',
              }).loginHistory,
            };
          }

          if (target.sourceMemberId && account.role === 'member' && account.userId === target.sourceMemberId) {
            return {
              ...account,
              generatedRepresentativePassword: cleanPassword,
            };
          }

          return account;
        }),
      );

      updateRepresentativeSessionIfCurrent(target.userId, session => ({
        ...session,
        needsPasswordSetup: false,
      }));

      return { ok: true, message: 'Representative password updated successfully.' };
    },
    [accounts, currentSession?.role, currentSession?.userId, updateRepresentativeSessionIfCurrent],
  );

  const suspendRepresentativeAccount = useCallback(
    async (representativeUserId: string) => {
      if (currentSession?.role !== 'admin') {
        return { ok: false, message: 'Admin access required.' };
      }

      const cleanUserId = representativeUserId.trim();
      const target = accounts.find(account => account.role === 'representative' && normalize(account.userId) === normalize(cleanUserId));
      if (!target) {
        return { ok: false, message: 'Representative account not found.' };
      }

      if (target.accountState === 'removed') {
        return { ok: false, message: 'Removed accounts cannot be suspended.' };
      }

      const updatedAt = nowIso();

      setAccounts(prev =>
        prev.map(account =>
          account.userId === target.userId && account.role === 'representative'
            ? {
                ...account,
                accountState: 'suspended',
                loginHistory: addHistoryEntry(account, {
                  atISO: updatedAt,
                  event: 'suspended',
                  actor: 'admin',
                  note: 'Representative account suspended by admin.',
                }).loginHistory,
              }
            : account,
        ),
      );

      clearRepresentativeSessionIfCurrent(target.userId);

      return { ok: true, message: 'Representative account suspended.' };
    },
    [accounts, clearRepresentativeSessionIfCurrent, currentSession?.role],
  );

  const deactivateRepresentativeAccount = useCallback(
    async (representativeUserId: string) => {
      if (currentSession?.role !== 'admin') {
        return { ok: false, message: 'Admin access required.' };
      }

      const cleanUserId = representativeUserId.trim();
      const target = accounts.find(account => account.role === 'representative' && normalize(account.userId) === normalize(cleanUserId));
      if (!target) {
        return { ok: false, message: 'Representative account not found.' };
      }

      if (target.accountState === 'removed') {
        return { ok: false, message: 'Removed accounts cannot be deactivated.' };
      }

      const updatedAt = nowIso();

      setAccounts(prev =>
        prev.map(account =>
          account.userId === target.userId && account.role === 'representative'
            ? {
                ...account,
                accountState: 'deactivated',
                loginHistory: addHistoryEntry(account, {
                  atISO: updatedAt,
                  event: 'deactivated',
                  actor: 'admin',
                  note: 'Representative account deactivated by admin.',
                }).loginHistory,
              }
            : account,
        ),
      );

      clearRepresentativeSessionIfCurrent(target.userId);

      return { ok: true, message: 'Representative account deactivated.' };
    },
    [accounts, clearRepresentativeSessionIfCurrent, currentSession?.role],
  );

  const removeRepresentativeAccess = useCallback(
    async (representativeUserId: string) => {
      if (currentSession?.role !== 'admin') {
        return { ok: false, message: 'Admin access required.' };
      }

      const cleanUserId = representativeUserId.trim();
      const target = accounts.find(account => account.role === 'representative' && normalize(account.userId) === normalize(cleanUserId));
      if (!target) {
        return { ok: false, message: 'Representative account not found.' };
      }

      if (target.accountState === 'removed') {
        return { ok: true, message: 'Representative access is already removed.' };
      }

      const updatedAt = nowIso();

      setAccounts(prev =>
        prev.map(account =>
          account.userId === target.userId && account.role === 'representative'
            ? {
                ...account,
                accountState: 'removed',
                loginHistory: addHistoryEntry(account, {
                  atISO: updatedAt,
                  event: 'removed',
                  actor: 'admin',
                  note: 'Representative access removed by admin.',
                }).loginHistory,
              }
            : account,
        ),
      );

      clearRepresentativeSessionIfCurrent(target.userId);

      return { ok: true, message: 'Representative access removed.' };
    },
    [accounts, clearRepresentativeSessionIfCurrent, currentSession?.role],
  );

  const revertRepresentativeToMember = useCallback(
    async (representativeUserId: string) => {
      if (currentSession?.role !== 'admin') {
        return { ok: false, message: 'Admin access required.' };
      }

      const cleanUserId = representativeUserId.trim();
      const target = accounts.find(account => account.role === 'representative' && normalize(account.userId) === normalize(cleanUserId));
      if (!target) {
        return { ok: false, message: 'Representative account not found.' };
      }

      if (!target.sourceMemberId) {
        return { ok: false, message: 'Source member record is missing for this representative.' };
      }

      const sourceMember = accounts.find(
        account => account.role === 'member' && normalize(account.userId) === normalize(target.sourceMemberId ?? ''),
      );
      if (!sourceMember) {
        return { ok: false, message: 'Original member account could not be found.' };
      }

      const updatedAt = nowIso();

      setAccounts(prev =>
        prev.map(account => {
          if (account.userId === target.userId && account.role === 'representative') {
            return {
              ...account,
              accountState: 'removed',
              loginHistory: addHistoryEntry(account, {
                atISO: updatedAt,
                event: 'reverted',
                actor: 'admin',
                note: 'Representative access reverted back to member role.',
              }).loginHistory,
            };
          }

          if (account.userId === sourceMember.userId && account.role === 'member') {
            return {
              ...account,
              representativeRequestStatus: 'none',
              generatedRepresentativeId: undefined,
              generatedRepresentativePassword: undefined,
            };
          }

          return account;
        }),
      );

      clearRepresentativeSessionIfCurrent(target.userId);

      return { ok: true, message: 'Representative access reverted back to member role.' };
    },
    [accounts, clearRepresentativeSessionIfCurrent, currentSession?.role],
  );

  const completeRepresentativePasswordSetup = useCallback(
    async (newPassword: string, confirmPassword: string) => {
      if (currentSession?.role !== 'representative' || !currentSession.needsPasswordSetup) {
        return { ok: false, message: 'No representative password setup is pending.' };
      }

      const cleanPassword = newPassword.trim();
      const cleanConfirmPassword = confirmPassword.trim();
      if (!cleanPassword || !cleanConfirmPassword) {
        return { ok: false, message: 'Please enter and confirm the new password.' };
      }

      if (cleanPassword !== cleanConfirmPassword) {
        return { ok: false, message: 'Passwords do not match.' };
      }

      const target = accounts.find(
        account => account.role === 'representative' && normalize(account.userId) === normalize(currentSession.userId),
      );
      if (!target) {
        return { ok: false, message: 'Representative account not found.' };
      }

      const updatedAt = nowIso();

      setAccounts(prev =>
        prev.map(account =>
          account.userId === target.userId && account.role === 'representative'
            ? {
                ...account,
                password: cleanPassword,
                passwordResetRequired: false,
                passwordChangedAt: updatedAt,
                loginHistory: addHistoryEntry(account, {
                  atISO: updatedAt,
                  event: 'password_setup',
                  actor: 'representative',
                  note: 'Representative created a secure password on first login.',
                }).loginHistory,
              }
            : account,
        ),
      );

      updateRepresentativeSessionIfCurrent(target.userId, session => ({
        ...session,
        needsPasswordSetup: false,
        passwordSetupReason: undefined,
        authToken: buildToken(),
      }));

      return { ok: true, message: 'Representative password created successfully.' };
    },
    [accounts, currentSession?.role, currentSession?.userId, updateRepresentativeSessionIfCurrent],
  );

  const requestPasswordReset = useCallback(
    async (userId: string, verification?: { churchName?: string }) => {
      const cleanUserId = userId.trim();
      if (normalize(cleanUserId) === normalize(ADMIN_USER_ID)) {
        return { ok: false, message: 'Super Admin password cannot be reset via OTP.' };
      }
      const account = accounts.find(item => normalize(item.userId) === normalize(cleanUserId));
      if (!account) {
        return { ok: false, message: 'No account was found for that User ID.' };
      }

      if (account.role === 'representative') {
        const providedChurch = verification?.churchName?.trim();
        if (!providedChurch) {
          return { ok: false, message: 'Representative identity verification is required.' };
        }

        if (normalize(providedChurch) !== normalize(account.churchName)) {
          return { ok: false, message: 'Representative identity verification failed.' };
        }

        if (account.accountState !== 'active') {
          return { ok: false, message: 'This representative account is not currently active.' };
        }
      }

      const otp = buildOtp();
      setResetChallenges(prev => ({
        ...prev,
        [normalize(cleanUserId)]: {
          otp,
          expiresAt: Date.now() + OTP_TTL_MS,
        },
      }));

      return {
        ok: true,
        message: 'OTP generated for this device demo.',
        otp,
      };
    },
    [accounts],
  );

  const confirmPasswordReset = useCallback(
    async (userId: string, otp: string, newPassword: string, confirmPassword: string) => {
      const cleanUserId = userId.trim();
      if (normalize(cleanUserId) === normalize(ADMIN_USER_ID)) {
        return { ok: false, message: 'Super Admin password cannot be reset.' };
      }
      const challengeKey = normalize(cleanUserId);
      const challenge = resetChallenges[challengeKey];

      if (!challenge) {
        return { ok: false, message: 'Please request a new OTP.' };
      }

      if (Date.now() > challenge.expiresAt) {
        setResetChallenges(prev => {
          const next = { ...prev };
          delete next[challengeKey];
          return next;
        });
        return { ok: false, message: 'OTP expired. Please request a new one.' };
      }

      if (challenge.otp !== otp.trim()) {
        return { ok: false, message: 'Invalid OTP.' };
      }

      if (!newPassword.trim() || !confirmPassword.trim()) {
        return { ok: false, message: 'Please enter and confirm the new password.' };
      }

      if (newPassword.trim() !== confirmPassword.trim()) {
        return { ok: false, message: 'Passwords do not match.' };
      }

      const account = accounts.find(item => normalize(item.userId) === challengeKey);
      if (!account) {
        return { ok: false, message: 'That account no longer exists.' };
      }

      if (account.role === 'representative' && account.accountState !== 'active') {
        return { ok: false, message: 'This representative account is not currently active.' };
      }

      const updatedAt = nowIso();

      setAccounts(prev =>
        prev.map(item =>
          normalize(item.userId) === challengeKey
            ? {
                ...item,
                password: newPassword.trim(),
                passwordResetRequired: false,
                passwordChangedAt: updatedAt,
                loginHistory: addHistoryEntry(item, {
                  atISO: updatedAt,
                  event: 'password_reset',
                  actor: item.role === 'representative' ? 'representative' : 'system',
                  note: 'Password reset completed using OTP verification.',
                }).loginHistory,
              }
            : item,
        ),
      );
      setResetChallenges(prev => {
        const next = { ...prev };
        delete next[challengeKey];
        return next;
      });

      return { ok: true, message: 'Password updated successfully.' };
    },
    [accounts, resetChallenges],
  );

  const value = useMemo<AuthState>(
    () => ({
      isHydrated,
      isAuthenticated: Boolean(currentSession),
      currentSession,
      currentAccount,
      accounts,
      roleSessions,
      login,
      logout,
      registerMember,
      requestRepresentativeAccess,
      approvePendingMember,
      approveRepresentativeRequest,
      resetRepresentativePassword,
      changeRepresentativePassword,
      suspendRepresentativeAccount,
      deactivateRepresentativeAccount,
      removeRepresentativeAccess,
      revertRepresentativeToMember,
      completeRepresentativePasswordSetup,
      requestPasswordReset,
      confirmPasswordReset,
    }),
    [
      accounts,
      approvePendingMember,
      approveRepresentativeRequest,
      changeRepresentativePassword,
      completeRepresentativePasswordSetup,
      confirmPasswordReset,
      currentAccount,
      currentSession,
      deactivateRepresentativeAccount,
      isHydrated,
      login,
      logout,
      registerMember,
      removeRepresentativeAccess,
      requestPasswordReset,
      requestRepresentativeAccess,
      resetRepresentativePassword,
      revertRepresentativeToMember,
      roleSessions,
      suspendRepresentativeAccount,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
