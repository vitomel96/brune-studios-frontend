import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Specialization } from '../specialization';
import { SpecializationGateway } from '../gateway/specialization-gateway';

@Injectable({
  providedIn: 'root',
})
export class SpecializationUseCase {
  constructor(private specializationGateway: SpecializationGateway) {}

  getAllSpecializations(): Observable<Specialization[]> {
    return this.specializationGateway.getAllSpecializations();
  }

  createOrUpdateSpecialization(specialization: Specialization): Observable<Specialization> {
    return this.specializationGateway.createOrUpdateSpecialization(specialization);
  }

  deactivateSpecialization(id: string): Observable<void> {
    return this.specializationGateway.deactivateSpecialization(id);
  }
}
