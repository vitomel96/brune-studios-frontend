import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FullCalendarModule, FullCalendarComponent } from '@fullcalendar/angular';
import { CalendarOptions, DatesSetArg } from '@fullcalendar/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { MatDialog } from '@angular/material/dialog';
import esLocale from '@fullcalendar/core/locales/es';
import { AppointmentUseCase } from '../../../../domain/models/Appointment/usecase/appointmentusecase';
import { Stylist } from '../../../../domain/models/Stylist/stylist';
import { StylistUseCase } from '../../../../domain/models/Stylist/usecase/stylistusecase';
import { Appointment } from '../../../../domain/models/Appointment/Appointment';
import { GenericFormModule } from '../../../../infraestructure/helpers/generic-form-module/generic-form.module';
import { AppointmentsDialogComponent } from '../appointments-dialog/appointments-dialog';
import { AppointmentStatus } from '../../../../domain/models/Appointment/AppointmentStatus';
import { AppointmentDetail } from '../appointment-detail/appointment-detail';

@Component({
  selector: 'app-appointments-calendar',
  standalone: true,
  imports: [CommonModule, FullCalendarModule, GenericFormModule],
  templateUrl: './appointments-calendar.html',
  styleUrl: './appointments-calendar.scss'
})
export class AppointmentsCalendarComponent implements OnInit {
  @ViewChild('calendar') calendarComponent!: FullCalendarComponent;

  stylists: Stylist[] = [];
  selectedStylistId!: string;

  currentStartDate!: string;
  currentEndDate!: string;

  calendarOptions!: CalendarOptions;

  constructor(
    private appointmentUseCase: AppointmentUseCase,
    private stylistUseCase: StylistUseCase,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadStylists();
    this.initializeCalendar();
  }

  loadStylists() {
    this.stylistUseCase.getAllStylists().subscribe({
      next: (stylists: Stylist[]) => (this.stylists = stylists),
      error: (err: unknown) => console.error(err)
    });
  }

  initializeCalendar() {
    this.calendarOptions = {
      plugins: [timeGridPlugin, interactionPlugin],
      initialView: 'timeGridWeek',
      selectable: true,
      height: 'auto',
      slotMinTime: '08:00:00',
      slotMaxTime: '20:00:00',
      locale: esLocale,
      datesSet: (arg: DatesSetArg) => {
        this.currentStartDate = this.toLocalDateString(arg.start);
        this.currentEndDate = this.toLocalDateString(new Date(arg.end.getTime() - 1));
        this.loadAppointments();
      },
      select: (info) => {
        if (!this.selectedStylistId) return;
        this.openCreateDialog(info.start);
      },
      eventClick: (info) => {
        const appointment: Appointment = info.event.extendedProps['appointment'];
        this.openAppointmentSummary(appointment);
      },
      events: []
    };
  }

  openAppointmentSummary(appointment: Appointment) {
    const dialogRef = this.dialog.open(AppointmentDetail, {
      width: '560px',
      data: appointment
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadAppointments();
      }
    });
  }

  loadAppointments() {
    if (!this.selectedStylistId || !this.currentStartDate) return;

    const calendarApi = this.calendarComponent.getApi();
    calendarApi.removeAllEvents();

    this.appointmentUseCase
      .getAppointmentsByStylist(this.selectedStylistId, '')
      .subscribe({
        next: (appointments: Appointment[]) => {
          const visibleAppointments = appointments.filter(
            (appointment) =>
              appointment.date >= this.currentStartDate && appointment.date <= this.currentEndDate
          );

          const events = visibleAppointments.map((appointment) => {
            const startDate = this.buildLocalDateTime(appointment.date, appointment.hour);
            const endDate = new Date(startDate.getTime() + appointment.duration * 60000);

            return {
              id: appointment.id,
              title: `Cita`,
              start: startDate,
              end: endDate,
              classNames: this.getStatusClass(appointment.status),
              extendedProps: {
                appointment
              }
            };
          });

          calendarApi.addEventSource(events);
        },
        error: (err) => console.error(err)
      });
  }

  private getStatusClass(status: AppointmentStatus): string[] {
    switch (status) {
      case AppointmentStatus.PENDING:
        return ['event-pending'];
      case AppointmentStatus.COMPLETED:
        return ['event-completed'];
      case AppointmentStatus.CANCELLED:
        return ['event-cancelled'];
      default:
        return [];
    }
  }

  onStylistChange(stylistId: string) {
    if (!stylistId) return;
    this.selectedStylistId = stylistId;
    this.loadAppointments();
  }

  openCreateDialog(start: Date) {
    const dialogRef = this.dialog.open(AppointmentsDialogComponent, {
      width: '560px',
      data: {
        start,
        stylistId: this.selectedStylistId,
        stylist: this.stylists.find((stylist) => stylist.id === this.selectedStylistId)
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadAppointments();
      }
    });
  }

  private buildLocalDateTime(date: string, time: string): Date {
    const [year, month, day] = date.split('-').map(Number);
    const [hours, minutes] = time.slice(0, 5).split(':').map(Number);

    return new Date(year, month - 1, day, hours, minutes);
  }

  private toLocalDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }
}
