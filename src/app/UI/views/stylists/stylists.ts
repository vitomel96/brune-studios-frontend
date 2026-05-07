import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import { Subject, takeUntil } from 'rxjs';

import { AppointmentUseCase } from '../../../domain/models/Appointment/usecase/appointmentusecase';
import { AppointmentsDialogComponent } from '../appointments/appointments-dialog/appointments-dialog';
import { Stylist } from '../../../domain/models/Stylist/stylist';
import { StylistUseCase } from '../../../domain/models/Stylist/usecase/stylistusecase';
import { StylistAgendaDialog } from './stylist-agenda-dialog/stylist-agenda-dialog';
import { StylistFormComponent } from './stylist-form/stylist-form';

@Component({
  selector: 'app-stylists',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './stylists.html',
  styleUrl: './stylists.scss',
})
export class Stylists implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  displayedColumns = [
    'name',
    'schedule',
    'day_off',
    'is_active',
    'acciones'
  ];

  dataSource = new MatTableDataSource<Stylist>([]);
  isLoading = false;
  errorMessage = '';

  constructor(
    private appointmentUseCase: AppointmentUseCase,
    private stylistUseCase: StylistUseCase,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadStylists();
  }

  verAgenda(stylist: any) {
    this.dialog.open(StylistAgendaDialog, {
      width: '900px',
      maxWidth: '95vw',
      data: { stylist }
    });
  }

  asignarCita(stylist: any) {
    this.dialog.open(AppointmentsDialogComponent, {
      width: '700px',
      data: { stylist }
    });
  }

  loadStylists(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.stylistUseCase
      .getAllStylists()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (stylists) => {
          this.dataSource.data = stylists;
          this.isLoading = false;
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'No se pudo cargar el equipo de stylists';
          this.isLoading = false;
        },
      });
  }

  agregarStylist(): void {
    const dialogRef = this.dialog.open(StylistFormComponent, {
      width: '500px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadStylists();
    });
  }

  editar(stylist: Stylist): void {
    const dialogRef = this.dialog.open(StylistFormComponent, {
      width: '500px',
      data: stylist
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadStylists();
    });
  }

  toggleActive(stylist: Stylist): void {
    stylist.is_active = !stylist.is_active;
    this.stylistUseCase.createOrUpdateStylist(stylist).subscribe();
  }

  getDayName(day: number): string {
    const days = [
      'Domingo', 'Lunes', 'Martes', 'Miercoles',
      'Jueves', 'Viernes', 'Sabado'
    ];
    return days[day] ?? '';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
