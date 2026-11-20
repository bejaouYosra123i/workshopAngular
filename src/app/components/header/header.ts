import { Component } from '@angular/core';
import { signal } from '@angular/core';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  title=signal('conference APP');
  title2=signal('GESTION DES CONFÉRENCES');
  title4=signal('Bienvenue sur votre espace utilisateur');
}
