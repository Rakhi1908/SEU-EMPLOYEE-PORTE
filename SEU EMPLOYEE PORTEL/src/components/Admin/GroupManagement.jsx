import React, { useState } from 'react';
import { Plus, CreditCard as Edit2, Trash2, MessageSquare, Users } from 'lucide-react';
import api from '../../services/api.js';

const GroupManagement = ({ groups, employees, onUpdate, onGroupClick }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    members: []
  });

  const resetForm = () => {
    setFormData({
      name: '',
      members: []
    });
    setEditingGroup(null);
    setShowAddForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (editingGroup) {
      await api.updateGroup(editingGroup.id, { name: formData.name });
      await api.assignGroupMembers(editingGroup.id, formData.members);
    } else {
      const created = await api.createGroup({ name: formData.name });
      if (formData.members?.length) {
        await api.assignGroupMembers(created._id || created.id, formData.members);
      }
    }
    
    resetForm();
    onUpdate();
  };

  const handleEdit = (group) => {
    setFormData({
      name: group.name,
      members: group.members || []
    });
    setEditingGroup(group);
    setShowAddForm(true);
  };

  const handleDelete = async (group) => {
    if (window.confirm(`Are you sure you want to delete the group "${group.name}"?`)) {
      await api.deleteGroup(group.id);
      onUpdate();
    }
  };

  const handleMemberToggle = (employeeId) => {
    setFormData({
      ...formData,
      members: formData.members.includes(employeeId)
        ? formData.members.filter(id => id !== employeeId)
        : [...formData.members, employeeId]
    });
  };

  const getEmployeeName = (employeeId) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee ? employee.name : 'Unknown Employee';
  };

  const activeEmployees = employees.filter(emp => emp.active && emp.role === 'employee');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Group Management</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Group</span>
        </button>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50 p-4 sm:p-6">
          <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xl max-w-md w-full max-h-[85vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              {editingGroup ? 'Edit Group' : 'Add New Group'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Group Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter group name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Members</label>
                <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-3">
                  {activeEmployees.map(employee => (
                    <label key={employee.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.members.includes(employee.id)}
                        onChange={() => handleMemberToggle(employee.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{employee.name}</span>
                      <span className="text-xs text-gray-500">({employee.email})</span>
                    </label>
                  ))}
                  {activeEmployees.length === 0 && (
                    <p className="text-sm text-gray-500 text-center">No active employees available</p>
                  )}
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingGroup ? 'Update' : 'Create'} Group
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groups.map(group => (
          <div key={group.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{group.name}</h3>
                <p className="text-sm text-gray-500">{group.members?.length || 0} members</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(group)}
                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(group)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Members List */}
            <div className="space-y-2 mb-4">
              {group.members?.slice(0, 3).map(memberId => (
                <div key={memberId} className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                    <Users className="h-3 w-3 text-gray-600" />
                  </div>
                  <span className="text-sm text-gray-700">{getEmployeeName(memberId)}</span>
                </div>
              ))}
              {(group.members?.length || 0) > 3 && (
                <p className="text-xs text-gray-500 ml-8">
                  +{(group.members?.length || 0) - 3} more members
                </p>
              )}
              {(!group.members || group.members.length === 0) && (
                <p className="text-sm text-gray-500 italic">No members assigned</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex space-x-2">
              <button
                onClick={() => onGroupClick(group)}
                className="flex-1 flex items-center justify-center space-x-2 bg-blue-50 text-blue-600 py-2 px-3 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <MessageSquare className="h-4 w-4" />
                <span>View Chat</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {groups.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-lg text-gray-600">No groups created yet</p>
          <p className="text-sm text-gray-500">Create your first group to get started</p>
        </div>
      )}
    </div>
  );
};

export default GroupManagement;