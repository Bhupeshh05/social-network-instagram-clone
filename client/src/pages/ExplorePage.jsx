import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import UserCard from '../components/UserCard';

export default function ExplorePage() {
  const { api } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // grid or feed

  useEffect(() => {
    api.get('/posts/explore')
      .then(res => setPosts(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [api]);

  useEffect(() => {
    if (searchQuery.trim().length < 2) { setSearchResults([]); return; }
    const timer = setTimeout(() => {
      api.get(`/users/search/query?q=${searchQuery}`)
        .then(res => setSearchResults(res.data))
        .catch(console.error);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, api]);

  const handleFollow = async (userId) => {
    try {
      const res = await api.post(`/users/${userId}/follow`);
      setSearchResults(prev => prev.map(u =>
        u.id === userId ? { ...u, isFollowing: res.data.following ? 1 : 0 } : u
      ));
    } catch (err) { console.error(err); }
  };

  const handlePostUpdate = (updated) => {
    setPosts(prev => prev.map(p => p.id === updated.id ? { ...p, ...updated } : p));
  };

  const handlePostDelete = (id) => {
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Explore</h1>
        <p className="page-subtitle">Discover new posts and people</p>
      </div>

      <div className="explore-search">
        <span className="explore-search-icon">🔍</span>
        <input
          className="explore-search-input"
          placeholder="Search users..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      {searchResults.length > 0 && (
        <div className="search-results">
          {searchResults.map(u => (
            <UserCard
              key={u.id}
              user={u}
              onFollow={handleFollow}
              onNavigate={(id) => navigate(`/user/${id}`)}
            />
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button
          className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ width: 'auto' }}
          onClick={() => setViewMode('grid')}
        >🔲 Grid</button>
        <button
          className={`btn btn-sm ${viewMode === 'feed' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ width: 'auto' }}
          onClick={() => setViewMode('feed')}
        >📋 Feed</button>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🌍</div>
          <div className="empty-state-text">Nothing to explore yet</div>
          <div className="empty-state-sub">Be the first to post something!</div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="explore-grid">
          {posts.map(p => (
            <div key={p.id} className="explore-grid-item" onClick={() => setViewMode('feed')}>
              {p.imageUrl ? (
                <img src={p.imageUrl.startsWith('http') ? p.imageUrl : `http://localhost:3001${p.imageUrl}`} alt="" />
              ) : (
                <div className="post-no-image" style={{ height: '100%', fontSize: 36 }}>📷</div>
              )}
              <div className="explore-grid-overlay">
                <span className="explore-grid-stat">❤️ {p.likeCount}</span>
                <span className="explore-grid-stat">💬 {p.commentCount}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="feed-container">
          {posts.map(p => (
            <PostCard
              key={p.id}
              post={p}
              onUpdate={handlePostUpdate}
              onDelete={handlePostDelete}
              onNavigateUser={(id) => navigate(`/user/${id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
