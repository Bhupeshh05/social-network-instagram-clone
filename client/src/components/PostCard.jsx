import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function PostCard({ post, onUpdate, onDelete, onNavigateUser }) {
  const { user, api } = useAuth();
  const { socket, addToast } = useSocket();
  const [liked, setLiked] = useState(!!post.isLiked);
  const [likeCount, setLikeCount] = useState(post.likeCount || 0);
  const [commentCount, setCommentCount] = useState(post.commentCount || 0);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editCaption, setEditCaption] = useState(post.caption);

  const isOwner = user?.id === post.userId;

  useEffect(() => {
    if (socket) {
      const handleLikeUpdate = (data) => {
        if (data.postId === post.id) {
          setLikeCount(prev => data.liked ? prev + 1 : prev - 1);
        }
      };
      const handleCommentUpdate = (data) => {
        if (data.postId === post.id) {
          setCommentCount(prev => prev + 1);
          if (showComments) {
            setComments(prev => [...prev, data.comment]);
          }
        }
      };
      socket.on('post-like-update', handleLikeUpdate);
      socket.on('post-comment-update', handleCommentUpdate);
      return () => {
        socket.off('post-like-update', handleLikeUpdate);
        socket.off('post-comment-update', handleCommentUpdate);
      };
    }
  }, [socket, post.id, showComments]);

  const handleLike = async () => {
    try {
      const res = await api.post(`/posts/${post.id}/like`);
      setLiked(res.data.liked);
      setLikeCount(prev => res.data.liked ? prev + 1 : prev - 1);
      socket?.emit('post-liked', { postId: post.id, liked: res.data.liked, userId: user.id });
    } catch (err) { console.error(err); }
  };

  const loadComments = async () => {
    try {
      const res = await api.get(`/posts/${post.id}/comments`);
      setComments(res.data);
    } catch (err) { console.error(err); }
  };

  const toggleComments = () => {
    if (!showComments) loadComments();
    setShowComments(!showComments);
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const res = await api.post(`/posts/${post.id}/comment`, { text: commentText });
      setComments(prev => [...prev, res.data]);
      setCommentCount(prev => prev + 1);
      setCommentText('');
      socket?.emit('post-commented', { postId: post.id, comment: res.data });
      addToast('Comment added!');
    } catch (err) { console.error(err); }
  };

  const handleEdit = async () => {
    try {
      await api.put(`/posts/${post.id}`, { caption: editCaption });
      setEditing(false);
      onUpdate?.({ ...post, caption: editCaption });
      addToast('Post updated!');
    } catch (err) { console.error(err); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post.id}`);
      onDelete?.(post.id);
      addToast('Post deleted');
    } catch (err) { console.error(err); }
  };

  const timeAgo = (dateStr) => {
    const seconds = Math.floor((Date.now() - new Date(dateStr)) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const avatarInitial = (post.displayName || post.username || '?')[0].toUpperCase();

  return (
    <div className="post-card">
      <div className="post-header">
        <div className="post-author" onClick={() => onNavigateUser?.(post.userId)}>
          <div className="avatar">{avatarInitial}</div>
          <div>
            <div className="post-author-name">{post.displayName || post.username}</div>
            <div className="post-author-time">{timeAgo(post.createdAt)}</div>
          </div>
        </div>
        {isOwner && (
          <div className="post-menu">
            <button className="post-menu-btn" onClick={() => setShowMenu(!showMenu)}>⋯</button>
            {showMenu && (
              <div className="post-menu-dropdown">
                <button className="post-menu-item" onClick={() => { setEditing(true); setShowMenu(false); }}>✏️ Edit</button>
                <button className="post-menu-item danger" onClick={() => { handleDelete(); setShowMenu(false); }}>🗑️ Delete</button>
              </div>
            )}
          </div>
        )}
      </div>

      {post.imageUrl ? (
        <img className="post-image" src={post.imageUrl.startsWith('http') ? post.imageUrl : `http://localhost:3001${post.imageUrl}`} alt="Post" />
      ) : (
        <div className="post-no-image">📷</div>
      )}

      <div className="post-actions">
        <button className={`post-action-btn ${liked ? 'liked' : ''}`} onClick={handleLike}>
          <span className="post-action-icon">{liked ? '❤️' : '🤍'}</span>
          {likeCount}
        </button>
        <button className="post-action-btn" onClick={toggleComments}>
          <span className="post-action-icon">💬</span>
          {commentCount}
        </button>
      </div>

      <div className="post-caption">
        {editing ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="form-input" value={editCaption} onChange={e => setEditCaption(e.target.value)} />
            <button className="btn btn-primary" style={{ width: 'auto', padding: '8px 16px' }} onClick={handleEdit}>Save</button>
            <button className="btn btn-secondary" style={{ padding: '8px 16px' }} onClick={() => setEditing(false)}>Cancel</button>
          </div>
        ) : (
          <>
            <strong>{post.username}</strong>
            {post.caption}
          </>
        )}
      </div>

      {showComments && (
        <div className="comments-section">
          {comments.map(c => (
            <div key={c.id} className="comment-item">
              <div className="avatar avatar-sm">{(c.displayName || c.username || '?')[0].toUpperCase()}</div>
              <div className="comment-body">
                <span className="comment-author">{c.username}</span>
                <span className="comment-text">{c.text}</span>
                <div className="comment-time">{timeAgo(c.createdAt)}</div>
              </div>
            </div>
          ))}
          <form className="comment-input-row" onSubmit={handleComment}>
            <input
              className="comment-input"
              placeholder="Add a comment..."
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
            />
            <button type="submit" className="comment-submit">Post</button>
          </form>
        </div>
      )}
    </div>
  );
}
