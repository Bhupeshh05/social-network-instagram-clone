import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  findUser, findUsers, updateUser, toggleFollow,
  isFollowing, getFollowerCount, getFollowingCount, getPostCount
} from '../db.js';

const router = Router();

// Get current user
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = findUser(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const { password, ...safe } = user;
    res.json({
      ...safe,
      postCount: getPostCount(user.id),
      followerCount: getFollowerCount(user.id),
      followingCount: getFollowingCount(user.id)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update profile
router.put('/me', authenticateToken, (req, res) => {
  try {
    const { displayName, bio } = req.body;
    const updated = updateUser(req.user.id, { displayName: displayName || '', bio: bio || '' });
    if (!updated) return res.status(404).json({ error: 'User not found' });
    const { password, ...safe } = updated;
    res.json({
      ...safe,
      postCount: getPostCount(updated.id),
      followerCount: getFollowerCount(updated.id),
      followingCount: getFollowingCount(updated.id)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user by ID
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const user = findUser(u => u.id === parseInt(req.params.id));
    if (!user) return res.status(404).json({ error: 'User not found' });
    const { password, ...safe } = user;
    res.json({
      ...safe,
      postCount: getPostCount(user.id),
      followerCount: getFollowerCount(user.id),
      followingCount: getFollowingCount(user.id),
      isFollowing: isFollowing(req.user.id, user.id) ? 1 : 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Follow/unfollow
router.post('/:id/follow', authenticateToken, (req, res) => {
  try {
    const targetId = parseInt(req.params.id);
    if (targetId === req.user.id) return res.status(400).json({ error: 'Cannot follow yourself' });
    const following = toggleFollow(req.user.id, targetId);
    res.json({ following });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Search users
router.get('/search/query', authenticateToken, (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const users = findUsers(u =>
      u.username.toLowerCase().includes(q.toLowerCase()) ||
      (u.displayName && u.displayName.toLowerCase().includes(q.toLowerCase()))
    ).slice(0, 20).map(u => {
      const { password, ...safe } = u;
      return { ...safe, isFollowing: isFollowing(req.user.id, u.id) ? 1 : 0 };
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
