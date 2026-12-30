export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  dueDate: string;
  completed: boolean;
  createdAt: string;
}

export const SUBJECT_OPTIONS = [
  'Mathematics',
  'Programming',
  'Physics',
  'Electronics',
  'English',
  'IT Workshop',
  'Other',
] as const;

export const DEFAULT_TASKS: StudyTask[] = [
  {
    id: 'sample-1',
    title: 'Complete IT Workshop Record Book (Tasks 1–10)',
    subject: 'IT Workshop',
    priority: 'High',
    dueDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-2',
    title: 'Practice Git clone, commit, and push commands',
    subject: 'Programming',
    priority: 'Medium',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    completed: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-3',
    title: 'Revise Firebase Authentication error codes',
    subject: 'IT Workshop',
    priority: 'Low',
    dueDate: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0],
    completed: false,
    createdAt: new Date().toISOString(),
  },
];
