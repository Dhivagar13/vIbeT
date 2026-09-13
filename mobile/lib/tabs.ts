import { Ionicons } from '@expo/vector-icons';

export type RoleMode = 'student' | 'faculty' | 'admin';

export type TabName =
  | 'index'
  | 'learn'
  | 'campus'
  | 'create'
  | 'profile'
  | 'staff'
  | 'ai-tutor'
  | 'admin'
  | 'discussions'
  | 'notifications';

export type TabDef = {
  name: TabName;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

export const TAB_DEFS: Record<TabName, TabDef> = {
  index: { name: 'index', label: 'Home', icon: 'home-outline' },
  learn: { name: 'learn', label: 'Learn', icon: 'school-outline' },
  campus: { name: 'campus', label: 'Campus', icon: 'people-outline' },
  create: { name: 'create', label: 'Create', icon: 'add-circle-outline' },
  profile: { name: 'profile', label: 'Profile', icon: 'person-outline' },
  staff: { name: 'staff', label: 'Staff', icon: 'construct-outline' },
  'ai-tutor': { name: 'ai-tutor', label: 'AI Tutor', icon: 'chatbubbles-outline' },
  admin: { name: 'admin', label: 'Admin', icon: 'settings-outline' },
  discussions: { name: 'discussions', label: 'Discussions', icon: 'help-circle-outline' },
  notifications: { name: 'notifications', label: 'Alerts', icon: 'notifications-outline' },
};

export const ROLE_TABS: Record<RoleMode, TabName[]> = {
  student: ['index', 'learn', 'create', 'notifications', 'profile'],
  faculty: ['index', 'learn', 'staff', 'ai-tutor', 'notifications', 'profile'],
  admin: ['index', 'learn', 'staff', 'ai-tutor', 'admin', 'discussions', 'notifications', 'profile'],
};
