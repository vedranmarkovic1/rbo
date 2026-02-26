export interface User {
  id: string
  username: string
  name: string
  email: string
  role: "admin" | "operator" | "viewer"
  rank?: string
  unit?: string
  id_card_number?: string
  created_at: string
  updated_at: string
}

export interface Operation {
  id: string
  code: string
  name: string
  description: string
  status: "planning" | "active" | "completed" | "cancelled"
  priority: "low" | "medium" | "high" | "critical"
  start_date: string
  end_date?: string
  lead_operator_id: string
  location?: string
  coordinates?: {
    lat: number
    lng: number
  }
  created_at: string
  updated_at: string
  lead_operator?: User
}

export interface WantedPerson {
  id: string
  first_name: string
  last_name: string
  date_of_birth?: string
  place_of_birth?: string
  nationality?: string
  id_number?: string
  passport_number?: string
  physical_description?: string
  last_known_address?: string
  charges: string
  warrant_date: string
  issuing_authority: string
  status: "active" | "captured" | "cancelled"
  photo_url?: string
  created_at: string
  updated_at: string
}

export interface PersonOfInterest {
  id: string
  first_name: string
  last_name: string
  date_of_birth?: string
  place_of_birth?: string
  nationality?: string
  id_number?: string
  passport_number?: string
  physical_description?: string
  last_known_address?: string
  reason_for_interest: string
  risk_level: "low" | "medium" | "high"
  status: "active" | "inactive" | "archived"
  photo_url?: string
  created_at: string
  updated_at: string
}

export interface Report {
  id: string
  title: string
  content: string
  type: "incident" | "surveillance" | "intelligence" | "operational"
  status: "draft" | "submitted" | "reviewed" | "approved"
  author_id: string
  created_at: string
  updated_at: string
  author?: User
}

export interface Notification {
  id: string
  title: string
  message: string
  type: "info" | "warning" | "error" | "success"
  user_id?: string
  read: boolean
  created_at: string
}

export interface ActivityLog {
  id: string
  user_id: string
  action: string
  resource_type: string
  resource_id?: string
  details?: string
  ip_address?: string
  user_agent?: string
  created_at: string
  user?: User
}

export interface PersonnelRegistry {
  id: string
  first_name: string
  last_name: string
  rank: string
  unit: string
  position: string
  id_card_number: string
  date_of_birth: string
  place_of_birth: string
  address: string
  phone: string
  email?: string
  emergency_contact: string
  emergency_phone: string
  start_date: string
  end_date?: string
  status: "active" | "inactive" | "retired"
  security_clearance?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface PersonsRegistry {
  id: string
  first_name: string
  last_name: string
  date_of_birth: string
  place_of_birth: string
  id_number: string
  address: string
  phone?: string
  email?: string
  occupation?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface VehicleRegistry {
  id: string
  license_plate: string
  make: string
  model: string
  year: number
  color: string
  vin?: string
  engine_number?: string
  owner_name: string
  owner_id_number: string
  owner_address: string
  owner_phone?: string
  registration_date: string
  registration_expires: string
  insurance_company?: string
  insurance_policy?: string
  insurance_expires?: string
  status: "active" | "inactive" | "stolen" | "impounded"
  notes?: string
  created_at: string
  updated_at: string
}

export interface OfficialNote {
  id: string
  title: string
  content: string
  author_id: string
  created_at: string
  updated_at: string
  author?: User
}
