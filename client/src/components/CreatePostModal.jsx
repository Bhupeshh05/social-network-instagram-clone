import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function CreatePostModal({ onClose, onCreated }) {
  const { api } = useAuth();
  const { socket, addToast } = useSocket();
  const [caption, setCaption] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    if (!caption.trim() && !imageFile) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('caption', caption);
      if (imageFile) formData.append('image', imageFile);

      const res = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      socket?.emit('new-post', res.data);
      onCreated?.(res.data);
      addToast('Post created! 🎉');
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <div className="modal-header">
          <span className="modal-title">Create New Post</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <input type="file" ref={fileRef} accept="image/*" hidden onChange={handleImageChange} />
          <div className="image-upload-area" onClick={() => fileRef.current.click()}>
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" />
            ) : (
              <>
                <span className="image-upload-icon">📸</span>
                <span>Click to upload an image</span>
              </>
            )}
          </div>
          <textarea
            className="caption-input"
            placeholder="Write a caption..."
            value={caption}
            onChange={e => setCaption(e.target.value)}
          />
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{ width: 'auto' }} onClick={handleSubmit} disabled={loading}>
            {loading ? 'Posting...' : '🚀 Share Post'}
          </button>
        </div>
      </div>
    </div>
  );
}
