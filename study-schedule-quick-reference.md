# Interview Preparation Study Schedule & Quick Reference

## 📅 2-Week Study Plan

### Week 1: Fundamentals & Core Concepts

#### Day 1-2: Frontend Deep Dive
- **Morning (2 hours):** React fundamentals, hooks, lifecycle
- **Afternoon (2 hours):** TypeScript interfaces, generics, utility types
- **Evening (1 hour):** Practice: Build Todo App with TypeScript

#### Day 3-4: Backend Foundations
- **Morning (2 hours):** Node.js event loop, modules, async programming
- **Afternoon (2 hours):** Express.js, middleware, REST API design
- **Evening (1 hour):** Practice: Build simple CRUD API

#### Day 5-6: Database & SQL
- **Morning (2 hours):** SQL fundamentals, joins, indexes
- **Afternoon (2 hours):** Query optimization, database design
- **Evening (1 hour):** Practice: Complex SQL queries

#### Day 7: Review & Practice
- **Morning (2 hours):** Review notes, flashcards
- **Afternoon (2 hours):** Full-stack mini project
- **Evening (1 hour):** Mock technical questions

### Week 2: Advanced Topics & System Design

#### Day 8-9: Advanced Frontend
- **Morning (2 hours):** Performance optimization, code splitting
- **Afternoon (2 hours):** Testing with Playwright
- **Evening (1 hour):** Practice: Advanced React patterns

#### Day 10-11: DevOps & CI/CD
- **Morning (2 hours):** Azure DevOps, pipeline setup
- **Afternoon (2 hours):** CI/CD best practices, deployment strategies
- **Evening (1 hour):** Practice: Set up complete pipeline

#### Day 12-13: System Design
- **Morning (2 hours):** System design principles, scalability
- **Afternoon (2 hours):** Practice system design problems
- **Evening (1 hour):** Review architecture patterns

#### Day 14: Final Preparation
- **Morning (2 hours):** Mock interviews, behavioral questions
- **Afternoon (2 hours):** Review weak areas
- **Evening (1 hour):** Prepare questions for interviewer

---

## 🔥 Quick Reference Cheat Sheet

### React Hooks Quick Reference

```javascript
// useState
const [state, setState] = useState(initialValue);

// useEffect
useEffect(() => {
    // Effect logic
    return () => {
        // Cleanup
    };
}, [dependencies]);

// useContext
const value = useContext(MyContext);

// useReducer
const [state, dispatch] = useReducer(reducer, initialState);

// useMemo
const memoizedValue = useMemo(() => computeExpensiveValue(a, b), [a, b]);

// useCallback
const memoizedCallback = useCallback(() => {
    doSomething(a, b);
}, [a, b]);

// Custom Hook Pattern
function useAPI(url) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        fetch(url)
            .then(res => res.json())
            .then(setData)
            .finally(() => setLoading(false));
    }, [url]);
    
    return { data, loading };
}
```

### TypeScript Quick Reference

```typescript
// Interface vs Type
interface User {
    id: string;
    name: string;
    email?: string; // Optional
}

type Status = 'pending' | 'approved' | 'rejected'; // Union

// Generics
function identity<T>(arg: T): T {
    return arg;
}

interface ApiResponse<T> {
    data: T;
    status: number;
}

// Utility Types
type PartialUser = Partial<User>; // All properties optional
type RequiredUser = Required<User>; // All properties required
type UserEmail = Pick<User, 'email'>; // Only email property
type UserWithoutId = Omit<User, 'id'>; // All except id

// Type Guards
function isString(value: any): value is string {
    return typeof value === 'string';
}
```

### Node.js & Express Quick Reference

```javascript
// Express Setup
const express = require('express');
const app = express();

app.use(express.json()); // Parse JSON
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded

// Middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

// Routes
app.get('/api/users', (req, res) => {
    res.json({ users: [] });
});

app.post('/api/users', (req, res) => {
    const { name, email } = req.body;
    // Validation and creation logic
    res.status(201).json({ success: true });
});

// Error Handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Async/Await Error Handling
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

app.get('/api/data', asyncHandler(async (req, res) => {
    const data = await fetchData();
    res.json(data);
}));
```

### SQL Quick Reference

```sql
-- Basic Queries
SELECT column1, column2 FROM table_name WHERE condition;
INSERT INTO table_name (col1, col2) VALUES (val1, val2);
UPDATE table_name SET col1 = val1 WHERE condition;
DELETE FROM table_name WHERE condition;

-- Joins
SELECT * FROM table1 t1
INNER JOIN table2 t2 ON t1.id = t2.table1_id;

SELECT * FROM table1 t1
LEFT JOIN table2 t2 ON t1.id = t2.table1_id;

-- Aggregations
SELECT COUNT(*), AVG(price), SUM(quantity)
FROM orders
WHERE created_at >= '2024-01-01'
GROUP BY customer_id
HAVING COUNT(*) > 5;

-- Window Functions
SELECT 
    employee_id,
    salary,
    ROW_NUMBER() OVER (ORDER BY salary DESC) as rank,
    LAG(salary) OVER (ORDER BY salary DESC) as prev_salary
FROM employees;

-- Common Patterns
-- Find duplicates
SELECT email, COUNT(*)
FROM users
GROUP BY email
HAVING COUNT(*) > 1;

-- Second highest salary
SELECT MAX(salary) as second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);
```

