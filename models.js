const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, 'db.sqlite'),
  logging: false
});

const User = sequelize.define('User', {
  name: { type: DataTypes.STRING, allowNull: false },
  bio: { type: DataTypes.TEXT }
});

const Post = sequelize.define('Post', {
  content: { type: DataTypes.TEXT, allowNull: false }
});

const Comment = sequelize.define('Comment', {
  text: { type: DataTypes.TEXT, allowNull: false }
});

const Follow = sequelize.define('Follow', {}, { timestamps: true });

const Like = sequelize.define('Like', {}, { timestamps: true });

User.hasMany(Post, { foreignKey: 'userId' });
Post.belongsTo(User, { foreignKey: 'userId' });

Post.hasMany(Comment, { foreignKey: 'postId' });
Comment.belongsTo(Post, { foreignKey: 'postId' });
User.hasMany(Comment, { foreignKey: 'userId' });
Comment.belongsTo(User, { foreignKey: 'userId' });

// Follows: followerId -> followingId
User.belongsToMany(User, { through: Follow, as: 'Followers', foreignKey: 'followingId', otherKey: 'followerId' });
User.belongsToMany(User, { through: Follow, as: 'Following', foreignKey: 'followerId', otherKey: 'followingId' });

User.belongsToMany(Post, { through: Like, as: 'LikedPosts', foreignKey: 'userId', otherKey: 'postId' });
Post.belongsToMany(User, { through: Like, as: 'Likers', foreignKey: 'postId', otherKey: 'userId' });

// For follow include convenience
Follow.belongsTo(User, { as: 'Follower', foreignKey: 'followerId' });

module.exports = { sequelize, User, Post, Comment, Follow, Like };
