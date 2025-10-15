import Employee from '../models/Employee.js';
import User from '../models/User.js';

export const createEmployee = async (req, res) => {
  try {
    const { name, email, role = 'employee', status = 'Active', password } = req.body || {};
    if (!name || !email) return res.status(400).json({ message: 'name and email are required' });

    // Create the Employee document
    const employee = await Employee.create({ name, email, role, status });

    // Ensure a corresponding User exists for authentication (with password)
    let user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user) {
      if (!password) {
        return res.status(201).json(employee); // Employee created without login account if no password supplied
      }
      user = await User.create({ name, email, password, role });
    } else {
      // Keep names/roles in sync; only set password if provided
      user.name = name;
      user.role = role;
      if (password) user.password = password; // Will be hashed by pre-save hook
      await user.save();
    }

    res.status(201).json(employee);
  } catch (err) {
    res.status(400).json({ message: 'Create employee failed', error: err.message });
  }
};

export const getEmployees = async (_req, res) => {
  try {
    const employees = await Employee.find().populate('group');
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: 'Fetch employees failed', error: err.message });
  }
};

export const getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('group');
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (err) {
    res.status(500).json({ message: 'Fetch employee failed', error: err.message });
  }
};

export const updateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    // Sync changes to User account if present
    const { name, email, role, password } = req.body || {};
    const targetEmail = email || employee.email;
    let user = await User.findOne({ email: String(targetEmail).toLowerCase() });
    if (user) {
      if (name) user.name = name;
      if (role) user.role = role;
      if (password) user.password = password; // Will be hashed
      await user.save();
    }

    res.json(employee);
  } catch (err) {
    res.status(400).json({ message: 'Update employee failed', error: err.message });
  }
};

export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    // Also remove corresponding User account, if any
    await User.deleteOne({ email: String(employee.email).toLowerCase() });

    res.json({ message: 'Employee deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Delete employee failed', error: err.message });
  }
};


