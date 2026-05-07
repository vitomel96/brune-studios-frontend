import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Footer } from "../../share/footer/footer";
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AuthUseCase } from '../../../domain/models/Auth/usecase/authusecase';

@Component({
  selector: 'app-internal',
  standalone: true,
  imports: [RouterModule, CommonModule, Footer,   MatSidenavModule,
  MatToolbarModule,
  MatIconModule,
  MatListModule],
  templateUrl: './internal.component.html',
  styleUrl: './internal.component.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class InternalComponent {
  isHovered = false;
  user: any;
isDesktop = true;

  constructor(private authUseCase: AuthUseCase){}
  ngOnInit(): void {
  this.authUseCase.getUserInfo().subscribe(user => {
      this.user = user;
    }); 
  this.checkScreen();
  window.addEventListener('resize', () => this.checkScreen());
  }
  checkScreen() {
  this.isDesktop = window.innerWidth > 768;
}
  getInitial(): string {
  return this.user?.user?.name?.charAt(0)?.toUpperCase() || '';
}
  logout(){
    this.authUseCase.logout();
  }
}
