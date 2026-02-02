<template>
  <div class="tickets-page">
    <!-- Header -->
    <div class="tickets-header">
      <h1>🎫 Ticketing System</h1>
      <router-link to="/dashboard" class="back-link">← Back to Dashboard</router-link>
    </div>

    <!-- Filters -->
    <div class="filters">
      <div class="filter-group">
        <label>Type:</label>
        <select v-model="filterType">
          <option value="all">All Tickets</option>
          <option value="complaint">Complaints</option>
          <option value="survey">Surveys</option>
        </select>
      </div>

      <div class="filter-group">
        <label>Status:</label>
        <select v-model="filterStatus">
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <div class="filter-group">
        <label>Priority:</label>
        <select v-model="filterPriority">
          <option value="all">All Priority</option>
          <option value="high">High</option>
          <option value="normal">Normal</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div class="filter-group">
        <label>Search:</label>
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Search tickets..."
          class="search-input"
        />
      </div>

      <button @click="loadTickets" class="refresh-btn">🔄 Refresh</button>
    </div>

    <!-- Stats Summary -->
    <div class="ticket-stats">
      <div class="stat-box">
        <span class="stat-label">Total</span>
        <span class="stat-value">{{ stats.total }}</span>
      </div>
      <div class="stat-box pending">
        <span class="stat-label">Pending</span>
        <span class="stat-value">{{ stats.pending }}</span>
      </div>
      <div class="stat-box in-progress">
        <span class="stat-label">In Progress</span>
        <span class="stat-value">{{ stats.inProgress }}</span>
      </div>
      <div class="stat-box resolved">
        <span class="stat-label">Resolved</span>
        <span class="stat-value">{{ stats.resolved }}</span>
      </div>
    </div>

    <!-- Tickets Table -->
    <div class="tickets-container">
      <div v-if="loading" class="loading">Loading tickets...</div>
      <div v-else-if="filteredTickets.length === 0" class="no-tickets">No tickets found</div>
      <div v-else class="tickets-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Type</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Category</th>
              <th>Station</th>
              <th>Line</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr 
              v-for="ticket in filteredTickets" 
              :key="ticket.ticketId"
              :class="{ 'selected-row': selectedTicket?.id === ticket.id }"
            >
              <td>
                <span class="ticket-id">{{ ticket.ticketId }}</span>
              </td>
              <td>
                <span :class="['badge', 'type-' + ticket.type]">
                  {{ ticket.type === 'complaint' ? '⚠️ Complaint' : '📊 Survey' }}
                </span>
              </td>
              <td>
                <span :class="['badge', 'status-' + ticket.status]">
                  {{ ticket.status }}
                </span>
              </td>
              <td>
                <span :class="['badge', 'priority-' + ticket.priority]">
                  {{ ticket.priority }}
                </span>
              </td>
              <td>{{ ticket.category }}</td>
              <td>{{ ticket.station || '-' }}</td>
              <td>
                <span class="line-badge" :style="{ backgroundColor: getLineColor(ticket.line) }">
                  {{ getLineCode(ticket.line) }}
                </span>
              </td>
              <td>{{ formatDate(ticket.created_at) }}</td>
              <td>
                <button 
                  @click="viewTicket(ticket)" 
                  class="action-btn view-btn"
                  title="View Details"
                >
                  👁️
                </button>
                <button 
                  v-if="ticket.type === 'complaint' && ticket.status !== 'closed' && ticket.status !== 'resolved'"
                  @click="openUpdateModal(ticket)" 
                  class="action-btn edit-btn"
                  title="Update Status"
                >
                  ✏️
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Ticket Detail Modal -->
    <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h2>🎫 Ticket Details</h2>
          <button @click="closeDetailModal" class="close-btn">✕</button>
        </div>
        <div class="modal-content" v-if="selectedTicket">
          <div class="detail-section">
            <div class="detail-row">
              <strong>Ticket ID:</strong>
              <span>{{ selectedTicket.ticketId }}</span>
            </div>
            <div class="detail-row">
              <strong>Type:</strong>
              <span :class="['badge', 'type-' + selectedTicket.type]">
                {{ selectedTicket.type }}
              </span>
            </div>
            <div class="detail-row">
              <strong>Status:</strong>
              <span :class="['badge', 'status-' + selectedTicket.status]">
                {{ selectedTicket.status }}
              </span>
            </div>
            <div class="detail-row">
              <strong>Priority:</strong>
              <span :class="['badge', 'priority-' + selectedTicket.priority]">
                {{ selectedTicket.priority }}
              </span>
            </div>
            <div class="detail-row">
              <strong>Category:</strong>
              <span>{{ selectedTicket.category }}</span>
            </div>
            <div class="detail-row">
              <strong>Station:</strong>
              <span>{{ selectedTicket.station || 'N/A' }}</span>
            </div>
            <div class="detail-row">
              <strong>Line:</strong>
              <span>{{ selectedTicket.line || 'N/A' }}</span>
            </div>
          </div>

          <div class="detail-section" v-if="selectedTicket.type === 'complaint'">
            <h3>Contact Information</h3>
            <div class="detail-row">
              <strong>Name:</strong>
              <span>{{ selectedTicket.name }}</span>
            </div>
            <div class="detail-row" v-if="selectedTicket.phone">
              <strong>Phone:</strong>
              <span>{{ selectedTicket.phone }}</span>
            </div>
            <div class="detail-row" v-if="selectedTicket.email">
              <strong>Email:</strong>
              <span>{{ selectedTicket.email }}</span>
            </div>
          </div>

          <div class="detail-section">
            <h3>{{ selectedTicket.type === 'complaint' ? 'Description' : 'Comments' }}</h3>
            <p class="content-text">{{ selectedTicket.content || 'No content provided' }}</p>
          </div>

          <div class="detail-section" v-if="selectedTicket.resolution_reason">
            <h3>Resolution</h3>
            <div class="detail-row">
              <strong>Reason:</strong>
              <span>{{ selectedTicket.resolution_reason }}</span>
            </div>
            <div class="detail-row" v-if="selectedTicket.resolved_by">
              <strong>Resolved By:</strong>
              <span>{{ selectedTicket.resolved_by }}</span>
            </div>
            <div class="detail-row" v-if="selectedTicket.resolved_at">
              <strong>Resolved At:</strong>
              <span>{{ formatDate(selectedTicket.resolved_at) }}</span>
            </div>
          </div>

          <div class="detail-section">
            <div class="detail-row">
              <strong>Created:</strong>
              <span>{{ formatDate(selectedTicket.created_at) }}</span>
            </div>
            <div class="detail-row" v-if="selectedTicket.updated_at">
              <strong>Updated:</strong>
              <span>{{ formatDate(selectedTicket.updated_at) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Update Status Modal -->
    <div v-if="showUpdateModal" class="modal-overlay" @click="closeUpdateModal">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h2>📝 Update Ticket Status</h2>
          <button @click="closeUpdateModal" class="close-btn">✕</button>
        </div>
        <div class="modal-content" v-if="updateForm">
          <div class="form-group">
            <label>Status:</label>
            <select v-model="updateForm.status" class="form-control">
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div class="form-group">
            <label>Priority:</label>
            <select v-model="updateForm.priority" class="form-control">
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>

          <div class="form-group" v-if="updateForm.status === 'resolved' || updateForm.status === 'closed'">
            <label>Resolution Reason: <span class="required">*</span></label>
            <textarea 
              v-model="updateForm.resolutionReason" 
              class="form-control" 
              rows="4"
              placeholder="Please provide a reason for closing/resolving this ticket..."
              required
            ></textarea>
            <p v-if="showReasonError" class="error-msg">Resolution reason is required</p>
          </div>

          <div class="form-group">
            <label>Resolved By:</label>
            <input 
              v-model="updateForm.resolvedBy" 
              type="text" 
              class="form-control"
              placeholder="Your name or staff ID"
            />
          </div>

          <div class="modal-actions">
            <button @click="closeUpdateModal" class="btn btn-secondary">Cancel</button>
            <button @click="submitUpdate" class="btn btn-primary" :disabled="updating">
              {{ updating ? 'Updating...' : 'Update Ticket' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

// State
const tickets = ref<any[]>([]);
const loading = ref(false);
const selectedTicket = ref<any>(null);
const showDetailModal = ref(false);
const showUpdateModal = ref(false);
const updating = ref(false);
const showReasonError = ref(false);

// Filters
const filterType = ref('all');
const filterStatus = ref('all');
const filterPriority = ref('all');
const searchQuery = ref('');

// Update form
const updateForm = ref<any>(null);

// Line colors mapping
const LINE_COLORS: Record<string, string> = {
  'North-South Line': '#D42E12',
  'East-West Line': '#009645',
  'Circle Line': '#FA9E0D',
  'North-East Line': '#9900AA',
  'Downtown Line': '#005EC4',
  'Thomson-East Coast Line': '#9D5B25',
};

const LINE_CODES: Record<string, string> = {
  'North-South Line': 'NS',
  'East-West Line': 'EW',
  'Circle Line': 'CC',
  'North-East Line': 'NE',
  'Downtown Line': 'DT',
  'Thomson-East Coast Line': 'TE',
};

// Computed
const filteredTickets = computed(() => {
  return tickets.value.filter(ticket => {
    const typeMatch = filterType.value === 'all' || ticket.type === filterType.value;
    const statusMatch = filterStatus.value === 'all' || ticket.status === filterStatus.value;
    const priorityMatch = filterPriority.value === 'all' || ticket.priority === filterPriority.value;
    const searchMatch = searchQuery.value === '' || 
      ticket.ticketId.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      (ticket.content && ticket.content.toLowerCase().includes(searchQuery.value.toLowerCase())) ||
      (ticket.station && ticket.station.toLowerCase().includes(searchQuery.value.toLowerCase()));
    
    return typeMatch && statusMatch && priorityMatch && searchMatch;
  });
});

const stats = computed(() => {
  return {
    total: tickets.value.length,
    pending: tickets.value.filter(t => t.status === 'pending').length,
    inProgress: tickets.value.filter(t => t.status === 'in-progress').length,
    resolved: tickets.value.filter(t => t.status === 'resolved' || t.status === 'closed').length,
  };
});

// Methods
async function loadTickets() {
  loading.value = true;
  try {
    const response = await axios.get('/api/tickets');
    tickets.value = response.data.tickets;
  } catch (error) {
    console.error('Failed to load tickets:', error);
    alert('Failed to load tickets');
  } finally {
    loading.value = false;
  }
}

function viewTicket(ticket: any) {
  selectedTicket.value = ticket;
  showDetailModal.value = true;
}

function closeDetailModal() {
  showDetailModal.value = false;
  selectedTicket.value = null;
}

function openUpdateModal(ticket: any) {
  selectedTicket.value = ticket;
  updateForm.value = {
    status: ticket.status,
    priority: ticket.priority,
    resolutionReason: ticket.resolution_reason || '',
    resolvedBy: ticket.resolved_by || '',
  };
  showReasonError.value = false;
  showUpdateModal.value = true;
}

function closeUpdateModal() {
  showUpdateModal.value = false;
  selectedTicket.value = null;
  updateForm.value = null;
  showReasonError.value = false;
}

async function submitUpdate() {
  if (!selectedTicket.value || !updateForm.value) return;

  // Validate resolution reason if status is resolved or closed
  if ((updateForm.value.status === 'resolved' || updateForm.value.status === 'closed') && 
      !updateForm.value.resolutionReason.trim()) {
    showReasonError.value = true;
    return;
  }

  updating.value = true;
  try {
    await axios.patch(`/api/tickets/complaint/${selectedTicket.value.id}`, updateForm.value);
    
    // Reload tickets
    await loadTickets();
    
    closeUpdateModal();
    alert('Ticket updated successfully!');
  } catch (error) {
    console.error('Failed to update ticket:', error);
    alert('Failed to update ticket');
  } finally {
    updating.value = false;
  }
}

function formatDate(dateString: string) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleString('en-SG', { 
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getLineColor(lineName: string) {
  return LINE_COLORS[lineName] || '#999';
}

function getLineCode(lineName: string) {
  return LINE_CODES[lineName] || lineName;
}

// Lifecycle
onMounted(() => {
  loadTickets();
});
</script>

<style scoped>
.tickets-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
}

.tickets-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(135deg, #EE2028 0%, #C41E3A 100%);
  color: white;
  padding: 15px 20px;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.tickets-header h1 {
  margin: 0;
  font-size: 24px;
}

.back-link {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  text-decoration: none;
  padding: 8px 15px;
  border-radius: 8px;
  transition: background 0.3s ease;
}

.back-link:hover {
  background: rgba(255, 255, 255, 0.3);
}

.filters {
  display: flex;
  gap: 15px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  flex-wrap: wrap;
  align-items: flex-end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.filter-group label {
  font-size: 12px;
  font-weight: 600;
  color: #2C2C2C;
}

.filter-group select,
.search-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  min-width: 150px;
}

.search-input {
  min-width: 200px;
}

.refresh-btn {
  padding: 8px 15px;
  background: #EE2028;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s ease;
}

.refresh-btn:hover {
  background: #C41E3A;
}

.ticket-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.stat-box {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  text-align: center;
  border-left: 4px solid #EE2028;
}

.stat-box.pending {
  border-left-color: #FA9E0D;
}

.stat-box.in-progress {
  border-left-color: #005EC4;
}

.stat-box.resolved {
  border-left-color: #009645;
}

.stat-label {
  display: block;
  font-size: 12px;
  color: #666;
  margin-bottom: 5px;
}

.stat-value {
  display: block;
  font-size: 28px;
  font-weight: bold;
  color: #2C2C2C;
}

.tickets-container {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow-x: auto;
}

.loading,
.no-tickets {
  text-align: center;
  padding: 40px;
  color: #666;
  font-size: 16px;
}

.tickets-table {
  width: 100%;
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead tr {
  background: #f8f9fa;
  border-bottom: 2px solid #dee2e6;
}

th {
  padding: 12px;
  text-align: left;
  font-weight: 600;
  color: #2C2C2C;
  font-size: 13px;
}

td {
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 13px;
}

tbody tr:hover {
  background: #f8f9fa;
}

.selected-row {
  background: #fff3cd !important;
}

.ticket-id {
  font-family: monospace;
  font-weight: 600;
  color: #2C2C2C;
}

.badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: capitalize;
}

.type-complaint {
  background: #ffebee;
  color: #c62828;
}

.type-survey {
  background: #e3f2fd;
  color: #1565c0;
}

.status-pending {
  background: #fff3e0;
  color: #e65100;
}

.status-in-progress {
  background: #e3f2fd;
  color: #1565c0;
}

.status-resolved,
.status-closed {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-completed {
  background: #f3e5f5;
  color: #6a1b9a;
}

.priority-high {
  background: #ffebee;
  color: #c62828;
}

.priority-normal {
  background: #fff3e0;
  color: #e65100;
}

.priority-low {
  background: #e8f5e9;
  color: #2e7d32;
}

.line-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  color: white;
  font-size: 11px;
  font-weight: bold;
}

.action-btn {
  padding: 6px 10px;
  margin: 0 2px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: transform 0.2s ease;
}

.action-btn:hover {
  transform: scale(1.1);
}

.view-btn {
  background: #e3f2fd;
}

.edit-btn {
  background: #fff3e0;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  max-width: 600px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
  color: #2C2C2C;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.3s ease;
}

.close-btn:hover {
  background: #f0f0f0;
}

.modal-content {
  padding: 20px;
}

.detail-section {
  margin-bottom: 25px;
}

.detail-section h3 {
  margin: 0 0 15px 0;
  font-size: 16px;
  color: #2C2C2C;
  border-bottom: 2px solid #EE2028;
  padding-bottom: 8px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 6px;
}

.detail-row strong {
  color: #2C2C2C;
  font-weight: 600;
}

.content-text {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 6px;
  line-height: 1.6;
  color: #2C2C2C;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #2C2C2C;
}

.required {
  color: #EE2028;
}

.form-control {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
}

.form-control:focus {
  outline: none;
  border-color: #EE2028;
}

.error-msg {
  color: #EE2028;
  font-size: 12px;
  margin-top: 5px;
}

.modal-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: background 0.3s ease;
}

.btn-primary {
  background: #EE2028;
  color: white;
}

.btn-primary:hover {
  background: #C41E3A;
}

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-secondary {
  background: #f0f0f0;
  color: #2C2C2C;
}

.btn-secondary:hover {
  background: #e0e0e0;
}
</style>



