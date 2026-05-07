import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Appointment } from "../Appointment";
import { AppointmentGateway } from "../gateway/appointment-gateway";

@Injectable({
  providedIn: "root",
})
export class AppointmentUseCase {

  constructor(private appointmentGateway: AppointmentGateway) {}

  getAllAppointments(): Observable<Appointment[]> {
    return this.appointmentGateway.getAllAppointments();
  }

    getAppointmentsByStylist(stylistId: string, date: string): Observable<Appointment[]> {
    return this.appointmentGateway.getAppointmentsByStylist(stylistId, date);
  }

  getAppointmentsByBarber(barberId: string, date: string): Observable<Appointment[]> {
    return this.getAppointmentsByStylist(barberId, date);
  }

  getAppointmentsByDate(date: string): Observable<Appointment[]> {
    return this.appointmentGateway.getAppointmentsByDate(date);
  }

  createAppointment(appointment: Appointment): Observable<Appointment> {
    return this.appointmentGateway.createAppointment(appointment);
  }

  updateAppointment(appointment: Appointment): Observable<Appointment> {
    return this.appointmentGateway.updateAppointment(appointment);
  }

  closeAppointment(id: string, closure: Partial<Appointment>): Observable<Appointment> {
    return this.appointmentGateway.closeAppointment(id, closure);
  }

  updateStatus(appointment: Appointment): Observable<Appointment>{
    return this.appointmentGateway.updateStatus(appointment.id ?? '', appointment.status)
  }
  cancelAppointment(id: string): Observable<void> {
    return this.appointmentGateway.cancelAppointment(id);
  }

}
