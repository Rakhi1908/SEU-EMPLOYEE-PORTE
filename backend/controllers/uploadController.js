import WorkUpload from '../models/WorkUpload.js';

export const saveUpload = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const { uploadedBy } = req.body;
    const record = await WorkUpload.create({ filename: req.file.filename, uploadedBy });
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: 'Upload save failed', error: err.message });
  }
};

export const listUploads = async (_req, res) => {
  try {
    const uploads = await WorkUpload.find().populate('uploadedBy');
    res.json(uploads);
  } catch (err) {
    res.status(500).json({ message: 'Fetch uploads failed', error: err.message });
  }
};


