import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  AdminStats,
  Announcement,
  AttendanceRecord,
  Church,
  ChurchCreateInput,
  DonationRecord,
  EventItem,
  Member,
  MemberCreateInput,
  StoreState,
  SupportRequest,
  SupportRequestStatus,
  createChurch,
  createMember,
  deleteChurch,
  deleteMember,
  getAdminStats,
  getStoreState,
  transferMemberToChurch,
  updateChurch,
  updateMember,
  createAnnouncement,
  createEvent,
  createSupportRequest,
  updateSupportRequestStatus,
  createAttendanceRecord,
  updateAttendanceRecord,
  createDonation,
  DonationCreateInput,
} from '../data/store';

type StoreApi = {
  state: StoreState;
  stats: AdminStats;
  churches: Church[];
  members: Member[];
  announcements: Announcement[];
  events: EventItem[];
  attendance: AttendanceRecord[];
  donations: DonationRecord[];
  supportRequests: SupportRequest[];

  // CRUD + assignment
  createChurch: (input: ChurchCreateInput) => Church;
  updateChurch: (churchId: string, patch: Partial<Omit<Church, 'id'>>) => Church | null;
  deleteChurch: (churchId: string) => boolean;

  createMember: (input: MemberCreateInput) => Member;
  updateMember: (memberId: string, patch: Partial<Omit<Member, 'id'>>) => Member | null;
  deleteMember: (memberId: string) => boolean;

  transferMemberToChurch: (memberId: string, targetChurchId: string) => Member | null;
  createAnnouncement: (input: Omit<Announcement, 'id' | 'createdAtISO'>) => Announcement;
  createEvent: (input: Omit<EventItem, 'id'>) => EventItem;
  createSupportRequest: (input: Omit<SupportRequest, 'id' | 'createdAtISO' | 'status'>) => SupportRequest;
  updateSupportRequestStatus: (requestId: string, status: SupportRequestStatus) => SupportRequest | null;
  createAttendanceRecord: (input: Omit<AttendanceRecord, 'id'>) => AttendanceRecord;
  updateAttendanceRecord: (recordId: string, checkedInMemberIds: string[]) => AttendanceRecord | null;
  createDonation: (input: DonationCreateInput) => DonationRecord;
};

const StoreContext = createContext<StoreApi | undefined>(undefined);

export const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  const [_version, setVersion] = useState(0);

  // Snapshot from the module store.
  const state = getStoreState();
  const stats = getAdminStats();

  const api = useMemo<StoreApi>(
    () => ({
      state,
      stats,
      churches: state.churches,
      members: state.members,
      announcements: state.announcements,
      events: state.events,
      attendance: state.attendance,
      donations: state.donations,
      supportRequests: state.supportRequests,

      createChurch: (input) => {
        const next = createChurch(input);
        setVersion(v => v + 1);
        return next;
      },
      updateChurch: (churchId, patch) => {
        const res = updateChurch(churchId, patch);
        if (res) setVersion(v => v + 1);
        return res;
      },
      deleteChurch: (churchId) => {
        const ok = deleteChurch(churchId);
        if (ok) setVersion(v => v + 1);
        return ok;
      },

      createMember: (input) => {
        const next = createMember(input);
        setVersion(v => v + 1);
        return next;
      },
      updateMember: (memberId, patch) => {
        const res = updateMember(memberId, patch);
        if (res) setVersion(v => v + 1);
        return res;
      },
      deleteMember: (memberId) => {
        const ok = deleteMember(memberId);
        if (ok) setVersion(v => v + 1);
        return ok;
      },

      transferMemberToChurch: (memberId, targetChurchId) => {
        const res = transferMemberToChurch(memberId, targetChurchId);
        if (res) setVersion(v => v + 1);
        return res;
      },
      createAnnouncement: (input) => {
        const next = createAnnouncement(input);
        setVersion(v => v + 1);
        return next;
      },
      createEvent: (input) => {
        const next = createEvent(input);
        setVersion(v => v + 1);
        return next;
      },
      createSupportRequest: (input) => {
        const next = createSupportRequest(input);
        setVersion(v => v + 1);
        return next;
      },
      updateSupportRequestStatus: (requestId, status) => {
        const res = updateSupportRequestStatus(requestId, status);
        if (res) setVersion(v => v + 1);
        return res;
      },
      createAttendanceRecord: (input) => {
        const next = createAttendanceRecord(input);
        setVersion(v => v + 1);
        return next;
      },
      updateAttendanceRecord: (recordId, checkedInMemberIds) => {
        const res = updateAttendanceRecord(recordId, checkedInMemberIds);
        if (res) setVersion(v => v + 1);
        return res;
      },
      createDonation: (input) => {
        const next = createDonation(input);
        setVersion(v => v + 1);
        return next;
      },
    }),
    [state, stats],
  );

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return context;
};
