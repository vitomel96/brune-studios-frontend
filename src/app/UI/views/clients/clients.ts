import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { Subject, takeUntil } from 'rxjs';

import { Client } from '../../../domain/models/Client/Client';
import { ClientUseCase } from '../../../domain/models/Client/usecase/clientusecase';
import { ClientFormComponent } from './client-form/client-form';
import { ClientHistoryDialog } from './client-history-dialog/client-history-dialog';
import { AppointmentsDialogComponent } from '../appointments/appointments-dialog/appointments-dialog';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './clients.html',
  styleUrl: './clients.scss',
})
export class Clients implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  dataSource = new MatTableDataSource<Client>([]);
  allClients: Client[] = [];
  isLoading = false;
  errorMessage = '';
  searchTerm = '';

  totalClientes = 0;
  nuevosEsteMes = 0;
  clientesActivos = 0;

  constructor(
    private clientUseCase: ClientUseCase,
    private dialog: MatDialog
  ) {}

  openNewAppointment(client: any) {
    const ref = this.dialog.open(AppointmentsDialogComponent, {
      width: '700px',
      maxWidth: '95vw',
      data: {
        client: client
      }
    });

    ref.afterClosed().subscribe((saved) => {
      if (saved) {
        this.loadClients();
      }
    });
  }

  openHistory(client: any) {
    this.dialog.open(ClientHistoryDialog, {
      width: '900px',
      maxHeight: '90vh',
      data: client
    });
  }

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.clientUseCase
      .getAllClients()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (clients) => {
          this.allClients = clients;
          this.applyFilter();
          this.calcularMetricas(clients);
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error cargando clientes:', error);
          this.errorMessage = 'No se pudieron cargar los clientes';
          this.isLoading = false;
        },
      });
  }

  calcularMetricas(clients: Client[]) {
    this.totalClientes = clients.length;

    const now = new Date();

    this.nuevosEsteMes = clients.filter((c) => {
      const created = new Date((c as any).created_at);
      return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
    }).length;

    this.clientesActivos = clients.filter((c) => {
      if (!(c as any).last_visit) return false;

      const lastVisit = new Date((c as any).last_visit);
      const diff = (now.getTime() - lastVisit.getTime()) / (1000 * 60 * 60 * 24);

      return diff <= 30;
    }).length;
  }

  agregarCliente(): void {
    const dialogRef = this.dialog.open(ClientFormComponent, {
      width: '450px'
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) this.loadClients();
    });
  }

  editar(client: Client): void {
    const dialogRef = this.dialog.open(ClientFormComponent, {
      width: '450px',
      data: client
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) this.loadClients();
    });
  }

  onSearch(value: string): void {
    this.searchTerm = value;
    this.applyFilter();
  }

  private applyFilter(): void {
    const term = this.normalizeText(this.searchTerm);

    if (!term) {
      this.dataSource.data = this.allClients;
      return;
    }

    this.dataSource.data = this.allClients.filter((client) => {
      const fullName = `${client.name || ''} ${client.last_name || ''}`;
      const phone = client.phone || '';
      const email = client.email || '';

      return [fullName, phone, email].some((value) =>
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

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
