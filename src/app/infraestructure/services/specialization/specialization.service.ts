import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { GenericService } from '../../helpers/generic.service';
import { environment } from '../../../../environments/environment';
import { SpecializationGateway } from '../../../domain/models/Specialization/gateway/specialization-gateway';
import { Specialization } from '../../../domain/models/Specialization/specialization';

@Injectable({
  providedIn: 'root',
})
export class SpecializationService extends SpecializationGateway {
  private _url = environment.backendURL;

  constructor(private genericService: GenericService) {
    super();
  }

  getAllSpecializations(): Observable<Specialization[]> {
    return this.genericService.get<Specialization[]>(this._url, 'specializations');
  }

  createOrUpdateSpecialization(specialization: Specialization): Observable<Specialization> {
    if (specialization.id) {
      return this.genericService.patch<Specialization>(
        this._url,
        `specializations/${specialization.id}`,
        specialization
      );
    }

    return this.genericService.post<Specialization>(this._url, 'specializations', specialization);
  }

  deactivateSpecialization(id: string): Observable<void> {
    return this.genericService.delete<void>(this._url, `specializations/${id}`);
  }
}
