import { adminStats, churches as seedChurches, members as seedMembers } from './sampleData';

export type Permission =
  | 'Church:Create'
  | 'Church:Edit'
  | 'Church:Delete'
  | 'Members:Add'
  | 'Members:Edit'
  | 'Members:Delete'
  | 'Members:AssignToChurch'
  | 'Members:Transfer'
  | 'Attendance:Manage'
  | 'Donations:View'
  | 'Donations:Manage'
  | 'Announcements:Manage'
  | 'Events:Manage'
  | 'Reports:View';

export type Church = {
  id: string;
  name: string;
  city: string;
  pastor: string;
  members: number;
  staff: number;
  status: 'Active' | 'Review';
};

export type MemberRole = 'Church Member' | 'Church Staff';

export type Member = {
  id: string;
  name: string;
  phone: string;
  role: MemberRole;
  churchId: string;
  permissions: Permission[];
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  audienceChurchId: string | 'All';
  createdAtISO: string;
};

export type EventItem = {
  id: string;
  title: string;
  scheduledAtISO: string;
  churchId: string | 'All';
};

export type AttendanceRecord = {
  id: string;
  churchId: string;
  dateISO: string;
  serviceName: string;
  checkedInMemberIds: string[];
};

export type SupportRequestCategory =
  | 'Bug Report'
  | 'Feature Request'
  | 'Content Update'
  | 'Account Issue'
  | 'Other';

export type SupportRequestStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export type SupportRequest = {
  id: string;
  representativeName: string;
  churchName: string;
  category: SupportRequestCategory;
  subject: string;
  description: string;
  status: SupportRequestStatus;
  createdAtISO: string;
};

export type DonationRecord = {
  id: string;
  churchId: string;
  donorMemberId: string;
  amount: number;
  fund: string;
  dateISO: string;
};

export type AdminStats = {
  donations: number;
  attendanceRecords: number;
  upcomingEvents: number;
};

const id = () => `id-${Math.random().toString(16).slice(2)}-${Date.now().toString(16)}`;

export type StoreState = {
  churches: Church[];
  members: Member[];
  announcements: Announcement[];
  events: EventItem[];
  attendance: AttendanceRecord[];
  donations: DonationRecord[];
  supportRequests: SupportRequest[];
};

// Seed store based on existing sampleData.
const initialState: StoreState = {
  churches: seedChurches.map(c => ({ ...c })),
  members: seedMembers.map(m => ({
    ...m,
    permissions: (m.permissions as unknown as Permission[]).slice(),
  })),
  announcements: [
    {
      id: 'ann-1',
      title: 'Sunday Service Time',
      body: 'Morning worship begins at 9:00 AM. Volunteers arrive by 8:15 AM.',
      audienceChurchId: 'All',
      createdAtISO: new Date().toISOString(),
    },
  ],
  events: [
    {
      id: 'ev-1',
      title: 'Youth Fellowship Night',
      scheduledAtISO: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10).toISOString(),
      churchId: 'All',
    },
  ],
  attendance: [
    {
      id: 'att-1',
      churchId: 'church-1',
      dateISO: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(), // 1 week ago
      serviceName: 'Sunday Worship',
      checkedInMemberIds: ['mem-1', 'mem-2'],
    },
    {
      id: 'att-2',
      churchId: 'church-1',
      dateISO: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), // 3 days ago
      serviceName: 'Midweek Bible Study',
      checkedInMemberIds: ['mem-2'],
    },
    {
      id: 'att-3',
      churchId: 'church-1',
      dateISO: new Date().toISOString(), // today
      serviceName: 'Sunday Worship',
      checkedInMemberIds: ['mem-1'],
    },
    {
      id: 'att-4',
      churchId: 'church-2',
      dateISO: new Date().toISOString(),
      serviceName: 'Youth Fellowship',
      checkedInMemberIds: ['mem-3', 'mem-5'],
    },
  ],
  donations: [
    {
      id: 'don-1',
      churchId: seedChurches[0]?.id ?? 'church-1',
      donorMemberId: seedMembers[0]?.id ?? 'mem-1',
      amount: 250,
      fund: 'Building Fund',
      dateISO: new Date().toISOString(),
    },
  ],
  supportRequests: [],
};

let storeState: StoreState = initialState;

export const getStoreState = (): StoreState => storeState;

export const setStoreState = (next: StoreState) => {
  storeState = next;
};

export const getAdminStats = (): AdminStats => {
  // Derive lightweight totals from store.
  const totalDonations = storeState.donations.reduce((sum, d) => sum + d.amount, 0);
  const attendanceRecords = storeState.attendance.length;
  const upcomingEvents = storeState.events.length;
  // fallback to existing sampleData if store is empty
  return {
    donations: totalDonations || adminStats.donations,
    attendanceRecords: attendanceRecords || adminStats.attendanceRecords,
    upcomingEvents: upcomingEvents || adminStats.upcomingEvents,
  };
};

