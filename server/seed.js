import bcrypt from 'bcryptjs';
import {
  createUser, createPost, createComment, toggleLike, toggleFollow
} from './db.js';

const AVATARS = [
  'Alex', 'Sam', 'Jordan', 'Taylor', 'Morgan',
  'Casey', 'Riley', 'Quinn', 'Avery', 'Jamie'
];

const CAPTIONS = [
  'Golden hour hits different 🌅',
  'City lights and late nights ✨',
  'Living my best life 💫',
  'Just vibing with the crew today',
  'The view from up here is insane 🏔️',
  'Coffee and sunsets — name a better duo ☕',
  'Caught this moment at the perfect time 📸',
  'Weekend adventures loading...',
  'Nature always wins 🌿',
  'Good times and tan lines 🌊',
  'Exploring hidden gems in the city 🏙️',
  'This place is absolutely unreal',
  'Chasing sunsets since forever 🌄',
  'Mood: unbothered, moisturized, in my lane 😎',
  'Another day, another adventure 🗺️',
  'Lost in the right direction',
  'Main character energy today 💅',
  'The best things in life are free — like this view',
  'Plot twist: it was beautiful all along',
  'Making memories that will last forever 💛',
];

const COMMENTS_POOL = [
  'This is amazing! 🔥', 'So beautiful!', 'Where is this?!',
  'Love it!! 😍', 'Need to go here asap', 'Goals tbh',
  'Stunning shot 📸', 'Wow this is incredible', 'Absolutely gorgeous',
  'Living the dream!', 'Can I come next time? 😂', 'Pure vibes ✨',
  'This made my day!', 'Insane quality!', 'You always find the best spots',
];

export function seedDatabase() {
  console.log('🌱 Seeding database with sample data...');

  const password = bcrypt.hashSync('password123', 10);

  // Create 8 users
  const users = [];
  const userProfiles = [
    { username: 'alex_photo', displayName: 'Alex Rivera', bio: 'Photographer & adventurer 📷 Based in NYC' },
    { username: 'samantha.k', displayName: 'Samantha Kim', bio: 'Travel blogger | 30 countries and counting 🌍' },
    { username: 'jordan.dev', displayName: 'Jordan Chen', bio: 'Full-stack dev by day, photographer by night' },
    { username: 'taylor.art', displayName: 'Taylor Hughes', bio: 'Digital artist & coffee addict ☕🎨' },
    { username: 'morgan.fit', displayName: 'Morgan Reed', bio: 'Fitness coach | Helping you become your best self 💪' },
    { username: 'casey.wild', displayName: 'Casey Brooks', bio: 'Wildlife photographer 🦁 | National Geographic contributor' },
    { username: 'riley.eats', displayName: 'Riley Martinez', bio: 'Food critic & home chef 🍳 NYC | LA' },
    { username: 'quinn.music', displayName: 'Quinn Davis', bio: 'Producer & songwriter 🎵 New album dropping soon' },
  ];

  for (const profile of userProfiles) {
    const user = createUser({
      ...profile,
      email: `${profile.username}@socialnetwork.com`,
      password,
      avatar: '',
    });
    users.push(user);
  }

  // Create follows (everyone follows a few others)
  for (let i = 0; i < users.length; i++) {
    for (let j = 0; j < users.length; j++) {
      if (i !== j && Math.random() > 0.4) {
        toggleFollow(users[i].id, users[j].id);
      }
    }
  }

  // Create 24 posts with picsum.photos images
  const posts = [];
  for (let i = 0; i < 24; i++) {
    const user = users[i % users.length];
    const picId = 100 + i * 13; // spread out picsum IDs for variety
    const post = createPost({
      userId: user.id,
      caption: CAPTIONS[i % CAPTIONS.length],
      imageUrl: `https://picsum.photos/id/${picId}/800/800`,
    });
    posts.push(post);
  }

  // Add random likes
  for (const post of posts) {
    for (const user of users) {
      if (Math.random() > 0.45) {
        toggleLike(post.id, user.id);
      }
    }
  }

  // Add random comments
  for (const post of posts) {
    const commentCount = Math.floor(Math.random() * 4);
    for (let c = 0; c < commentCount; c++) {
      const commenter = users[Math.floor(Math.random() * users.length)];
      const text = COMMENTS_POOL[Math.floor(Math.random() * COMMENTS_POOL.length)];
      createComment({ postId: post.id, userId: commenter.id, text });
    }
  }

  console.log(`✅ Seeded: ${users.length} users, ${posts.length} posts with images, likes & comments`);
}
