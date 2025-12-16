import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Ensure data directory exists
const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'smrt-feedback.db');
const db: Database.Database = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
function initializeDatabase() {
  // Create surveys table
  db.exec(`
    CREATE TABLE IF NOT EXISTS surveys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rating INTEGER NOT NULL,
      category TEXT NOT NULL,
      comments TEXT,
      line TEXT,
      station TEXT,
      asset_id TEXT,
      sentiment TEXT,
      session_id TEXT,
      timestamp TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create complaints table
  db.exec(`
    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_number TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      line TEXT NOT NULL,
      station TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      priority TEXT DEFAULT 'normal',
      status TEXT DEFAULT 'pending',
      resolution_reason TEXT,
      resolved_by TEXT,
      resolved_at DATETIME,
      session_id TEXT,
      timestamp TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('✅ Database initialized successfully');
}

// Initialize on module load
initializeDatabase();

// Survey operations
export function saveSurvey(surveyData: {
  rating: number;
  category: string;
  comments?: string;
  line?: string;
  station?: string;
  assetId?: string;
  sentiment?: string;
  sessionId?: string;
  timestamp: string;
}) {
  const stmt = db.prepare(`
    INSERT INTO surveys (rating, category, comments, line, station, asset_id, sentiment, session_id, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    surveyData.rating,
    surveyData.category,
    surveyData.comments || null,
    surveyData.line || null,
    surveyData.station || null,
    surveyData.assetId || null,
    surveyData.sentiment || null,
    surveyData.sessionId || null,
    surveyData.timestamp
  );

  return { id: result.lastInsertRowid, ...surveyData };
}

// Complaint operations
export function saveComplaint(complaintData: {
  referenceNumber: string;
  description: string;
  category: string;
  line: string;
  station: string;
  name: string;
  phone?: string;
  email?: string;
  priority?: string;
  status?: string;
  sessionId?: string;
  timestamp: string;
}) {
  const stmt = db.prepare(`
    INSERT INTO complaints (
      reference_number, description, category, line, station, 
      name, phone, email, priority, status, session_id, timestamp
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    complaintData.referenceNumber,
    complaintData.description,
    complaintData.category,
    complaintData.line,
    complaintData.station,
    complaintData.name,
    complaintData.phone || null,
    complaintData.email || null,
    complaintData.priority || 'normal',
    complaintData.status || 'pending',
    complaintData.sessionId || null,
    complaintData.timestamp
  );

  return { id: result.lastInsertRowid, ...complaintData };
}

// Dashboard analytics
export function getDashboardStats() {
  // Total counts
  const totalSurveys = db.prepare('SELECT COUNT(*) as count FROM surveys').get() as { count: number };
  const totalComplaints = db.prepare('SELECT COUNT(*) as count FROM complaints').get() as { count: number };

  // Survey stats
  const avgRating = db.prepare('SELECT AVG(rating) as avg FROM surveys').get() as { avg: number };
  const surveysByRating = db.prepare(`
    SELECT rating, COUNT(*) as count 
    FROM surveys 
    GROUP BY rating 
    ORDER BY rating DESC
  `).all();

  const surveysByCategory = db.prepare(`
    SELECT category, COUNT(*) as count 
    FROM surveys 
    GROUP BY category 
    ORDER BY count DESC
  `).all();

  const sentimentBreakdown = db.prepare(`
    SELECT sentiment, COUNT(*) as count 
    FROM surveys 
    WHERE sentiment IS NOT NULL
    GROUP BY sentiment
  `).all();

  // Complaint stats
  const complaintsByCategory = db.prepare(`
    SELECT category, COUNT(*) as count 
    FROM complaints 
    GROUP BY category 
    ORDER BY count DESC
  `).all();

  const complaintsByStatus = db.prepare(`
    SELECT status, COUNT(*) as count 
    FROM complaints 
    GROUP BY status
  `).all();

  const complaintsByPriority = db.prepare(`
    SELECT priority, COUNT(*) as count 
    FROM complaints 
    GROUP BY priority
  `).all();

  // Recent activity
  const recentSurveys = db.prepare(`
    SELECT * FROM surveys 
    ORDER BY created_at DESC 
    LIMIT 10
  `).all();

  const recentComplaints = db.prepare(`
    SELECT * FROM complaints 
    ORDER BY created_at DESC 
    LIMIT 10
  `).all();

  return {
    totals: {
      surveys: totalSurveys.count,
      complaints: totalComplaints.count,
      averageRating: avgRating.avg ? Number(avgRating.avg.toFixed(2)) : 0,
    },
    surveys: {
      byRating: surveysByRating,
      byCategory: surveysByCategory,
      sentiment: sentimentBreakdown,
    },
    complaints: {
      byCategory: complaintsByCategory,
      byStatus: complaintsByStatus,
      byPriority: complaintsByPriority,
    },
    recent: {
      surveys: recentSurveys,
      complaints: recentComplaints,
    },
  };
}

// Get complaints by station (for map)
export function getComplaintsByStation() {
  const stmt = db.prepare(`
    SELECT 
      station,
      line,
      COUNT(*) as count,
      SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) as high_priority_count,
      GROUP_CONCAT(DISTINCT category) as categories
    FROM complaints
    GROUP BY station, line
    ORDER BY count DESC
  `);

  return stmt.all();
}

// Get surveys by station (for map)
export function getSurveysByStation() {
  const stmt = db.prepare(`
    SELECT 
      station,
      line,
      COUNT(*) as count,
      AVG(rating) as avg_rating,
      GROUP_CONCAT(DISTINCT category) as categories
    FROM surveys
    WHERE station IS NOT NULL
    GROUP BY station, line
    ORDER BY count DESC
  `);

  return stmt.all();
}

// Get all tickets (complaints and surveys) for ticketing system
export function getAllTickets() {
  const complaints = db.prepare(`
    SELECT 
      id,
      reference_number as ticketId,
      'complaint' as type,
      description as content,
      category,
      line,
      station,
      name,
      phone,
      email,
      priority,
      status,
      resolution_reason,
      resolved_by,
      resolved_at,
      timestamp,
      created_at,
      updated_at
    FROM complaints
    ORDER BY created_at DESC
  `).all();

  const surveys = db.prepare(`
    SELECT 
      id,
      'SURVEY-' || id as ticketId,
      'survey' as type,
      comments as content,
      category,
      line,
      station,
      NULL as name,
      NULL as phone,
      NULL as email,
      CASE 
        WHEN rating <= 2 THEN 'high'
        WHEN rating = 3 THEN 'normal'
        ELSE 'low'
      END as priority,
      'completed' as status,
      NULL as resolution_reason,
      NULL as resolved_by,
      NULL as resolved_at,
      timestamp,
      created_at,
      created_at as updated_at
    FROM surveys
    ORDER BY created_at DESC
  `).all();

  return [...complaints, ...surveys].sort((a: any, b: any) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

// Update complaint status
export function updateComplaintStatus(id: number, updates: {
  status?: string;
  priority?: string;
  resolutionReason?: string;
  resolvedBy?: string;
}) {
  const fields: string[] = [];
  const values: any[] = [];

  if (updates.status !== undefined) {
    fields.push('status = ?');
    values.push(updates.status);
    
    // If status is resolved or closed, set resolved_at
    if (updates.status === 'resolved' || updates.status === 'closed') {
      fields.push('resolved_at = CURRENT_TIMESTAMP');
    }
  }

  if (updates.priority !== undefined) {
    fields.push('priority = ?');
    values.push(updates.priority);
  }

  if (updates.resolutionReason !== undefined) {
    fields.push('resolution_reason = ?');
    values.push(updates.resolutionReason);
  }

  if (updates.resolvedBy !== undefined) {
    fields.push('resolved_by = ?');
    values.push(updates.resolvedBy);
  }

  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  const stmt = db.prepare(`
    UPDATE complaints 
    SET ${fields.join(', ')}
    WHERE id = ?
  `);

  stmt.run(...values);

  return db.prepare('SELECT * FROM complaints WHERE id = ?').get(id);
}

// Get complaint by ID
export function getComplaintById(id: number) {
  return db.prepare('SELECT * FROM complaints WHERE id = ?').get(id);
}

// Get survey by ID
export function getSurveyById(id: number) {
  return db.prepare('SELECT * FROM surveys WHERE id = ?').get(id);
}

export default db;

