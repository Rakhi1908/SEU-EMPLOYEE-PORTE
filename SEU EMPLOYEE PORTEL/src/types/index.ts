export interface Employee {
  id: string;
  name: string;
  email: string;
  password: string;
  groups: string[];
  active: boolean;
  role: 'admin' | 'employee';
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  members: string[];
  createdAt: string;
}

export interface Message {
  id: string;
  groupId: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  type: 'text' | 'file';
}

export interface WorkUpload {
  id: string;
  groupId: string;
  employeeId: string;
  employeeName: string;
  title: string;
  description: string;
  files: string[];
  timestamp: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkInTime: string;
  status: 'present' | 'late' | 'absent';
}

export interface DatabaseState {
  employees: Employee[];
  groups: Group[];
  messages: Message[];
  workUploads: WorkUpload[];
  attendance: Attendance[];
}