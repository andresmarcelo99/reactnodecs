# Coding Practice Problems with Solutions

## Frontend Challenges

### Problem 1: React Todo App with TypeScript

**Requirements:**
- Add, edit, delete todos
- Mark todos as complete/incomplete
- Filter todos (all, active, completed)
- Persist data in localStorage
- Use TypeScript throughout

**Solution:**

```typescript
// types.ts
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
}

export type FilterType = 'all' | 'active' | 'completed';
```

```typescript
// TodoApp.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { Todo, FilterType } from './types';

const TodoApp: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [newTodo, setNewTodo] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  // Load todos from localStorage on mount
  useEffect(() => {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
      try {
        const parsedTodos = JSON.parse(savedTodos).map((todo: any) => ({
          ...todo,
          createdAt: new Date(todo.createdAt)
        }));
        setTodos(parsedTodos);
      } catch (error) {
        console.error('Failed to parse todos from localStorage:', error);
      }
    }
  }, []);

  // Save todos to localStorage whenever todos change
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    if (newTodo.trim()) {
      const todo: Todo = {
        id: crypto.randomUUID(),
        text: newTodo.trim(),
        completed: false,
        createdAt: new Date()
      };
      setTodos(prev => [...prev, todo]);
      setNewTodo('');
    }
  };

  const deleteTodo = (id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  const toggleTodo = (id: string) => {
    setTodos(prev => 
      prev.map(todo => 
        todo.id === id 
          ? { ...todo, completed: !todo.completed }
          : todo
      )
    );
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  const saveEdit = () => {
    if (editingId && editText.trim()) {
      setTodos(prev =>
        prev.map(todo =>
          todo.id === editingId
            ? { ...todo, text: editText.trim() }
            : todo
        )
      );
    }
    setEditingId(null);
    setEditText('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed);
      case 'completed':
        return todos.filter(todo => todo.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const active = total - completed;
    return { total, completed, active };
  }, [todos]);

  return (
    <div className="todo-app">
      <h1>Todo App</h1>
      
      {/* Add new todo */}
      <div className="add-todo">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addTodo()}
          placeholder="What needs to be done?"
        />
        <button onClick={addTodo} disabled={!newTodo.trim()}>
          Add
        </button>
      </div>

      {/* Filter buttons */}
      <div className="filters">
        <button 
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          All ({stats.total})
        </button>
        <button 
          className={filter === 'active' ? 'active' : ''}
          onClick={() => setFilter('active')}
        >
          Active ({stats.active})
        </button>
        <button 
          className={filter === 'completed' ? 'active' : ''}
          onClick={() => setFilter('completed')}
        >
          Completed ({stats.completed})
        </button>
      </div>

      {/* Todo list */}
      <ul className="todo-list">
        {filteredTodos.map(todo => (
          <li key={todo.id} className={todo.completed ? 'completed' : ''}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
            />
            
            {editingId === todo.id ? (
              <div className="edit-mode">
                <input
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') saveEdit();
                    if (e.key === 'Escape') cancelEdit();
                  }}
                  autoFocus
                />
                <button onClick={saveEdit}>Save</button>
                <button onClick={cancelEdit}>Cancel</button>
              </div>
            ) : (
              <div className="view-mode">
                <span onDoubleClick={() => startEdit(todo)}>
                  {todo.text}
                </span>
                <div className="actions">
                  <button onClick={() => startEdit(todo)}>Edit</button>
                  <button onClick={() => deleteTodo(todo.id)}>Delete</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>

      {todos.length === 0 && (
        <p className="empty-state">No todos yet. Add one above!</p>
      )}
    </div>
  );
};

export default TodoApp;
```

### Problem 2: Debounced Search Hook

```typescript
// useDebounce.ts
import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

```typescript
// SearchComponent.tsx
import React, { useState, useEffect } from 'react';
import { useDebounce } from './useDebounce';

interface SearchResult {
  id: string;
  title: string;
  description: string;
}

interface SearchComponentProps {
  onSearch: (query: string) => Promise<SearchResult[]>;
  placeholder?: string;
  debounceDelay?: number;
}

