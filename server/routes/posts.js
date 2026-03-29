import { Router } from 'express';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { authenticateToken } from '../middleware/auth.js';
import {
  createPost, findPost, updatePost, deletePost, findPosts,
  toggleLike, createComment, getComments, enrichPost, findUser, getCommentCount,
  getFollowingIds
} from '../db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const storage = multer.diskStorage({
  destination: join(__dirname, '..', 'uploads'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s/g, '_'))
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const router = Router();

// Feed: posts from followed users + own
router.get('/feed', authenticateToken, (req, res) => {
  try {
    const followingIds = getFollowingIds(req.user.id);
    const allIds = [...followingIds, req.user.id];
    const posts = findPosts(p => allIds.includes(p.userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 50)
      .map(p => enrichPost(p, req.user.id));
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Explore: all posts
router.get('/explore', authenticateToken, (req, res) => {
  try {
    const posts = findPosts(() => true)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 100)
      .map(p => enrichPost(p, req.user.id));
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Single post
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const post = findPost(parseInt(req.params.id));
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(enrichPost(post, req.user.id));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create post
router.post('/', authenticateToken, upload.single('image'), (req, res) => {
  try {
    const { caption } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';
    const post = createPost({ userId: req.user.id, caption: caption || '', imageUrl });
    res.status(201).json(enrichPost(post, req.user.id));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update post
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const post = findPost(parseInt(req.params.id));
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.userId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    const updated = updatePost(post.id, { caption: req.body.caption });
    res.json(enrichPost(updated, req.user.id));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete post
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const post = findPost(parseInt(req.params.id));
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.userId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    deletePost(post.id);
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Like/unlike
router.post('/:id/like', authenticateToken, (req, res) => {
  try {
    const liked = toggleLike(parseInt(req.params.id), req.user.id);
    res.json({ liked });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get comments
router.get('/:id/comments', authenticateToken, (req, res) => {
  try {
    const comments = getComments(parseInt(req.params.id)).map(c => {
      const user = findUser(u => u.id === c.userId);
      return { ...c, username: user?.username, displayName: user?.displayName, avatar: user?.avatar };
    });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add comment
router.post('/:id/comment', authenticateToken, (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Comment text required' });
    const comment = createComment({ postId: parseInt(req.params.id), userId: req.user.id, text });
    const user = findUser(u => u.id === req.user.id);
    res.status(201).json({ ...comment, username: user?.username, displayName: user?.displayName, avatar: user?.avatar });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Posts by user
router.get('/user/:userId', authenticateToken, (req, res) => {
  try {
    const posts = findPosts(p => p.userId === parseInt(req.params.userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(p => enrichPost(p, req.user.id));
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
