export default function UserCard({ user, onFollow, onNavigate }) {
  const avatarInitial = (user.displayName || user.username || '?')[0].toUpperCase();

  return (
    <div className="user-card" onClick={() => onNavigate?.(user.id)}>
      <div className="avatar">{avatarInitial}</div>
      <div className="user-card-info">
        <div className="user-card-name">{user.displayName || user.username}</div>
        <div className="user-card-username">@{user.username}</div>
      </div>
      {onFollow && (
        <button
          className={`btn btn-follow ${user.isFollowing ? 'following' : ''}`}
          onClick={(e) => { e.stopPropagation(); onFollow(user.id); }}
        >
          {user.isFollowing ? 'Following' : 'Follow'}
        </button>
      )}
    </div>
  );
}
