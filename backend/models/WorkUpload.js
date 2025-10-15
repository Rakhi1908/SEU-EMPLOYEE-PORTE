import mongoose from 'mongoose';

const workUploadSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('WorkUpload', workUploadSchema);


