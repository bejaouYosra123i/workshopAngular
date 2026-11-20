import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-navbar',
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  links = signal([
    { name: 'Accueil', href: '/home' },
    { name: 'Profil', href: '/profil' },
    { name: 'Conférences', href: '/conf' },
    { name: 'Friends', href: '/friends' },
    { name: 'Admin', href: '/admin' },
    { name: 'Notifications', href: '/notifications' }
  ]);
}
