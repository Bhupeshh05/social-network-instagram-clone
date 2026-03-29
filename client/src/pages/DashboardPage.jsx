import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import PostCard from '../components/PostCard';

export default function DashboardPage() {
  const { user, api, updateProfile } = useAuth();
  const { addToast } = useSocket();
  const navigate = useNavigate();
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({ displayName: '', bio: '' });
  const [viewMode, setViewMode] = useState('grid');

  const isOwnProfile = !userId || parseInt(userId) === user?.id;
  const profileId = userId ? parseInt(userId) : user?.id;

  useEffect(() => {
    if (!profileId) return;
    setLoading(true);

    const fetchProfile = isOwnProfile
      ? api.get('/users/me')
      : api.get(`/users/${profileId}`);

    Promise.all([
      fetchProfile,
      api.get(`/posts/user/${profileId}`)
    ]).then(([profileRes, postsRes]) => {
      setProfile(profileRes.data);
      setPosts(postsRes.data);
      setEditForm({ displayName: profileRes.data.displayName || '', bio: profileRes.data.bio || '' });
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [profileId, isOwnProfile, api]);

  const handleFollow = async () => {
    try {
      const res = await api.post(`/users/${profileId}/follow`);
      setProfile(prev => ({
        ...prev,
        isFollowing: res.data.following ? 1 : 0,
        followerCount: prev.followerCount + (res.data.following ? 1 : -1)
      }));
      addToast(res.data.following ? 'Following!' : 'Unfollowed');
    } catch (err) { console.error(err); }
  };

  const handleSaveProfile = async () => {
    try {
      const updated = await updateProfile(editForm);
      setProfile(prev => ({ ...prev, ...updated }));
      setShowEdit(false);
      addToast('Profile updated!');
    } catch (err) { console.error(err); }
  };

  const handlePostUpdate = (updated) => {
    setPosts(prev => prev.map(p => p.id === updated.id ? { ...p, ...updated } : p));
  };

  const handlePostDelete = (id) => {
    setPosts(prev => prev.filter(p => p.id !== id));
    setProfile(prev => ({ ...prev, postCount: prev.postCount - 1 }));
  };

  if (loading || !profile) return <div className="spinner" />;

  const avatarInitial = (profile.displayName || profile.username || '?')[0].toUpperCase();

  return (
    <div>
      <div className="profile-header">
        <div className="avatar avatar-xl">{avatarInitial}</div>
        <div className="profile-info">
          <div className="profile-username">@{profile.username}</div>
          <div className="profile-display-name">{profile.displayName}</div>
          {profile.bio && <div className="profile-bio">{profile.bio}</div>}

          <div className="profile-stats">
            <div className="profile-stat">
              <div className="profile-stat-value">{profile.postCount || 0}</div>
              <div className="profile-stat-label">Posts</div>
            </div>
            <div className="profile-stat">
              <div className="profile-stat-value">{profile.followerCount || 0}</div>
              <div className="profile-stat-label">Followers</div>
            </div>
            <div className="profile-stat">
              <div className="profile-stat-value">{profile.followingCount || 0}</div>
              <div className="profile-stat-label">Following</div>
            </div>
          </div>

          <div className="profile-actions">
            {isOwnProfile ? (
              <button className="btn btn-secondary btn-sm" onClick={() => setShowEdit(true)}>
                ✏️ Edit Profile
              </button>
            ) : (
              <button
                className={`btn btn-follow ${profile.isFollowing ? 'following' : ''}`}
                onClick={handleFollow}
              >
                {profile.isFollowing ? 'Following' : 'Follow'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEdit && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowEdit(false)}>
          <div className="modal-card">
            <div className="modal-header">
              <span className="modal-title">Edit Profile</span>
              <button className="modal-close" onClick={() => setShowEdit(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="edit-profile-form">
                <div className="form-group">
                  <label>Display Name</label>
                  <input
                    className="form-input"
                    value={editForm.displayName}
                    onChange={e => setEditForm(prev => ({ ...prev, displayName: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Bio</label>
                  <textarea
                    className="caption-input"
                    value={editForm.bio}
                    onChange={e => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="Tell the world about yourself..."
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowEdit(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ width: 'auto' }} onClick={handleSaveProfile}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Toggle View */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, marginTop: 8 }}>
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

      {posts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📸</div>
          <div className="empty-state-text">{isOwnProfile ? 'No posts yet' : 'This user hasn\'t posted yet'}</div>
          {isOwnProfile && <div className="empty-state-sub">Share your first moment!</div>}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="profile-posts-grid">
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
