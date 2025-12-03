/**
 * Post Controller
 * Handles all post-related business logic
 */

// Mock database
const posts = [
    { 
        id: 1, 
        title: 'First Post', 
        content: 'This is my first blog post', 
        userId: 1,
        published: true,
        tags: ['tech', 'nodejs'],
        createdAt: '2024-01-01T00:00:00Z'
    },
    { 
        id: 2, 
        title: 'Second Post', 
        content: 'Another interesting post', 
        userId: 2,
        published: true,
        tags: ['javascript'],
        createdAt: '2024-01-02T00:00:00Z'
    }
];

let nextId = 3;

// Get all posts
exports.getAllPosts = (req, res) => {
    const { limit = 10, offset = 0 } = req.query;
    const paginatedPosts = posts.slice(offset, offset + parseInt(limit));
    
    res.json({
        data: paginatedPosts,
        total: posts.length,
        limit: parseInt(limit),
        offset: parseInt(offset)
    });
};

// Get post by ID
exports.getPostById = (req, res) => {
    const post = posts.find(p => p.id === parseInt(req.params.id));
    
    if (!post) {
        return res.status(404).json({ error: 'Post not found' });
    }
    
    res.json(post);
};

// Create new post
exports.createPost = (req, res) => {
    const newPost = {
        id: nextId++,
        title: req.body.title,
        content: req.body.content,
        userId: req.body.userId,
        published: req.body.published || false,
        tags: req.body.tags || [],
        createdAt: new Date().toISOString()
    };
    
    posts.push(newPost);
    res.status(201).json(newPost);
};

// Update post
exports.updatePost = (req, res) => {
    const postIndex = posts.findIndex(p => p.id === parseInt(req.params.id));
    
    if (postIndex === -1) {
        return res.status(404).json({ error: 'Post not found' });
    }
    
    posts[postIndex] = {
        ...posts[postIndex],
        ...req.body,
        id: posts[postIndex].id,
        updatedAt: new Date().toISOString()
    };
    
    res.json(posts[postIndex]);
};

// Delete post
exports.deletePost = (req, res) => {
    const postIndex = posts.findIndex(p => p.id === parseInt(req.params.id));
    
    if (postIndex === -1) {
        return res.status(404).json({ error: 'Post not found' });
    }
    
    posts.splice(postIndex, 1);
    res.status(204).send();
};
