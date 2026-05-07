import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';

import { ServiceUseCase } from '../../../../domain/models/Service/usecase/serviceusecase';
import { ServiceDialogComponent } from '../service-dialog/service-dialog';

@Component({
  selector: 'app-services-list',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatTableModule],
  templateUrl: './services-list.html',
  styleUrl: './services-list.scss',
})
export class ServicesListComponent implements OnInit {
  services: any[] = [];

  constructor(
    private serviceUseCase: ServiceUseCase,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadServices();
  }

  loadServices() {
    this.serviceUseCase.getAllServices().subscribe((res) => {
      this.services = res.filter((s) => s.is_active);
    });
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(ServiceDialogComponent, {
      width: '520px'
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) this.loadServices();
    });
  }

  openEditDialog(service: any) {
    const dialogRef = this.dialog.open(ServiceDialogComponent, {
      width: '520px',
      data: service
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) this.loadServices();
    });
  }

  delete(service: any) {
    this.serviceUseCase.deactivateService(service.id).subscribe(() => this.loadServices());
  }

  getPricingLabel(service: any): string {
    switch (service.pricing_mode) {
      case 'VARIABLE':
        return 'Variable';
      case 'QUOTE':
        return 'Cotizacion';
      default:
        return 'Fijo';
    }
  }

  getCompletionLabel(service: any): string {
    switch (service.completion_mode) {
      case 'MANUAL':
        return 'Cierre manual';
      case 'ASSISTED':
        return 'Cierre asistido';
      default:
        return 'Cierre auto';
    }
  }

  getTotalBlock(service: any): number {
    return (
      Number(service.duration_estimated ?? service.duration ?? 0) +
      Number(service.buffer_before ?? 0) +
      Number(service.buffer_after ?? 0)
    );
  }

  getCommission(service: any): number {
    return Number(service.stylist_commission ?? 0);
  }

  getSpecializations(service: any): string {
    return (service.specializations || []).map((item: any) => item.name).join(', ');
  }
}
