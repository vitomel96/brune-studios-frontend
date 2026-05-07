import { Routes } from "@angular/router";
import { Dashboard } from "./UI/views/dashboard/dashboard";
import { Clients } from "./UI/views/clients/clients";
import { AppointmentList } from "./UI/views/appointments/appointment-list/appointment-list";
import { AppointmentsCalendarComponent } from "./UI/views/appointments/appointments-calendar/appointments-calendar";
import { ServicesListComponent } from "./UI/views/services/services-list/services-list";
import { RewardAdmin } from "./UI/views/rewards/reward-admin/reward-admin";
import { Stylists } from "./UI/views/stylists/stylists";
import { SpecializationsListComponent } from "./UI/views/specializations/specializations-list/specializations-list";

export const ALL_INTERNAL_ROUTES: Routes = [
  {
    path: 'inicio',
    component: Dashboard
  },
  {
    path: 'citas',
    children: [
      {
        path: '',
        component: AppointmentList
      },
      {
        path: 'calendario',
        component: AppointmentsCalendarComponent
      },
      {
        path: 'historial',
        loadComponent: () => import('./UI/views/appointments/appointment-history/appointment-history').then(m => m.AppointmentHistory)
      }
    ]
  },
  {
    path: 'clientes',
    component: Clients
  },
  {
    path: 'stylists',
    component: Stylists
  },
  {
    path: 'barberos',
    redirectTo: 'stylists',
    pathMatch: 'full'
  },
  { path: 'servicios', component: ServicesListComponent },
  { path: 'especializaciones', component: SpecializationsListComponent },
   { path: 'premios', component: RewardAdmin },
];
