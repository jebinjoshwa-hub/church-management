export type Church = {
  id: string;
  name: string;
  city: string;
  pastor: string;
  members: number;
  staff: number;
  status: 'Active' | 'Review';
};

export type Member = {
  id: string;
  name: string;
  phone: string;
  role: 'Church Member' | 'Church Staff';
  churchId: string;
  permissions: string[];
};

export const churches: Church[] = [
  {
    id: 'church-1',
    name: 'Grace Community Church',
    city: 'Dallas',
    pastor: 'Pastor Daniel',
    members: 248,
    staff: 12,
    status: 'Active',
  },
  {
    id: 'church-2',
    name: 'Hope Fellowship',
    city: 'Austin',
    pastor: 'Pastor Rebecca',
    members: 176,
    staff: 8,
    status: 'Active',
  },
  {
    id: 'church-3',
    name: 'New Life Chapel',
    city: 'Houston',
    pastor: 'Pastor Samuel',
    members: 312,
    staff: 15,
    status: 'Review',
  },
];

export const members: Member[] = [
  {
    id: 'mem-1',
    name: 'Grace Mathew',
    phone: '+1 (555) 214-8097',
    role: 'Church Member',
    churchId: 'church-1',
    permissions: ['View church updates', 'View events'],
  },
  {
    id: 'mem-2',
    name: 'Daniel Joseph',
    phone: '+1 (555) 711-2840',
    role: 'Church Staff',
    churchId: 'church-1',
    permissions: ['Manage attendance', 'Create announcements'],
  },
  {
    id: 'mem-3',
    name: 'Sarah Williams',
    phone: '+1 (555) 630-1188',
    role: 'Church Member',
    churchId: 'church-2',
    permissions: ['View church updates', 'View donations summary'],
  },
  {
    id: 'mem-4',
    name: 'Michael Thomas',
    phone: '+1 (555) 402-9355',
    role: 'Church Staff',
    churchId: 'church-3',
    permissions: ['Manage events', 'Manage members'],
  },
  {
    id: 'mem-5',
    name: 'Rebecca Paul',
    phone: '+1 (555) 819-4402',
    role: 'Church Member',
    churchId: 'church-2',
    permissions: ['View church updates'],
  },
];

export const adminStats = {
  donations: 84200,
  attendanceRecords: 1834,
  upcomingEvents: 12,
};
