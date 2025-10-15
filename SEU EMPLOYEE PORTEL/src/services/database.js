// Database service for managing local data (with json-server sync)
class DatabaseService {
  constructor() {
    this.data = null;
    // json-server removed; keep local cache only
    this.apiBase = null;
    this.loadData();
  }

  // Load data from API first (json-server) with graceful fallbacks
  loadData() {
    try {
      const savedData = localStorage.getItem('seunits-db');
      if (savedData) {
        this.data = JSON.parse(savedData);
      }

      // No remote bootstrap; if nothing saved locally, start clean
      if (!this.data) {
        this.data = this.getDefaultData();
        this.saveData();
      }
      this.enforceAdminActive();
    } catch (error) {
      console.error('Error loading data:', error);
      this.data = this.getDefaultData();
    }
  }

  // Save data to localStorage (simulating database persistence)
  saveData() {
    try {
      localStorage.setItem('seunits-db', JSON.stringify(this.data));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }

  // Ensure admin users are always active (self-healing from bad data)
  enforceAdminActive() {
    if (!this.data?.employees) return;
    let changed = false;
    this.data.employees = this.data.employees.map(emp => {
      if (emp.role === 'admin' && emp.active === false) {
        changed = true;
        const fixed = { ...emp, active: true };
        // No remote sync
        return fixed;
      }
      return emp;
    });
    if (changed) {
      this.saveData();
    }
  }

  // Get default data structure
  getDefaultData() {
    return {
      employees: [],
      groups: [],
      messages: [],
      workUploads: [],
      attendance: []
    };
  }

  // Employee methods
  getEmployees() {
    return this.data?.employees || [];
  }

  getEmployeeById(id) {
    return this.data?.employees.find(emp => emp.id === id);
  }

  getEmployeeByEmail(email) {
    return this.data?.employees.find(emp => emp.email === email);
  }

  addEmployee(employee) {
    if (!this.data.employees) this.data.employees = [];
    const newEmployee = {
      ...employee,
      // Let json-server assign id if possible, but fallback to timestamp id for UI immediacy
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    // Optimistic update to UI/local cache
    this.data.employees.push(newEmployee);
    this.saveData();

    // Also sync group memberships based on employee.groups
    if (Array.isArray(newEmployee.groups)) {
      const empId = newEmployee.id;
      const desired = newEmployee.groups.map(g => String(g));
      this.data.groups = (this.data.groups || []).map(g => {
        const inDesired = desired.includes(String(g.id));
        const members = (g.members || []).map(m => String(m));
        const hasEmp = members.includes(empId);
        let nextMembers = members;
        if (inDesired && !hasEmp) nextMembers = [...members, empId];
        if (!inDesired && hasEmp) nextMembers = members.filter(m => m !== empId);
        return g.id ? { ...g, members: nextMembers } : g;
      });
      this.saveData();
      // No remote sync
    }

    // No remote sync here; backend integration handled by other services

    return newEmployee;
  }

  updateEmployee(id, updates) {
    const index = this.data.employees.findIndex(emp => emp.id === id);
    if (index !== -1) {
      const current = this.data.employees[index];
      const nextUpdates = { ...updates };
      // Prevent deactivating admin
      if (current.role === 'admin' && Object.prototype.hasOwnProperty.call(nextUpdates, 'active') && nextUpdates.active === false) {
        console.warn('Attempt to deactivate admin ignored');
        delete nextUpdates.active;
      }
      this.data.employees[index] = { ...current, ...nextUpdates };
      this.saveData();

      // If groups updated, reflect membership in group.members
      if (Array.isArray(nextUpdates.groups)) {
        const empId = id;
        const desired = nextUpdates.groups.map(g => String(g));
        this.data.groups = (this.data.groups || []).map(g => {
          const members = (g.members || []).map(m => String(m));
          const hasEmp = members.includes(empId);
          const shouldHave = desired.includes(String(g.id));
          let nextMembers = members;
          if (shouldHave && !hasEmp) nextMembers = [...members, empId];
          if (!shouldHave && hasEmp) nextMembers = members.filter(m => m !== empId);
          return g.id ? { ...g, members: nextMembers } : g;
        });
        this.saveData();
        // No remote sync
      }

      // No remote sync

      return this.data.employees[index];
    }
    return null;
  }

  deleteEmployee(id) {
    const index = this.data.employees.findIndex(emp => emp.id === id);
    if (index !== -1) {
      this.data.employees.splice(index, 1);
      this.saveData();

      // Sync to server
      fetch(`${this.apiBase}/employees/${id}`, { method: 'DELETE' })
        .catch(err => console.error('Failed to delete employee on server:', err));

      return true;
    }
    return false;
  }

  // Group methods
  getGroups() {
    return this.data?.groups || [];
  }

  getGroupById(id) {
    return this.data?.groups.find(group => group.id === id);
  }

  addGroup(group) {
    if (!this.data.groups) this.data.groups = [];
    const newGroup = {
      ...group,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    // Normalize member IDs to strings
    newGroup.members = (newGroup.members || []).map(m => String(m));

    // Optimistic update
    this.data.groups.push(newGroup);
    this.saveData();

    // No remote sync

    return newGroup;
  }

  updateGroup(id, updates) {
    const index = this.data.groups.findIndex(group => group.id === id);
    if (index !== -1) {
      const merged = { ...this.data.groups[index], ...updates };
      if (merged.members) {
        merged.members = merged.members.map(m => String(m));
      }
      this.data.groups[index] = merged;
      this.saveData();

      // Sync to server
      fetch(`${this.apiBase}/groups/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...updates, ...(updates.members ? { members: updates.members.map(m => String(m)) } : {}) })
      }).catch(err => console.error('Failed to update group on server:', err));

      // Reflect group membership changes into each employee.groups
      if (updates.members) {
        const groupId = String(id);
        const desiredMembers = updates.members.map(m => String(m));
        this.data.employees = (this.data.employees || []).map(emp => {
          const has = (emp.groups || []).map(g => String(g)).includes(groupId);
          const shouldHave = desiredMembers.includes(String(emp.id));
          if (shouldHave && !has) {
            return { ...emp, groups: [ ...(emp.groups || []).map(String), groupId ] };
          }
          if (!shouldHave && has) {
            return { ...emp, groups: (emp.groups || []).map(String).filter(g => g !== groupId) };
          }
          return emp;
        });
        this.saveData();
        // No remote sync
      }

      return this.data.groups[index];
    }
    return null;
  }

  deleteGroup(id) {
    const index = this.data.groups.findIndex(group => group.id === id);
    if (index !== -1) {
      this.data.groups.splice(index, 1);
      // Also remove messages for this group
      this.data.messages = this.data.messages.filter(msg => msg.groupId !== id);
      this.saveData();

      // No remote sync

      // Optionally, delete messages tied to this group on server (best-effort)
      // Note: json-server does not support batch delete; a real API would handle this.

      return true;
    }
    return false;
  }

  // Message methods
  getMessages(groupId) {
    return this.data?.messages.filter(msg => msg.groupId === groupId) || [];
  }

  addMessage(message) {
    if (!this.data.messages) this.data.messages = [];
    const newMessage = {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date().toISOString()
    };
    this.data.messages.push(newMessage);
    this.saveData();
    return newMessage;
  }

  // Work upload methods
  getWorkUploads(groupId = null) {
    if (groupId) {
      return this.data?.workUploads.filter(work => work.groupId === groupId) || [];
    }
    return this.data?.workUploads || [];
  }

  addWorkUpload(workUpload) {
    if (!this.data.workUploads) this.data.workUploads = [];
    const newWorkUpload = {
      ...workUpload,
      id: Date.now().toString(),
      timestamp: new Date().toISOString()
    };
    // Ensure IDs are strings
    newWorkUpload.groupId = String(newWorkUpload.groupId);
    newWorkUpload.employeeId = String(newWorkUpload.employeeId);

    // Optimistic update
    this.data.workUploads.push(newWorkUpload);
    this.saveData();

    // No remote sync

    return newWorkUpload;
  }

  // Attendance methods
  getAttendance(employeeId = null, date = null) {
    let attendance = this.data?.attendance || [];
    if (employeeId) {
      attendance = attendance.filter(att => att.employeeId === employeeId);
    }
    if (date) {
      attendance = attendance.filter(att => att.date === date);
    }
    return attendance;
  }

  markAttendance(employeeId, employeeName) {
    if (!this.data.attendance) this.data.attendance = [];
    
    const today = new Date().toISOString().split('T')[0];
    const currentTime = new Date().toTimeString().split(' ')[0];
    
    // Check if already marked today
    const existingAttendance = this.data.attendance.find(
      att => att.employeeId === employeeId && att.date === today
    );
    
    if (existingAttendance) {
      return { error: 'Attendance already marked for today' };
    }
    
    // Determine status based on time
    // Company working time: 10:00
    // Present if check-in between 10:00 and 10:30 inclusive, Late if after 10:30
    const checkInTime = new Date(`1970-01-01T${currentTime}`);
    const standardTime = new Date('1970-01-01T10:00:00');
    const graceEndTime = new Date('1970-01-01T10:30:00');
    
    let status = 'present';
    if (checkInTime > graceEndTime) {
      status = 'late';
    }
    
    const newAttendance = {
      id: Date.now().toString(),
      employeeId,
      employeeName,
      date: today,
      checkInTime: currentTime,
      status,
      checkOutTime: null
    };
    
    this.data.attendance.push(newAttendance);
    this.saveData();
    // No remote sync
    return newAttendance;
  }

  // Mark closing attendance (check-out) - allowed at or after 19:00 (7 PM)
  markCheckout(employeeId) {
    if (!this.data.attendance) this.data.attendance = [];
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().split(' ')[0];
    const closingTime = new Date('1970-01-01T19:00:00');
    const nowTime = new Date(`1970-01-01T${currentTime}`);

    const existing = this.data.attendance.find(
      att => att.employeeId === employeeId && att.date === today
    );
    if (!existing) {
      return { error: 'No check-in found for today' };
    }
    if (existing.checkOutTime) {
      return { error: 'Check-out already done for today' };
    }
    if (nowTime < closingTime) {
      return { error: 'Closing time is 7:00 PM' };
    }

    existing.checkOutTime = currentTime;
    this.saveData();
    // No remote sync
    return existing;
  }

  // After 7 PM, auto-mark absent for employees with no attendance today
  reconcileDailyAttendance() {
    try {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const currentTime = now.toTimeString().split(' ')[0];
      const nowTime = new Date(`1970-01-01T${currentTime}`);
      const closingTime = new Date('1970-01-01T19:00:00');
      if (nowTime < closingTime) return; // Only reconcile after 7 PM

      const employees = this.data?.employees || [];
      if (!this.data.attendance) this.data.attendance = [];

      const hasRecord = new Map();
      this.data.attendance.forEach(att => {
        if (att.date === today) {
          hasRecord.set(att.employeeId, true);
        }
      });

      const newAbsences = [];
      for (const emp of employees) {
        if (emp.role !== 'employee') continue;
        if (!hasRecord.get(emp.id)) {
          newAbsences.push({
            id: (Date.now() + Math.random()).toString(),
            employeeId: emp.id,
            employeeName: emp.name,
            date: today,
            checkInTime: null,
            checkOutTime: null,
            status: 'absent'
          });
        }
      }
      if (newAbsences.length > 0) {
        this.data.attendance.push(...newAbsences);
        this.saveData();
        // No remote sync
      }
    } catch (e) {
      console.error('Failed to reconcile daily attendance:', e);
    }
  }
}

// Create singleton instance
const databaseService = new DatabaseService();
export default databaseService;