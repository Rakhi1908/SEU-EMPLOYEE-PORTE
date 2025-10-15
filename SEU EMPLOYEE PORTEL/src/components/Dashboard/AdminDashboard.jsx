import React, { useState, useEffect } from 'react';
import { Users, MessageSquare, FileText, Calendar, Plus, Search, Filter } from 'lucide-react';
import databaseService from '../../services/database.js';
import backendData from '../../services/backendData.js';
import api from '../../services/api.js';
import EmployeeManagement from '../Admin/EmployeeManagement.jsx';
import GroupManagement from '../Admin/GroupManagement.jsx';
import WorkUploads from '../Admin/WorkUploads.jsx';
import AttendanceView from '../Admin/AttendanceView.jsx';
import GroupChat from '../Chat/GroupChat.jsx';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [groups, setGroups] = useState([]);
  const [workUploads, setWorkUploads] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    // Start with local cache for instant UI
    const localEmployees = databaseService.getEmployees();
    const localGroups = databaseService.getGroups();
    setEmployees(localEmployees);
    setGroups(localGroups);
    setWorkUploads(databaseService.getWorkUploads());
    setAttendance(databaseService.getAttendance());

    // Try backend fetch and normalize; if successful, replace
    const [remoteEmployees, remoteGroups] = await Promise.all([
      backendData.getEmployeesSafe(),
      backendData.getGroupsSafe()
    ]);
    if (Array.isArray(remoteEmployees)) setEmployees(remoteEmployees);
    if (Array.isArray(remoteGroups)) setGroups(remoteGroups);
  };

  const handleGroupClick = (group) => {
    setSelectedGroup(group);
    setActiveTab('chat');
  };

  const getAttendanceStats = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = attendance.filter(att => att.date === today);
    
    return {
      present: todayAttendance.filter(att => att.status === 'present').length,
      late: todayAttendance.filter(att => att.status === 'late').length,
      absent: employees.filter(emp => 
        emp.role === 'employee' && 
        !todayAttendance.find(att => att.employeeId === emp.id)
      ).length
    };
  };

  const stats = getAttendanceStats();

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEmployees = employees.filter(employee =>
    employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Employees</p>
              <p className="text-2xl font-bold text-gray-900">{employees.length}</p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Groups</p>
              <p className="text-2xl font-bold text-gray-900">{groups.length}</p>
            </div>
            <MessageSquare className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Work Uploads</p>
              <p className="text-2xl font-bold text-gray-900">{workUploads.length}</p>
            </div>
            <FileText className="h-8 w-8 text-purple-500" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Present Today</p>
              <p className="text-2xl font-bold text-gray-900">{stats.present + stats.late}</p>
            </div>
            <Calendar className="h-8 w-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Attendance Summary */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Attendance Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <p className="text-sm text-green-600 font-medium">Present</p>
            <p className="text-2xl font-bold text-green-800">{stats.present}</p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
            <p className="text-sm text-orange-600 font-medium">Late</p>
            <p className="text-2xl font-bold text-orange-800">{stats.late}</p>
          </div>
          <div className="p-4 bg-red-50 rounded-lg border border-red-200">
            <p className="text-sm text-red-600 font-medium">Absent</p>
            <p className="text-2xl font-bold text-red-800">{stats.absent}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Groups */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Groups</h3>
            <button onClick={() => setActiveTab('groups')} className="btn-primary !py-1.5 !px-3 text-xs">View All</button>
          </div>
          <div className="space-y-3">
            {groups.slice(0, 3).map(group => (
              <div
                key={group.id}
                className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                onClick={() => handleGroupClick(group)}
              >
                <div>
                  <p className="font-medium text-gray-900">{group.name}</p>
                  <p className="text-sm text-gray-500">{group.members?.length || 0} members</p>
                </div>
                <MessageSquare className="h-5 w-5 text-gray-400" />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Work Uploads */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Work</h3>
            <button onClick={() => setActiveTab('work')} className="btn-primary !py-1.5 !px-3 text-xs">View All</button>
          </div>
          <div className="space-y-3">
            {workUploads.slice(0, 3).map(work => (
              <div key={work.id} className="p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <p className="font-medium text-gray-900">{work.title}</p>
                <p className="text-sm text-gray-500">by {work.employeeName}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Tab Navigation */}
      <div className="mb-8 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: Calendar },
            { id: 'employees', name: 'Employees', icon: Users },
            { id: 'groups', name: 'Groups', icon: MessageSquare },
            { id: 'work', name: 'Work Uploads', icon: FileText },
            { id: 'attendance', name: 'Attendance', icon: Calendar },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Search Bar */}
      {(activeTab === 'employees' || activeTab === 'groups') && (
        <div className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder={`Search ${activeTab}...`}
            />
          </div>
        </div>
      )}

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'employees' && (
        <EmployeeManagement 
          employees={filteredEmployees}
          groups={groups}
          onUpdate={loadData}
        />
      )}
      {activeTab === 'groups' && (
        <GroupManagement
          groups={filteredGroups}
          employees={employees}
          onUpdate={loadData}
          onGroupClick={handleGroupClick}
        />
      )}
      {activeTab === 'work' && (
        <WorkUploads
          workUploads={workUploads}
          groups={groups}
          employees={employees}
        />
      )}
      {activeTab === 'attendance' && (
        <AttendanceView
          attendance={attendance}
          employees={employees}
        />
      )}
      {activeTab === 'chat' && selectedGroup && (
        <GroupChat
          group={selectedGroup}
          employees={employees}
          onBack={() => setActiveTab('groups')}
        />
      )}
    </div>
  );
};

export default AdminDashboard;