### Performance Optimization Checklist

#### Frontend Performance
```javascript
// Code Splitting
const LazyComponent = React.lazy(() => import('./LazyComponent'));

// Memoization
const ExpensiveComponent = React.memo(({ data }) => {
    const processedData = useMemo(() => processData(data), [data]);
    return <div>{processedData}</div>;
});

// Virtual Scrolling for Large Lists
import { FixedSizeList as List } from 'react-window';

// Image Optimization
<img 
    src="image.jpg" 
    loading="lazy" 
    srcSet="image-320w.jpg 320w, image-640w.jpg 640w"
    sizes="(max-width: 320px) 280px, 640px"
/>
```

#### Backend Performance
```javascript
// Database Connection Pooling
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 20, // Maximum number of connections
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

// Caching Strategy
const cache = new NodeCache({ stdTTL: 600 }); // 10 minutes

app.get('/api/data', async (req, res) => {
    const cacheKey = `data_${req.params.id}`;
    let data = cache.get(cacheKey);
    
    if (!data) {
        data = await fetchDataFromDB(req.params.id);
        cache.set(cacheKey, data);
    }
    
    res.json(data);
});

// Rate Limiting
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

---

## 🎯 Interview Day Checklist

### Technical Setup (Day Before)
- [ ] Test camera and microphone
- [ ] Ensure stable internet connection
- [ ] Set up development environment
- [ ] Have backup communication method
- [ ] Prepare workspace (quiet, good lighting)

### Documents Ready
- [ ] Updated resume (PDF)
- [ ] Portfolio/GitHub links
- [ ] List of questions for interviewer
- [ ] Notepad for taking notes
- [ ] Water and snacks nearby

### Morning of Interview
- [ ] Good breakfast and coffee
- [ ] Review key concepts (30 minutes)
- [ ] Practice elevator pitch
- [ ] Arrive 10 minutes early
- [ ] Deep breathing, stay calm

---

## 💡 Last-Minute Review (30 minutes)

### Core Concepts (10 minutes)
```javascript
// React Lifecycle
componentDidMount() → useEffect(() => {}, [])
componentDidUpdate() → useEffect(() => {})
componentWillUnmount() → useEffect(() => { return cleanup; }, [])

// Promise vs Async/Await
promise.then().catch() vs try/catch with await

// SQL Joins
INNER: Only matching records
LEFT: All from left + matching from right
RIGHT: All from right + matching from left
FULL: All records from both tables

// HTTP Status Codes
200: OK, 201: Created, 400: Bad Request
401: Unauthorized, 403: Forbidden, 404: Not Found
500: Internal Server Error
```

### Common Algorithms (10 minutes)
```javascript
// Binary Search
function binarySearch(arr, target) {
    let left = 0, right = arr.length - 1;
    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (arr[mid] === target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

// Debounce
function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

// Deep Clone
function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime());
    if (obj instanceof Array) return obj.map(deepClone);
    return Object.keys(obj).reduce((copy, key) => {
        copy[key] = deepClone(obj[key]);
        return copy;
    }, {});
}
```

### Behavioral Questions (10 minutes)
**STAR Method Template:**
- **Situation:** Context and background
- **Task:** What needed to be accomplished
- **Action:** What you did specifically
- **Result:** Outcome and what you learned

**Common Questions:**
1. "Tell me about a challenging project"
2. "How do you handle disagreements with team members?"
3. "Describe a time you had to learn something quickly"
4. "How do you prioritize tasks under tight deadlines?"
5. "Tell me about a mistake you made and how you handled it"

---

## 🔧 Tools & Resources

### Online Coding Practice
- **LeetCode:** Algorithm problems
- **CodePen:** Frontend experiments
- **StackBlitz:** Full-stack projects
- **Playwright Test Runner:** E2E testing

### Documentation References
- **React Docs:** reactjs.org/docs
- **TypeScript Handbook:** typescriptlang.org/docs
- **Node.js Docs:** nodejs.org/docs
- **MDN Web Docs:** developer.mozilla.org

### System Design Resources
- **High Scalability:** highscalability.com
- **AWS Architecture Center:** aws.amazon.com/architecture
- **System Design Primer:** github.com/donnemartin/system-design-primer

### Mock Interview Platforms
- **Pramp:** Free peer-to-peer practice
- **InterviewBit:** Technical interview prep
- **LeetCode Mock:** Timed coding interviews

---

## 🚀 Final Tips

### During Technical Interviews
1. **Think out loud** - Explain your reasoning
2. **Ask clarifying questions** before coding
3. **Start simple** then optimize
4. **Test your code** with examples
5. **Consider edge cases** and error handling

### Communication Tips
1. **Be enthusiastic** about the technology stack
2. **Show willingness to learn** new things
3. **Ask thoughtful questions** about the role
4. **Give specific examples** from your experience
5. **Follow up** with thank you email

### Red Flags to Avoid
- Don't bash previous employers
- Don't lie about experience
- Don't give up on difficult problems
- Don't ignore non-functional requirements
- Don't forget to test your solutions

Remember: **Preparation + Practice + Confidence = Success!** 

You've got this! 🎯