import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  links = signal([
    { name: 'ConferenceList', href: '/home' },
    { name: 'Profil', href: '/profil' },
    { name: 'Conferences', href: '/conf' },
    { name: 'Friends', href: '/friends' },
    
    { name: 'Notifications', href: '/notifications' }
  ]);
}
