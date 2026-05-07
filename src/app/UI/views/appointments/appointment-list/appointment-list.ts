import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';

import { interval, startWith, Subject, switchMap, takeUntil } from 'rxjs';
import { Appointment } from '../../../../domain/models/Appointment/Appointment';
import { AppointmentStatus } from '../../../../domain/models/Appointment/AppointmentStatus';
import { AppointmentUseCase } from '../../../../domain/models/Appointment/usecase/appointmentusecase';
import { AppointmentDetail } from '../appointment-detail/appointment-detail';
import { AppointmentsDialogComponent } from '../appointments-dialog/appointments-dialog';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    DatePipe,
    MatProgressSpinnerModule,
    RouterLink
  ],
  templateUrl: './appointment-list.html',
  styleUrl: './appointment-list.scss',
})
export class AppointmentList implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  dataSource = new MatTableDataSource<Appointment>([]);
  allAppointments: Appointment[] = [];
  isLoading = false;
  errorMessage = '';
  searchTerm = '';
  appointentStatus = AppointmentStatus;
  readonly activeStatuses = [
    AppointmentStatus.PENDING,
    AppointmentStatus.CONFIRMED,
    AppointmentStatus.IN_PROGRESS,
    AppointmentStatus.PENDING_CLOSURE
  ];

  constructor(
    private appointmentUseCase: AppointmentUseCase,
    private dialog: MatDialog
  ) {}

  formatHour(hour: string): string {
    if (!hour) return '';

    const [h, m] = hour.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;

    return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
  }

  formatDate(date: string): string {
    if (!date) {
      return 'Sin fecha';
    }

    const parsedDate = new Date(`${date}T00:00:00`);
    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString('es-CO', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  abrirNuevaCita(): void {
    const dialogRef = this.dialog.open(AppointmentsDialogComponent, {
      width: '560px'
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadAppointments();
      }
    });
  }

  openDetail(appointment: any) {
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

  ngOnInit(): void {
    interval(30000)
      .pipe(
        startWith(0),
        switchMap(() => this.appointmentUseCase.getAllAppointments()),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (appointments: Appointment[]) => {
          this.allAppointments = appointments.filter((appointment) =>
            this.activeStatuses.includes(appointment.status)
          );
          this.applyFilter();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'No se pudieron cargar las citas';
        }
      });
  }

  loadAppointments(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.appointmentUseCase
      .getAllAppointments()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (appointments: Appointment[]) => {
          this.allAppointments = appointments.filter((appointment) =>
            this.activeStatuses.includes(appointment.status)
          );
          this.applyFilter();
          this.isLoading = false;
        },
        error: (error: any) => {
          console.error(error);
          this.errorMessage = 'No se pudieron cargar las citas';
          this.isLoading = false;
        }
      });
  }

  cambiarEstado(appointment: Appointment, status: Appointment['status']): void {
    const updatedAppointment = {
      ...appointment,
      status
    };

    this.appointmentUseCase
      .updateStatus(updatedAppointment)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadAppointments());
  }

  onSearch(value: string): void {
    this.searchTerm = value;
    this.applyFilter();
  }

  private applyFilter(): void {
    const term = this.normalizeText(this.searchTerm);

    if (!term) {
      this.dataSource.data = this.allAppointments;
      return;
    }

    this.dataSource.data = this.allAppointments.filter((appointment) => {
      const clientName = `${appointment.client?.name || ''} ${appointment.client?.last_name || ''}`;
      const stylist = appointment.stylist ?? appointment.barber;
      const stylistName = `${stylist?.name || ''} ${stylist?.last_name || ''}`;

      return [clientName, stylistName].some((value) =>
        this.normalizeText(value).includes(term)
      );
    });
  }

  private normalizeText(value: string): string {
    return (value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  getStatusLabel(status: AppointmentStatus): string {
    switch (status) {
      case AppointmentStatus.CONFIRMED:
        return 'Confirmada';
      case AppointmentStatus.IN_PROGRESS:
        return 'En proceso';
      case AppointmentStatus.PENDING_CLOSURE:
        return 'Pendiente cierre';
      case AppointmentStatus.COMPLETED:
        return 'Finalizada';
      case AppointmentStatus.CANCELLED:
        return 'Cancelada';
      default:
        return 'Pendiente';
    }
  }

  getStatusClass(status: AppointmentStatus): string {
    switch (status) {
      case AppointmentStatus.CONFIRMED:
        return 'confirmada';
      case AppointmentStatus.IN_PROGRESS:
        return 'en-proceso';
      case AppointmentStatus.PENDING_CLOSURE:
        return 'pendiente-cierre';
      case AppointmentStatus.COMPLETED:
        return 'finalizada';
      case AppointmentStatus.CANCELLED:
        return 'cancelada';
      default:
        return 'pendiente';
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
