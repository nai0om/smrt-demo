# 🎫 SMRT Ticketing System

## Overview
A comprehensive ticketing management system integrated into the SMRT Feedback Dashboard, allowing staff to view, manage, and resolve complaints and surveys through a professional ticketing interface.

---

## ✨ Features

### 1. **Unified Ticket View**
- Display both **complaints** and **surveys** in a single ticketing interface
- Each ticket gets a unique ID:
  - Complaints: `SMC-YYYYMMDD-XXXX` (existing reference number)
  - Surveys: `SURVEY-{ID}`

### 2. **Advanced Filtering**
- **Type Filter**: All Tickets / Complaints / Surveys
- **Status Filter**: All Status / Pending / In Progress / Resolved / Closed
- **Priority Filter**: All Priority / High / Normal / Low
- **Search**: Search by ticket ID, content, station name

### 3. **Real-time Statistics**
- **Total Tickets**: Overall count
- **Pending**: Awaiting action
- **In Progress**: Currently being handled
- **Resolved/Closed**: Completed tickets

### 4. **Ticket Management**
- **View Details**: Click 👁️ to see full ticket information
- **Update Status**: Click ✏️ to change status and priority
- **Resolution Tracking**: Mandatory reason when closing tickets
- **Contact Information**: Full access to customer details (name, phone, email)

### 5. **Status Workflow**
```
Pending → In Progress → Resolved → Closed
```
- Staff can move tickets through these stages
- Resolution reason required for Resolved/Closed status
- Tracks who resolved the ticket and when

---

## 🗂️ Database Schema Updates

### Complaints Table
Added new fields:
```sql
resolution_reason TEXT        -- Reason for closure/resolution
resolved_by TEXT              -- Staff member who resolved
resolved_at DATETIME          -- When it was resolved
updated_at DATETIME           -- Last update timestamp
```

---

## 🔌 API Endpoints

### 1. Get All Tickets
```
GET /api/tickets
```
**Response:**
```json
{
  "tickets": [
    {
      "id": 1,
      "ticketId": "SMC-20241216-0001",
      "type": "complaint",
      "status": "pending",
      "priority": "high",
      "category": "Cleanliness",
      "line": "North-South Line",
      "station": "Jurong East",
      "name": "John Doe",
      "phone": "+65 9123 4567",
      "email": "john@example.com",
      "content": "Train was very dirty...",
      "created_at": "2024-12-16T10:30:00Z",
      "updated_at": "2024-12-16T10:30:00Z"
    },
    {
      "id": 5,
      "ticketId": "SURVEY-5",
      "type": "survey",
      "status": "completed",
      "priority": "low",
      "category": "Crowding",
      "line": "East-West Line",
      "station": "Clementi",
      "content": "Train was quite crowded during peak hours",
      "created_at": "2024-12-16T11:15:00Z"
    }
  ]
}
```

### 2. Get Ticket by ID
```
GET /api/tickets/:type/:id
```
**Parameters:**
- `type`: "complaint" or "survey"
- `id`: Ticket ID (integer)

**Response:**
```json
{
  "ticket": {
    "id": 1,
    "reference_number": "SMC-20241216-0001",
    "description": "Train was very dirty...",
    "status": "pending",
    ...
  }
}
```

### 3. Update Complaint Status
```
PATCH /api/tickets/complaint/:id
```
**Request Body:**
```json
{
  "status": "resolved",
  "priority": "high",
  "resolutionReason": "Train has been deep cleaned. Additional cleaning schedule implemented.",
  "resolvedBy": "Staff-A123"
}
```

**Response:**
```json
{
  "success": true,
  "ticket": { ... },
  "message": "Ticket updated successfully"
}
```

---

## 🎨 UI Components

### Main View
- **Header**: SMRT red gradient with navigation
- **Filters Bar**: Horizontal layout with dropdowns and search
- **Stats Cards**: Color-coded summary boxes
- **Ticket Table**: Sortable, filterable list with action buttons

### Ticket Detail Modal
Shows comprehensive information:
- Ticket ID and type
- Current status and priority
- Category, station, and line
- Full description/comments
- Contact information (for complaints)
- Resolution details (if resolved)
- Creation and update timestamps

### Update Status Modal
Form for updating tickets:
- Status dropdown (Pending → In Progress → Resolved → Closed)
- Priority dropdown (Low, Normal, High)
- Resolution reason textarea (required for Resolved/Closed)
- Resolved by field (staff name/ID)
- Cancel/Update buttons

---

## 🎯 Status Badges

### Type Badges
- 🎨 **Complaint**: Red background (`#ffebee`)
- 🎨 **Survey**: Blue background (`#e3f2fd`)

### Status Badges
- 🎨 **Pending**: Orange (`#fff3e0`)
- 🎨 **In Progress**: Blue (`#e3f2fd`)
- 🎨 **Resolved/Closed**: Green (`#e8f5e9`)

### Priority Badges
- 🎨 **High**: Red (`#ffebee`)
- 🎨 **Normal**: Orange (`#fff3e0`)
- 🎨 **Low**: Green (`#e8f5e9`)

