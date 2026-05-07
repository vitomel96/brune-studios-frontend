import { Observable } from 'rxjs';
import { Specialization } from '../specialization';

export abstract class SpecializationGateway {
  abstract getAllSpecializations(): Observable<Specialization[]>;
  abstract createOrUpdateSpecialization(specialization: Specialization): Observable<Specialization>;
  abstract deactivateSpecialization(id: string): Observable<void>;
}
