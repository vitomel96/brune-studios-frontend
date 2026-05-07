export class Service {
  id?: string;

  name!: string;

  duration!: number;
  price!: number;
  earning_points?: number;
  stylist_commission?: number;
  specialization_ids?: string[];
  specializations?: any[];

  pricing_mode: 'FIXED' | 'VARIABLE' | 'QUOTE' = 'FIXED';
  completion_mode: 'AUTO' | 'MANUAL' | 'ASSISTED' = 'AUTO';

  duration_estimated?: number;
  buffer_before?: number;
  buffer_after?: number;
  allow_parallel_process?: boolean;

  is_active?: boolean;

  created_at?: string;
  updated_at?: string;
}