### Line Badges
Uses official SMRT line colors:
- 🟥 North-South (NS): `#D42E12`
- 🟩 East-West (EW): `#009645`
- 🟧 Circle (CC): `#FA9E0D`
- 🟪 North-East (NE): `#9900AA`
- 🟦 Downtown (DT): `#005EC4`
- 🟫 Thomson-EC (TE): `#9D5B25`

---

## 🚀 Navigation

### From Chatbot
- Click **"🎫 Tickets"** in the header

### From Dashboard
- Click **"🎫 Tickets"** in the header

### From Tickets Page
- Click **"← Back to Dashboard"** to return

---

## 📋 Usage Workflow

### For Staff Members:

1. **Access Ticketing System**
   - Navigate to `/tickets` from chatbot or dashboard

2. **Filter Tickets**
   - Use type/status/priority filters
   - Search by keyword or ticket ID

3. **View Ticket Details**
   - Click 👁️ on any ticket
   - Review all information
   - Note contact details for follow-up

4. **Update Status**
   - Click ✏️ on complaint tickets
   - Change status to "In Progress" when starting
   - Update priority if needed

5. **Resolve Ticket**
   - Change status to "Resolved" or "Closed"
   - **Must provide resolution reason**
   - Add your staff ID in "Resolved By"
   - Submit update

6. **Track Progress**
   - Monitor stats cards for pending items
   - Use filters to find specific tickets
   - Search for customer names or stations

---

## 🔄 Data Flow

```
User submits complaint/survey
         ↓
Saved to SQLite database
         ↓
Appears in Ticketing System
         ↓
Staff filters and views ticket
         ↓
Staff updates status/priority
         ↓
Database updated with resolution
         ↓
Ticket marked as resolved/closed
```

---

## 🎓 Key Features for Demo

1. **Professional Interface**
   - Clean, modern design following SMRT branding
   - Intuitive filtering and search
   - Color-coded status indicators

2. **Complete Ticket Lifecycle**
   - From submission to resolution
   - Mandatory resolution tracking
   - Audit trail (created, updated, resolved timestamps)

3. **Comprehensive Information**
   - All complaint/survey data accessible
   - Contact information readily available
   - Location tracking (station + line)

4. **Multi-filter Support**
   - Combine filters for precise results
   - Real-time statistics update
   - Instant search functionality

5. **Staff Accountability**
   - Track who resolved each ticket
   - Resolution reasons documented
   - Update timestamps maintained

---

## 🔧 Technical Implementation

### Frontend (`Tickets.vue`)
- **Framework**: Vue 3 Composition API
- **Routing**: Vue Router
- **HTTP**: Axios
- **State Management**: Vue Reactivity (ref, computed)
- **Styling**: Scoped CSS with SMRT branding

### Backend (`index.ts`)
- **Framework**: Express.js
- **Routes**: RESTful API endpoints
- **Database**: SQLite via better-sqlite3
- **Validation**: Required fields, status workflows

### Database (`database.service.ts`)
- **Functions**:
  - `getAllTickets()` - Fetch all tickets
  - `getComplaintById()` - Get specific complaint
  - `getSurveyById()` - Get specific survey
  - `updateComplaintStatus()` - Update ticket status
- **Features**:
  - Automatic timestamp updates
  - Resolution tracking
  - Combined complaint + survey queries

---

## 📊 Sample Ticket Data

### Complaint Example
```json
{
  "id": 1,
  "ticketId": "SMC-20241216-0001",
  "type": "complaint",
  "status": "pending",
  "priority": "high",
  "category": "Cleanliness",
  "line": "North-South Line",
  "station": "Jurong East",
  "name": "John Doe",
  "phone": "+65 9123 4567",
  "email": "john.doe@email.com",
  "content": "The train carriage was extremely dirty with trash on the floor.",
  "resolution_reason": null,
  "resolved_by": null,
  "resolved_at": null,
  "created_at": "2024-12-16T10:30:00Z",
  "updated_at": "2024-12-16T10:30:00Z"
}
```

### Survey Example
```json
{
  "id": 5,
  "ticketId": "SURVEY-5",
  "type": "survey",
  "status": "completed",
  "priority": "low",
  "category": "Crowding",
  "line": "East-West Line",
  "station": "Clementi",
  "content": "Train was quite crowded during peak hours",
  "created_at": "2024-12-16T11:15:00Z"
}
```

---

## ✅ Validation Rules

### Update Status
- **Status**: Must be one of: pending, in-progress, resolved, closed
- **Priority**: Must be one of: low, normal, high
- **Resolution Reason**: Required when status = resolved or closed (minimum 10 characters recommended)
- **Resolved By**: Optional but recommended for accountability

---

## 🎉 Success!

The Ticketing System is now fully integrated and operational. It provides a professional, efficient way to manage all customer feedback through a centralized interface with complete status tracking and resolution documentation.

### Quick Start
1. Submit feedback via chatbot or survey
2. Navigate to `/tickets`
3. View, filter, and manage all tickets
4. Update status and add resolution notes
5. Track progress through statistics

**The system is ready for demo! 🚀**



