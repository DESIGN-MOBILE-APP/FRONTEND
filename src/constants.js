// Dropdown options — EXACTLY as the Design CRM web app (from the design reference's
// "Dropdown options" screen). Keep these in sync with the web portal; do not invent new ones.
export const ROLES = ['Design Head', 'Design Team'];

// Design Requests filters
export const REQUEST_FROM_FILTER = ['All', 'Sales Team', 'Project Team'];
export const STATUS_FILTER = ['All statuses', 'New', 'Assigned', 'In Progress', 'Submitted for Approval', 'Resubmitted', 'Changes Requested', 'Approved', 'Rejected'];

// New / Edit Design Request
export const REQUEST_FROM = ['Sales Team', 'Project Team'];
export const PROJECT_TYPES = ['PEB', 'Mangalore Tile Roofing', 'Glass Roofing', 'Other'];
export const DESIGN_TYPES = ['2D + 3D', '2D Drawing', '3D Render', 'BOQ', '2D Layout + 3D Model', '2D Layouts + BOQ'];
export const PRIORITIES = ['Urgent', 'High', 'Medium', 'Normal', 'Low'];

// Review & Assign Task
export const ASSIGN_PRIORITIES = ['Urgent', 'High', 'Medium', 'Normal'];

// Add Team Member
export const AVAILABILITY = ['Full-time', 'Part-time'];

// Upload Document
export const DOCUMENT_CATEGORIES = ['2D Requirements', '3D Briefs', 'BOQ Files', 'Site References'];

// Create / Edit Account
export const DESIGNATIONS = ['Design Engineer', 'Structural Design Engineer', 'Structural Engineer', 'Senior Structural Engineer', 'PEB Detailer'];
export const ACCESS_ROLES = ['Design Team', 'Design Head'];
export const ACCOUNT_STATUS = ['Active', 'Inactive'];

// Request statuses that count as "open work" vs closed.
export const OPEN_STATUSES = ['New', 'Assigned', 'In Progress', 'Submitted for Approval', 'Resubmitted', 'Changes Requested'];
