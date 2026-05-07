import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DefaultComponent } from "./UI/layouts/default/default.component";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, DefaultComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('brune-studios');
}
