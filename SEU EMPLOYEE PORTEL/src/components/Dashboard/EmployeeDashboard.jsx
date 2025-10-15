import React, { useState, useEffect } from 'react';
import { Clock, Upload, MessageSquare, Calendar, FileText, Users } from 'lucide-react';
import databaseService from '../../services/database.js';
import authService from '../../services/auth.js';
import AttendanceButton from '../Employee/AttendanceButton.jsx';
import WorkUploadForm from '../Employee/WorkUploadForm.jsx';
import GroupChat from '../Chat/GroupChat.jsx';

const EmployeeDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [userGroups, setUserGroups] = useState([]);
  const [workUploads, setWorkUploads] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);

  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const allGroups = databaseService.getGroups();
    const employeeGroups = allGroups.filter(group => 
      group.members?.includes(currentUser.id)
    );
    setUserGroups(employeeGroups);

    const userWorkUploads = databaseService.getWorkUploads().filter(
      work => work.employeeId === currentUser.id
    );
    setWorkUploads(userWorkUploads);

    const userAttendance = databaseService.getAttendance(currentUser.id);
    setAttendance(userAttendance);

    // Check today's attendance
    const today = new Date().toISOString().split('T')[0];
    const todayRecord = userAttendance.find(att => att.date === today);
    setTodayAttendance(todayRecord);
  };

  const handleGroupClick = (group) => {
    setSelectedGroup(group);
    setActiveTab('chat');
  };

  const handleAttendanceMarked = () => {
    loadData(); // Refresh data after marking attendance
  };

  const handleWorkUploaded = () => {
    loadData(); // Refresh data after uploading work
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-brand-600 to-purple-600 p-6 rounded-xl text-white shadow-soft">
        <h2 className="text-2xl font-bold mb-2">Welcome, {currentUser.name}!</h2>
        <p className="text-blue-100">Have a productive day at SEUnits</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">My Groups</p>
              <p className="text-2xl font-bold text-gray-900">{userGroups.length}</p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Work Uploads</p>
              <p className="text-2xl font-bold text-gray-900">{workUploads.length}</p>
            </div>
            <FileText className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Attendance Days</p>
              <p className="text-2xl font-bold text-gray-900">{attendance.length}</p>
            </div>
            <Calendar className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Today's Status */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Status</h3>
        <div className="flex items-center justify-between">
          <div>
            {todayAttendance ? (
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${
                  todayAttendance.status === 'present' ? 'bg-green-500' :
                  todayAttendance.status === 'late' ? 'bg-orange-500' :
                  'bg-red-500'
                }`}></div>
                <span className="text-sm text-gray-600">
                  Checked in at {todayAttendance.checkInTime} - 
                  <span className={`ml-1 font-medium ${
                    todayAttendance.status === 'present' ? 'text-green-600' :
                    todayAttendance.status === 'late' ? 'text-orange-600' :
                    'text-red-600'
                  }`}>
                    {todayAttendance.status.charAt(0).toUpperCase() + todayAttendance.status.slice(1)}
                  </span>
                </span>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                <span className="text-sm text-gray-600">Not checked in yet</span>
              </div>
            )}
          </div>
          {!todayAttendance && (
            <AttendanceButton onAttendanceMarked={handleAttendanceMarked} />
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Groups */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">My Groups</h3>
            <button
              onClick={() => setActiveTab('groups')}
              className="btn-primary !py-1.5 !px-3 text-xs"
            >
              View All
            </button>
          </div>
          <div className="space-y-3">
            {userGroups.slice(0, 3).map(group => (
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
            {userGroups.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">
                You haven't been assigned to any groups yet.
              </p>
            )}
          </div>
        </div>

        {/* Recent Work */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Work</h3>
            <button
              onClick={() => setActiveTab('work')}
              className="btn-primary !py-1.5 !px-3 text-xs"
            >
              Upload New
            </button>
          </div>
          <div className="space-y-3">
            {workUploads.slice(0, 3).map(work => (
              <div key={work.id} className="p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <p className="font-medium text-gray-900">{work.title}</p>
                <p className="text-sm text-gray-500">
                  {new Date(work.timestamp).toLocaleDateString()}
                </p>
              </div>
            ))}
            {workUploads.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">
                No work uploaded yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderGroups = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">My Groups</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {userGroups.map(group => (
          <div
            key={group.id}
            className="card p-6 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => handleGroupClick(group)}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{group.name}</h3>
              <MessageSquare className="h-6 w-6 text-blue-500" />
            </div>
            <p className="text-sm text-gray-600 mb-4">
              {group.members?.length || 0} members
            </p>
            <button className="w-full btn-primary !bg-blue-50 !text-blue-700 hover:!bg-blue-100 !shadow-none">
              Open Chat
            </button>
          </div>
        ))}
      </div>
      
      {userGroups.length === 0 && (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-lg text-gray-600">No groups assigned</p>
          <p className="text-sm text-gray-500">Contact your administrator to join groups</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Tab Navigation */}
      <div className="mb-8 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'dashboard', name: 'Dashboard', icon: Calendar },
            { id: 'attendance', name: 'Attendance', icon: Clock },
            { id: 'groups', name: 'My Groups', icon: MessageSquare },
            { id: 'work', name: 'Upload Work', icon: Upload },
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

      {/* Tab Content */}
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Attendance</h2>
            {!todayAttendance && (
              <AttendanceButton onAttendanceMarked={handleAttendanceMarked} />
            )}
          </div>
          
          {/* Today's Status */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Status</h3>
            {todayAttendance ? (
              <div className="flex items-center space-x-4">
                <div className={`w-4 h-4 rounded-full ${
                  todayAttendance.status === 'present' ? 'bg-green-500' :
                  todayAttendance.status === 'late' ? 'bg-orange-500' :
                  'bg-red-500'
                }`}></div>
                <div>
                  <p className="font-medium text-gray-900">
                    Checked in at {todayAttendance.checkInTime}
                  </p>
                  <p className={`text-sm ${
                    todayAttendance.status === 'present' ? 'text-green-600' :
                    todayAttendance.status === 'late' ? 'text-orange-600' :
                    'text-red-600'
                  }`}>
                    Status: {todayAttendance.status.charAt(0).toUpperCase() + todayAttendance.status.slice(1)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-gray-600">You haven't checked in today yet.</p>
            )}
          </div>

          {/* Attendance History */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Attendance History</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Check-in Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {attendance.slice().reverse().map((record) => (
                    <tr key={record.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(record.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.checkInTime || 'Not checked in'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          record.status === 'present' ? 'bg-green-100 text-green-800' :
                          record.status === 'late' ? 'bg-orange-100 text-orange-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {attendance.length === 0 && (
                <p className="text-center text-gray-500 py-8">No attendance records found.</p>
              )}
            </div>
          </div>
        </div>
      )}
      {activeTab === 'groups' && renderGroups()}
      {activeTab === 'work' && (
        <WorkUploadForm 
          userGroups={userGroups}
          onWorkUploaded={handleWorkUploaded}
        />
      )}
      {activeTab === 'chat' && selectedGroup && (
        <GroupChat
          group={selectedGroup}
          employees={databaseService.getEmployees()}
          onBack={() => setActiveTab('groups')}
        />
      )}
    </div>
  );
};

export default EmployeeDashboard;