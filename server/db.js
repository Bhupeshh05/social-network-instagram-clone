// In-memory database for Social Network
// Data persists only while the server is running

const db = {
  users: [],
  posts: [],
  comments: [],
  likes: [],
  follows: [],
  _nextId: { users: 1, posts: 1, comments: 1, likes: 1, follows: 1 }
};

export function getNextId(table) {
  return db._nextId[table]++;
}

export function findUser(predicate) {
  return db.users.find(predicate);
}

export function findUsers(predicate) {
  return db.users.filter(predicate);
}

export function createUser(data) {
  const user = { id: getNextId('users'), ...data, createdAt: new Date().toISOString() };
  db.users.push(user);
  return user;
}

export function updateUser(id, updates) {
  const idx = db.users.findIndex(u => u.id === id);
  if (idx === -1) return null;
  db.users[idx] = { ...db.users[idx], ...updates };
  return db.users[idx];
}

export function createPost(data) {
  const post = { id: getNextId('posts'), ...data, createdAt: new Date().toISOString() };
  db.posts.push(post);
  return post;
}

export function findPosts(predicate) {
  return db.posts.filter(predicate);
}

export function findPost(id) {
  return db.posts.find(p => p.id === id);
}

export function updatePost(id, updates) {
  const idx = db.posts.findIndex(p => p.id === id);
  if (idx === -1) return null;
  db.posts[idx] = { ...db.posts[idx], ...updates };
  return db.posts[idx];
}

export function deletePost(id) {
  const idx = db.posts.findIndex(p => p.id === id);
  if (idx === -1) return false;
  db.posts.splice(idx, 1);
  // Also delete related comments and likes
  db.comments = db.comments.filter(c => c.postId !== id);
  db.likes = db.likes.filter(l => l.postId !== id);
  return true;
}

export function createComment(data) {
  const comment = { id: getNextId('comments'), ...data, createdAt: new Date().toISOString() };
  db.comments.push(comment);
  return comment;
}

export function getComments(postId) {
  return db.comments.filter(c => c.postId === postId);
}

export function toggleLike(postId, userId) {
  const idx = db.likes.findIndex(l => l.postId === postId && l.userId === userId);
  if (idx !== -1) {
    db.likes.splice(idx, 1);
    return false; // unliked
  }
  db.likes.push({ id: getNextId('likes'), postId, userId, createdAt: new Date().toISOString() });
  return true; // liked
}

export function getLikeCount(postId) {
  return db.likes.filter(l => l.postId === postId).length;
}

export function isLiked(postId, userId) {
  return db.likes.some(l => l.postId === postId && l.userId === userId);
}

export function toggleFollow(followerId, followingId) {
  const idx = db.follows.findIndex(f => f.followerId === followerId && f.followingId === followingId);
  if (idx !== -1) {
    db.follows.splice(idx, 1);
    return false; // unfollowed
  }
  db.follows.push({ id: getNextId('follows'), followerId, followingId, createdAt: new Date().toISOString() });
  return true; // followed
}

export function isFollowing(followerId, followingId) {
  return db.follows.some(f => f.followerId === followerId && f.followingId === followingId);
}

export function getFollowerCount(userId) {
  return db.follows.filter(f => f.followingId === userId).length;
}

export function getFollowingCount(userId) {
  return db.follows.filter(f => f.followerId === userId).length;
}

export function getFollowingIds(userId) {
  return db.follows.filter(f => f.followerId === userId).map(f => f.followingId);
}

export function getPostCount(userId) {
  return db.posts.filter(p => p.userId === userId).length;
}

export function getCommentCount(postId) {
  return db.comments.filter(c => c.postId === postId).length;
}

export function enrichPost(post, currentUserId) {
  const user = findUser(u => u.id === post.userId);
  return {
    ...post,
    username: user?.username || 'unknown',
    displayName: user?.displayName || 'Unknown',
    avatar: user?.avatar || '',
    likeCount: getLikeCount(post.id),
    commentCount: getCommentCount(post.id),
    isLiked: isLiked(post.id, currentUserId) ? 1 : 0
  };
}

export default db;
