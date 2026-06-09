const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const { sequelize, User, Post, Comment, Follow, Like } = require('./models');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Simple API
app.get('/api/users', async (req, res) => {
  const users = await User.findAll();
  res.json(users);
});

app.post('/api/users', async (req, res) => {
  const { name, bio } = req.body;
  const user = await User.create({ name, bio });
  res.json(user);
});

app.get('/api/users/:id', async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    include: [Post]
  });
  res.json(user);
});

app.post('/api/posts', async (req, res) => {
  const { userId, content } = req.body;
  const post = await Post.create({ userId, content });
  res.json(post);
});

app.get('/api/posts', async (req, res) => {
  const posts = await Post.findAll({ include: [User] });
  res.json(posts);
});

app.post('/api/posts/:id/comments', async (req, res) => {
  const { userId, text } = req.body;
  const comment = await Comment.create({ postId: req.params.id, userId, text });
  res.json(comment);
});

app.get('/api/posts/:id/comments', async (req, res) => {
  const comments = await Comment.findAll({ where: { postId: req.params.id }, include: [User] });
  res.json(comments);
});

app.post('/api/posts/:id/like', async (req, res) => {
  const { userId } = req.body;
  const postId = req.params.id;
  const existing = await Like.findOne({ where: { userId, postId } });
  if (existing) {
    await existing.destroy();
    return res.json({ liked: false });
  }
  await Like.create({ userId, postId });
  res.json({ liked: true });
});

app.post('/api/users/:id/follow', async (req, res) => {
  const followerId = req.body.followerId;
  const followingId = req.params.id;
  if (followerId === +followingId) return res.status(400).json({ error: 'Cannot follow yourself' });
  const existing = await Follow.findOne({ where: { followerId, followingId } });
  if (existing) {
    await existing.destroy();
    return res.json({ following: false });
  }
  await Follow.create({ followerId, followingId });
  res.json({ following: true });
});

app.get('/api/users/:id/followers', async (req, res) => {
  const followers = await Follow.findAll({ where: { followingId: req.params.id }, include: [{ model: User, as: 'Follower' }] });
  res.json(followers);
});

// Start server and sync DB
const PORT = process.env.PORT || 3000;
sequelize.sync().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
