import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import PostCard from '../components/PostCard';
import CreatePostModal from '../components/CreatePostModal';

export default function HomePage() {
  const { api } = useAuth();
  const { socket, addToast } = useSocket();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const loadFeed = useCallback(async () => {
    try {
      const res = await api.get('/posts/feed');
      setPosts(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [api]);

  useEffect(() => { loadFeed(); }, [loadFeed]);

  useEffect(() => {
    if (socket) {
      const handleNewPost = (post) => {
        setPosts(prev => [post, ...prev]);
        addToast(`${post.username} shared a new post!`);
      };
      socket.on('post-created', handleNewPost);
      return () => socket.off('post-created', handleNewPost);
    }
  }, [socket, addToast]);

  const handlePostCreated = (post) => {
    setPosts(prev => [post, ...prev]);
  };

  const handlePostUpdate = (updated) => {
    setPosts(prev => prev.map(p => p.id === updated.id ? { ...p, ...updated } : p));
  };

  const handlePostDelete = (id) => {
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="feed-container">
      <div className="page-header">
        <h1 className="page-title">Home</h1>
        <p className="page-subtitle">Your personalized feed</p>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <div className="empty-state-text">Your feed is empty</div>
          <div className="empty-state-sub">Follow people or create your first post!</div>
          <button className="btn btn-primary" style={{ marginTop: 16, width: 'auto' }} onClick={() => setShowCreate(true)}>
            ✨ Create Post
          </button>
        </div>
      ) : (
        posts.map(post => (
          <PostCard
            key={post.id}
            post={post}
            onUpdate={handlePostUpdate}
            onDelete={handlePostDelete}
            onNavigateUser={(id) => navigate(`/user/${id}`)}
          />
        ))
      )}

      <button className="fab-create" onClick={() => setShowCreate(true)} title="Create Post">+</button>

      {showCreate && (
        <CreatePostModal onClose={() => setShowCreate(false)} onCreated={handlePostCreated} />
      )}
    </div>
  );
}
