import { Observable } from 'rxjs';
import { Appointment } from '../Appointment';
import { AppointmentStatus } from '../AppointmentStatus';

export abstract class AppointmentGateway {

  abstract getAllAppointments(): Observable<Appointment[]>;

  abstract getAppointmentsByDate(date: string): Observable<Appointment[]>;

  abstract getAppointmentsByStylist(stylistId: string, date: string): Observable<Appointment[]>;

  getAppointmentsByBarber(barberId: string, date: string): Observable<Appointment[]> {
    return this.getAppointmentsByStylist(barberId, date);
  }

  abstract getAppointmentById(id: string): Observable<Appointment>;

  abstract createAppointment(appointment: Appointment): Observable<Appointment>;

  abstract updateAppointment(appointment: Appointment): Observable<Appointment>;

  abstract closeAppointment(id: string, closure: Partial<Appointment>): Observable<Appointment>;

  abstract updateStatus(id: string, status: AppointmentStatus): Observable<Appointment>;

  abstract cancelAppointment(id: string): Observable<void>;

  abstract deleteAppointment(id: string): Observable<void>;
}
