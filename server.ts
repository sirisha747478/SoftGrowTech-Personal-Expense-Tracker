import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cors from 'cors';

const SECRET_KEY = process.env.SECRET_KEY || 'your-super-secret-key-for-jwt-generation';

function setupDatabase() {
  const db = new Database('./expense_tracker.db');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      password_hash TEXT
    );
    
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      amount REAL NOT NULL,
      category TEXT,
      type TEXT NOT NULL,
      date TEXT,
      description TEXT,
      is_recurring BOOLEAN DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users (id)
    );
    
    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      category TEXT,
      limit_amount REAL NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users (id)
    );
  `);

  return db;
}

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  const db = setupDatabase();

  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // --- Authentication Middleware ---
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) return res.status(401).json({ detail: "Not authenticated" });

    jwt.verify(token, SECRET_KEY, (err: any, user: any) => {
      if (err) return res.status(401).json({ detail: "Invalid token" });
      req.user = user;
      next();
    });
  };

  // --- API Routes ---

  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password } = req.body;
      
      const existingUser = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (existingUser) {
        return res.status(400).json({ detail: "Email already registered" });
      }

      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      const result = db.prepare(
        'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)'
      ).run(name, email, password_hash);

      res.json({ id: result.lastInsertRowid, name, email });
    } catch (error) {
      res.status(500).json({ detail: "Internal server error" });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
      if (!user) {
        return res.status(401).json({ detail: "Incorrect email or password" });
      }

      const validPassword = await bcrypt.compare(password, user.password_hash);
      if (!validPassword) {
        return res.status(401).json({ detail: "Incorrect email or password" });
      }

      const token = jwt.sign({ sub: user.email, id: user.id }, SECRET_KEY, { expiresIn: '7d' });
      res.json({ access_token: token, token_type: "bearer" });
    } catch (error) {
      res.status(500).json({ detail: "Internal server error" });
    }
  });

  app.get('/api/transactions', authenticateToken, (req: any, res: any) => {
    try {
      const { type, category } = req.query;
      let query = 'SELECT * FROM transactions WHERE user_id = ?';
      const params: any[] = [req.user.id];

      if (type) {
        query += ' AND type = ?';
        params.push(type);
      }
      if (category) {
        query += ' AND category = ?';
        params.push(category);
      }

      query += ' ORDER BY date DESC';
      
      const transactions = db.prepare(query).all(...params);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ detail: "Internal server error" });
    }
  });

  app.post('/api/transactions', authenticateToken, (req: any, res: any) => {
    try {
      const { amount, category, type, date, description, is_recurring } = req.body;
      
      const result = db.prepare(
        'INSERT INTO transactions (user_id, amount, category, type, date, description, is_recurring) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(req.user.id, amount, category, type, date, description, is_recurring ? 1 : 0);

      const newTransaction = db.prepare('SELECT * FROM transactions WHERE id = ?').get(result.lastInsertRowid);
      res.json(newTransaction);
    } catch (error) {
      res.status(500).json({ detail: "Internal server error" });
    }
  });

  app.delete('/api/transactions/:id', authenticateToken, (req: any, res: any) => {
    try {
      const result = db.prepare(
        'DELETE FROM transactions WHERE id = ? AND user_id = ?'
      ).run(req.params.id, req.user.id);

      if (result.changes === 0) {
        return res.status(404).json({ detail: "Transaction not found" });
      }

      res.json({ detail: "Transaction deleted successfully" });
    } catch (error) {
      res.status(500).json({ detail: "Internal server error" });
    }
  });

  app.get('/api/summary', authenticateToken, (req: any, res: any) => {
    try {
      const transactions = db.prepare('SELECT amount, type FROM transactions WHERE user_id = ?').all(req.user.id) as any[];
      
      let total_income = 0;
      let total_expense = 0;

      transactions.forEach((t: any) => {
        if (t.type === 'income') total_income += t.amount;
        else if (t.type === 'expense') total_expense += t.amount;
      });

      res.json({
        total_income,
        total_expense,
        balance: total_income - total_expense
      });
    } catch (error) {
      res.status(500).json({ detail: "Internal server error" });
    }
  });

  // --- Budget Routes ---

  app.get('/api/budgets', authenticateToken, (req: any, res: any) => {
    try {
      const budgets = db.prepare('SELECT * FROM budgets WHERE user_id = ?').all(req.user.id);
      res.json(budgets);
    } catch (error) {
      res.status(500).json({ detail: "Internal server error" });
    }
  });

  app.post('/api/budgets', authenticateToken, (req: any, res: any) => {
    try {
      const { category, limit_amount } = req.body;
      
      // Check if budget already exists for this category
      const existing = db.prepare('SELECT * FROM budgets WHERE user_id = ? AND category = ?').get(req.user.id, category);
      
      if (existing) {
        // Update existing
        db.prepare('UPDATE budgets SET limit_amount = ? WHERE id = ?').run(limit_amount, (existing as any).id);
        const updated = db.prepare('SELECT * FROM budgets WHERE id = ?').get((existing as any).id);
        return res.json(updated);
      }

      const result = db.prepare(
        'INSERT INTO budgets (user_id, category, limit_amount) VALUES (?, ?, ?)'
      ).run(req.user.id, category, limit_amount);

      const newBudget = db.prepare('SELECT * FROM budgets WHERE id = ?').get(result.lastInsertRowid);
      res.json(newBudget);
    } catch (error) {
      res.status(500).json({ detail: "Internal server error" });
    }
  });

  app.put('/api/budgets/:id', authenticateToken, (req: any, res: any) => {
    try {
      const { limit_amount } = req.body;
      const result = db.prepare(
        'UPDATE budgets SET limit_amount = ? WHERE id = ? AND user_id = ?'
      ).run(limit_amount, req.params.id, req.user.id);

      if (result.changes === 0) {
        return res.status(404).json({ detail: "Budget not found" });
      }

      const updated = db.prepare('SELECT * FROM budgets WHERE id = ?').get(req.params.id);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ detail: "Internal server error" });
    }
  });

  app.delete('/api/budgets/:id', authenticateToken, (req: any, res: any) => {
    try {
      const result = db.prepare(
        'DELETE FROM budgets WHERE id = ? AND user_id = ?'
      ).run(req.params.id, req.user.id);

      if (result.changes === 0) {
        return res.status(404).json({ detail: "Budget not found" });
      }

      res.json({ detail: "Budget deleted successfully" });
    } catch (error) {
      res.status(500).json({ detail: "Internal server error" });
    }
  });

  app.get('/api/budgets/progress', authenticateToken, (req: any, res: any) => {
    try {
      // Get current month's start and end dates
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();

      const budgets = db.prepare('SELECT * FROM budgets WHERE user_id = ?').all(req.user.id) as any[];
      
      const progress = budgets.map(budget => {
        const spentResult = db.prepare(`
          SELECT SUM(amount) as total_spent 
          FROM transactions 
          WHERE user_id = ? AND category = ? AND type = 'expense' AND date >= ? AND date <= ?
        `).get(req.user.id, budget.category, startOfMonth, endOfMonth) as any;
        
        const spent = spentResult.total_spent || 0;
        
        return {
          ...budget,
          spent,
          remaining: budget.limit_amount - spent,
          percentage: Math.min((spent / budget.limit_amount) * 100, 100)
        };
      });

      res.json(progress);
    } catch (error) {
      res.status(500).json({ detail: "Internal server error" });
    }
  });

  // --- Vite Middleware for Development ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
