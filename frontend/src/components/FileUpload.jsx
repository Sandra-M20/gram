import { useState } from 'react';
import { toast } from 'react-toastify';
import './FileUpload.css';

const FileUpload = ({ 
  onUpload, 
  accept = 'image/*,.pdf,.doc,.docx', 
  maxSize = 5, // MB
  multiple = false 
}) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState(null);

  const validateFile = (file) => {
    const maxSizeBytes = maxSize * 1024 * 1024;
    
    if (file.size > maxSizeBytes) {
      toast.error(`File size must be less than ${maxSize}MB`);
      return false;
    }
    
    return true;
  };

  const handleFileChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    
    if (!validateFile(file)) {
      e.target.value = '';
      return;
    }

    // Show preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }

    // Simulate upload progress
    setUploading(true);
    setProgress(0);

    try {
      // Simulate progress
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      // Call upload function
      await onUpload(file);
      
      clearInterval(interval);
      setProgress(100);
      toast.success('File uploaded successfully!');
      
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 1000);
    } catch (error) {
      toast.error('Upload failed: ' + error.message);
      setUploading(false);
      setProgress(0);
    }
  };

  const clearPreview = () => {
    setPreview(null);
  };

  return (
    <div className="file-upload">
      <div className="file-upload-area">
        <input
          type="file"
          id="file-input"
          className="file-input"
          accept={accept}
          multiple={multiple}
          onChange={handleFileChange}
          disabled={uploading}
        />
        <label htmlFor="file-input" className="file-label">
          <div className="file-icon">📁</div>
          <div className="file-text">
            <strong>Click to upload</strong> or drag and drop
          </div>
          <div className="file-hint">
            Max size: {maxSize}MB
          </div>
        </label>
      </div>

      {preview && (
        <div className="file-preview">
          <img src={preview} alt="Preview" />
          <button className="preview-close" onClick={clearPreview}>×</button>
        </div>
      )}

      {uploading && (
        <div className="upload-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="progress-text">{progress}%</div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