export type ChurchCreateInput = Omit<Church, 'id'>;
export const createChurch = (input: ChurchCreateInput): Church => {
  const next: Church = { id: id(), ...input };
  storeState = { ...storeState, churches: [next, ...storeState.churches] };
  return next;
};

export const updateChurch = (churchId: string, patch: Partial<Omit<Church, 'id'>>): Church | null => {
  const idx = storeState.churches.findIndex(c => c.id === churchId);
  if (idx < 0) return null;
  const updated: Church = { ...storeState.churches[idx], ...patch };
  const churches = storeState.churches.slice();
  churches[idx] = updated;
  storeState = { ...storeState, churches };
  return updated;
};

export const deleteChurch = (churchId: string): boolean => {
  const churches = storeState.churches.filter(c => c.id !== churchId);
  const members = storeState.members.filter(m => m.churchId !== churchId);
  if (churches.length === storeState.churches.length) return false;
  storeState = { ...storeState, churches, members };
  return true;
};

export type MemberCreateInput = Omit<Member, 'id'>;
export const createMember = (input: MemberCreateInput): Member => {
  const next: Member = { id: id(), ...input };
  storeState = { ...storeState, members: [next, ...storeState.members] };
  return next;
};

export const updateMember = (memberId: string, patch: Partial<Omit<Member, 'id'>>): Member | null => {
  const idx = storeState.members.findIndex(m => m.id === memberId);
  if (idx < 0) return null;
  const updated: Member = { ...storeState.members[idx], ...patch };
  const members = storeState.members.slice();
  members[idx] = updated;
  storeState = { ...storeState, members };
  return updated;
};

export const deleteMember = (memberId: string): boolean => {
  const members = storeState.members.filter(m => m.id !== memberId);
  if (members.length === storeState.members.length) return false;
  storeState = { ...storeState, members };
  return true;
};

export const transferMemberToChurch = (memberId: string, targetChurchId: string): Member | null => {
  const member = storeState.members.find(m => m.id === memberId);
  if (!member) return null;
  if (member.churchId === targetChurchId) return member;
  const updated = updateMember(memberId, { churchId: targetChurchId });
  return updated;
};

export const assignMemberToChurch = (memberId: string, targetChurchId: string): Member | null => {
  return transferMemberToChurch(memberId, targetChurchId);
};

export const createAnnouncement = (input: Omit<Announcement, 'id' | 'createdAtISO'>): Announcement => {
  const next: Announcement = {
    id: id(),
    createdAtISO: new Date().toISOString(),
    ...input,
  };
  storeState = { ...storeState, announcements: [next, ...storeState.announcements] };
  return next;
};

export const createEvent = (input: Omit<EventItem, 'id'>): EventItem => {
  const next: EventItem = {
    id: id(),
    ...input,
  };
  storeState = { ...storeState, events: [next, ...storeState.events] };
  return next;
};

export const createSupportRequest = (
  input: Omit<SupportRequest, 'id' | 'createdAtISO' | 'status'>
): SupportRequest => {
  const next: SupportRequest = {
    id: id(),
    status: 'Open',
    createdAtISO: new Date().toISOString(),
    ...input,
  };
  storeState = { ...storeState, supportRequests: [next, ...storeState.supportRequests] };
  return next;
};

export const updateSupportRequestStatus = (
  requestId: string,
  status: SupportRequestStatus
): SupportRequest | null => {
  const idx = storeState.supportRequests.findIndex(r => r.id === requestId);
  if (idx < 0) return null;
  const updated: SupportRequest = { ...storeState.supportRequests[idx], status };
  const supportRequests = storeState.supportRequests.slice();
  supportRequests[idx] = updated;
  storeState = { ...storeState, supportRequests };
  return updated;
};

export const createAttendanceRecord = (
  input: Omit<AttendanceRecord, 'id'>
): AttendanceRecord => {
  const next: AttendanceRecord = {
    id: id(),
    ...input,
  };
  storeState = { ...storeState, attendance: [next, ...storeState.attendance] };
  return next;
};

export const updateAttendanceRecord = (
  recordId: string,
  checkedInMemberIds: string[]
): AttendanceRecord | null => {
  const idx = storeState.attendance.findIndex(a => a.id === recordId);
  if (idx < 0) return null;
  const updated: AttendanceRecord = { ...storeState.attendance[idx], checkedInMemberIds };
  const attendance = storeState.attendance.slice();
  attendance[idx] = updated;
  storeState = { ...storeState, attendance };
  return updated;
};

export type DonationCreateInput = Omit<DonationRecord, 'id' | 'dateISO'>;
export const createDonation = (input: DonationCreateInput): DonationRecord => {
  const next: DonationRecord = {
    id: id(),
    dateISO: new Date().toISOString(),
    ...input,
  };
  storeState = { ...storeState, donations: [next, ...storeState.donations] };
  return next;
};