const SearchComponent: React.FC<SearchComponentProps> = ({
  onSearch,
  placeholder = "Search...",
  debounceDelay = 300
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debouncedQuery = useDebounce(query, debounceDelay);

  useEffect(() => {
    const performSearch = async () => {
      if (!debouncedQuery.trim()) {
        setResults([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const searchResults = await onSearch(debouncedQuery);
        setResults(searchResults);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed');
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    performSearch();
  }, [debouncedQuery, onSearch]);

  return (
    <div className="search-component">
      <div className="search-input-container">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="search-input"
        />
        {isLoading && <div className="loading-spinner">Loading...</div>}
      </div>

      {error && (
        <div className="error-message">
          Error: {error}
        </div>
      )}

      {!isLoading && !error && debouncedQuery && results.length === 0 && (
        <div className="no-results">
          No results found for "{debouncedQuery}"
        </div>
      )}

      {results.length > 0 && (
        <ul className="search-results">
          {results.map(result => (
            <li key={result.id} className="search-result">
              <h3>{result.title}</h3>
              <p>{result.description}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchComponent;
```

## Backend Challenges

### Problem 3: Express Blog API with TypeScript

```typescript
// types/index.ts
export interface User {
  id: string;
  email: string;
  username: string;
  password: string;
  createdAt: Date;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Comment {
  id: string;
  content: string;
  postId: string;
  authorId: string;
  createdAt: Date;
}

export interface AuthRequest extends Request {
  user?: User;
}
```

```typescript
// middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, User } from '../types';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export const authenticateToken = (
  req: AuthRequest, 
  res: Response, 
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    
    req.user = decoded as User;
    next();
  });
};
```

```typescript
// middleware/validation.ts
import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

export const validateRequest = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details.map(d => d.message)
      });
    }
    next();
  };
};

export const schemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    username: Joi.string().min(3).max(30).required(),
    password: Joi.string().min(6).required()
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  createPost: Joi.object({
    title: Joi.string().min(1).max(200).required(),
    content: Joi.string().min(1).required()
  }),

  createComment: Joi.object({
    content: Joi.string().min(1).max(500).required()
  })
};
```

```typescript
// routes/auth.ts
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validateRequest, schemas } from '../middleware/validation';
import { User } from '../types';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Mock database (replace with real database)
const users: User[] = [];

router.post('/register', validateRequest(schemas.register), async (req, res) => {
  try {
    const { email, username, password } = req.body;

    // Check if user already exists
    const existingUser = users.find(u => u.email === email || u.username === username);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user: User = {
      id: crypto.randomUUID(),
      email,
      username,
      password: hashedPassword,
      createdAt: new Date()
    };

    users.push(user);

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/login', validateRequest(schemas.login), async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
```

```typescript
// routes/posts.ts
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { validateRequest, schemas } from '../middleware/validation';
import { Post, Comment, AuthRequest } from '../types';

const router = express.Router();

// Mock databases
const posts: Post[] = [];
const comments: Comment[] = [];

// Get all posts
router.get('/', (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = (page - 1) * limit;

    const paginatedPosts = posts
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(offset, offset + limit);

    res.json({
      posts: paginatedPosts,
      total: posts.length,
      page,
      totalPages: Math.ceil(posts.length / limit)
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create post
router.post('/', authenticateToken, validateRequest(schemas.createPost), (req: AuthRequest, res) => {
  try {
    const { title, content } = req.body;

    const post: Post = {
      id: crypto.randomUUID(),
      title,
      content,
      authorId: req.user!.id,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    posts.push(post);

    res.status(201).json({
      message: 'Post created successfully',
      post
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single post
router.get('/:id', (req, res) => {
  try {
    const post = posts.find(p => p.id === req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const postComments = comments.filter(c => c.postId === post.id);

    res.json({
      post,
      comments: postComments
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update post
router.put('/:id', authenticateToken, validateRequest(schemas.createPost), (req: AuthRequest, res) => {
  try {
    const postIndex = posts.findIndex(p => p.id === req.params.id);
    if (postIndex === -1) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const post = posts[postIndex];
    if (post.authorId !== req.user!.id) {
      return res.status(403).json({ error: 'Not authorized to edit this post' });
    }

    const { title, content } = req.body;
    posts[postIndex] = {
      ...post,
      title,
      content,
      updatedAt: new Date()
    };

    res.json({
      message: 'Post updated successfully',
      post: posts[postIndex]
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete post
router.delete('/:id', authenticateToken, (req: AuthRequest, res) => {
  try {
    const postIndex = posts.findIndex(p => p.id === req.params.id);
    if (postIndex === -1) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const post = posts[postIndex];
    if (post.authorId !== req.user!.id) {
      return res.status(403).json({ error: 'Not authorized to delete this post' });
    }

    posts.splice(postIndex, 1);
    
    // Also delete associated comments
    const commentIndices = comments
      .map((comment, index) => comment.postId === req.params.id ? index : -1)
      .filter(index => index !== -1)
      .reverse();

    commentIndices.forEach(index => comments.splice(index, 1));

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add comment to post
router.post('/:id/comments', authenticateToken, validateRequest(schemas.createComment), (req: AuthRequest, res) => {
  try {
    const post = posts.find(p => p.id === req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const { content } = req.body;

    const comment: Comment = {
      id: crypto.randomUUID(),
      content,
      postId: post.id,
      authorId: req.user!.id,
      createdAt: new Date()
    };

    comments.push(comment);

    res.status(201).json({
      message: 'Comment added successfully',
      comment
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
```

```typescript
// app.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth';
import postRoutes from './routes/posts';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);

// Error handling
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
```

## SQL Practice Problems

### Problem 4: E-commerce Database Queries

```sql
-- Database Schema
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT
);

CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    category_id UUID REFERENCES categories(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id),
    product_id UUID REFERENCES products(id),
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL
);

CREATE TABLE product_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id),
    user_id UUID REFERENCES users(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);
CREATE INDEX idx_reviews_product ON product_reviews(product_id);
```

```sql
-- Query Solutions

-- 1. Find top 5 selling products by quantity
SELECT 
    p.id,
    p.name,
    SUM(oi.quantity) as total_sold,
    SUM(oi.quantity * oi.unit_price) as total_revenue
FROM products p
JOIN order_items oi ON p.id = oi.product_id
JOIN orders o ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY p.id, p.name
ORDER BY total_sold DESC
LIMIT 5;

-- 2. Get user order history with pagination
SELECT 
    o.id,
    o.total_amount,
    o.status,
    o.created_at,
    COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE o.user_id = $1  -- Parameter for user ID
GROUP BY o.id, o.total_amount, o.status, o.created_at
ORDER BY o.created_at DESC
LIMIT $2 OFFSET $3;  -- Parameters for pagination

-- 3. Calculate total revenue by month for the last year
SELECT 
    DATE_TRUNC('month', o.created_at) as month,
    SUM(o.total_amount) as monthly_revenue,
    COUNT(o.id) as order_count,
    COUNT(DISTINCT o.user_id) as unique_customers
FROM orders o
WHERE o.created_at >= CURRENT_DATE - INTERVAL '1 year'
    AND o.status = 'completed'
GROUP BY DATE_TRUNC('month', o.created_at)
ORDER BY month DESC;

-- 4. Find products with low inventory (less than 10 items)
SELECT 
    p.id,
    p.name,
    p.stock_quantity,
    c.name as category_name,
    COALESCE(SUM(oi.quantity), 0) as total_sold_last_30_days
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
LEFT JOIN order_items oi ON p.id = oi.product_id
LEFT JOIN orders o ON oi.order_id = o.id 
    AND o.created_at >= CURRENT_DATE - INTERVAL '30 days'
    AND o.status = 'completed'
WHERE p.stock_quantity < 10
GROUP BY p.id, p.name, p.stock_quantity, c.name
ORDER BY p.stock_quantity ASC;

-- 5. Get average rating by product with review count
SELECT 
    p.id,
    p.name,
    ROUND(AVG(pr.rating), 2) as average_rating,
    COUNT(pr.id) as review_count,
    CASE 
        WHEN COUNT(pr.id) >= 10 AND AVG(pr.rating) >= 4.0 THEN 'Highly Rated'
        WHEN COUNT(pr.id) >= 5 AND AVG(pr.rating) >= 3.0 THEN 'Well Rated'
        WHEN COUNT(pr.id) > 0 THEN 'Has Reviews'
        ELSE 'No Reviews'
    END as rating_status
FROM products p
LEFT JOIN product_reviews pr ON p.id = pr.product_id
GROUP BY p.id, p.name
ORDER BY average_rating DESC NULLS LAST;

-- 6. Complex query: Customer lifetime value
WITH customer_stats AS (
    SELECT 
        u.id,
        u.name,
        u.email,
        COUNT(DISTINCT o.id) as total_orders,
        SUM(o.total_amount) as total_spent,
        AVG(o.total_amount) as avg_order_value,
        MIN(o.created_at) as first_order_date,
        MAX(o.created_at) as last_order_date,
        EXTRACT(days FROM MAX(o.created_at) - MIN(o.created_at)) as customer_lifetime_days
    FROM users u
    JOIN orders o ON u.id = o.user_id
    WHERE o.status = 'completed'
    GROUP BY u.id, u.name, u.email
),
customer_segments AS (
    SELECT 
        *,
        CASE 
            WHEN total_spent > 1000 AND total_orders > 10 THEN 'VIP'
            WHEN total_spent > 500 AND total_orders > 5 THEN 'Premium'
            WHEN total_spent > 100 THEN 'Regular'
            ELSE 'New'
        END as customer_segment,
        CASE 
            WHEN customer_lifetime_days > 0 
            THEN ROUND(total_spent / (customer_lifetime_days + 1), 2)
            ELSE total_spent
        END as daily_value
    FROM customer_stats
)
SELECT 
    customer_segment,
    COUNT(*) as customer_count,
    ROUND(AVG(total_spent), 2) as avg_total_spent,
    ROUND(AVG(avg_order_value), 2) as avg_order_value,
    ROUND(AVG(daily_value), 2) as avg_daily_value
FROM customer_segments
GROUP BY customer_segment
ORDER BY avg_total_spent DESC;
```

## Testing Examples

### Problem 5: Playwright E2E Tests

```typescript
// tests/todo-app.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Todo App', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
  });

  test('should add a new todo', async ({ page }) => {
    const todoText = 'Learn Playwright testing';
    
    await page.fill('[placeholder="What needs to be done?"]', todoText);
    await page.press('[placeholder="What needs to be done?"]', 'Enter');

    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.locator('.todo-list li')).toContainText(todoText);
  });

  test('should mark todo as completed', async ({ page }) => {
    // Add a todo first
    await page.fill('[placeholder="What needs to be done?"]', 'Test todo');
    await page.press('[placeholder="What needs to be done?"]', 'Enter');

    // Mark as completed
    await page.click('.todo-list input[type="checkbox"]');

    await expect(page.locator('.todo-list li')).toHaveClass(/completed/);
  });

  test('should filter todos correctly', async ({ page }) => {
    // Add multiple todos
    const todos = ['Active todo', 'Completed todo'];
    
    for (const todo of todos) {
      await page.fill('[placeholder="What needs to be done?"]', todo);
      await page.press('[placeholder="What needs to be done?"]', 'Enter');
    }

    // Complete the second todo
    await page.click('.todo-list li:nth-child(2) input[type="checkbox"]');

    // Test active filter
    await page.click('button:has-text("Active")');
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.locator('.todo-list li')).toContainText('Active todo');

    // Test completed filter
    await page.click('button:has-text("Completed")');
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.locator('.todo-list li')).toContainText('Completed todo');

    // Test all filter
    await page.click('button:has-text("All")');
    await expect(page.locator('.todo-list li')).toHaveCount(2);
  });

  test('should edit todo by double clicking', async ({ page }) => {
    const originalText = 'Original todo';
    const editedText = 'Edited todo';

    // Add todo
    await page.fill('[placeholder="What needs to be done?"]', originalText);
    await page.press('[placeholder="What needs to be done?"]', 'Enter');

    // Double click to edit
    await page.dblclick('.todo-list li span');
    
    // Edit the todo
    await page.fill('.edit-mode input', editedText);
    await page.press('.edit-mode input', 'Enter');

    await expect(page.locator('.todo-list li')).toContainText(editedText);
    await expect(page.locator('.todo-list li')).not.toContainText(originalText);
  });

  test('should persist todos in localStorage', async ({ page }) => {
    const todoText = 'Persistent todo';

    // Add todo
    await page.fill('[placeholder="What needs to be done?"]', todoText);
    await page.press('[placeholder="What needs to be done?"]', 'Enter');

    // Reload page
    await page.reload();

    // Todo should still be there
    await expect(page.locator('.todo-list li')).toHaveCount(1);
    await expect(page.locator('.todo-list li')).toContainText(todoText);
  });

  test('should delete todo', async ({ page }) => {
    // Add todo
    await page.fill('[placeholder="What needs to be done?"]', 'Todo to delete');
    await page.press('[placeholder="What needs to be done?"]', 'Enter');

    // Delete todo
    await page.click('.todo-list li .actions button:has-text("Delete")');

    await expect(page.locator('.todo-list li')).toHaveCount(0);
    await expect(page.locator('.empty-state')).toBeVisible();
  });

  test('should handle empty states correctly', async ({ page }) => {
    // Initially should show empty state
    await expect(page.locator('.empty-state')).toBeVisible();
    await expect(page.locator('.empty-state')).toContainText('No todos yet');

    // Add a todo
    await page.fill('[placeholder="What needs to be done?"]', 'Test todo');
    await page.press('[placeholder="What needs to be done?"]', 'Enter');

    // Empty state should be hidden
    await expect(page.locator('.empty-state')).not.toBeVisible();

    // Delete the todo
    await page.click('.todo-list li .actions button:has-text("Delete")');

    // Empty state should be visible again
    await expect(page.locator('.empty-state')).toBeVisible();
  });

  test('should show correct counts in filter buttons', async ({ page }) => {
    // Add multiple todos
    const todos = ['Todo 1', 'Todo 2', 'Todo 3'];
    
    for (const todo of todos) {
      await page.fill('[placeholder="What needs to be done?"]', todo);
      await page.press('[placeholder="What needs to be done?"]', 'Enter');
    }

    // Complete one todo
    await page.click('.todo-list li:first-child input[type="checkbox"]');

    // Check counts
    await expect(page.locator('button:has-text("All")')).toContainText('(3)');
    await expect(page.locator('button:has-text("Active")')).toContainText('(2)');
    await expect(page.locator('button:has-text("Completed")')).toContainText('(1)');
  });
});
```

This comprehensive guide covers all the essential areas for your interview preparation. Practice these problems, understand the concepts, and you'll be well-prepared for the technical challenges ahead!
