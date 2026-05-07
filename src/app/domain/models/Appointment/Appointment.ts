import { AppointmentStatus } from "./AppointmentStatus";

export class Appointment {
  id?: string;
  client_id!: string;
  client?: any;
  stylist?: any;
  barber?: any;
  service?: any;
  stylist_id!: string;
  barber_id?: string;
  service_id!: string;
  date!: string; 
  hour!: string; 
  duration!: number;
  price!: number;
  status!: AppointmentStatus;
  estimated_duration?: number;
  estimated_price?: number;
  final_duration?: number;
  final_price?: number;
  stylist_commission?: number;
  buffer_before?: number;
  buffer_after?: number;
  pricing_mode?: 'FIXED' | 'VARIABLE' | 'QUOTE';
  completion_mode?: 'AUTO' | 'MANUAL' | 'ASSISTED';
  allow_parallel_process?: boolean;
  pending_closure_since?: string;
  closed_at?: string;
  payment_method?: string;
  extra_charges?: number;
  discount_amount?: number;
  closure_notes?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}
