import { Routes } from '@angular/router';
import { ConferenceList } from './components/conference-liste/conference';
import { Notification } from './components/notification/notification';
import { Profile } from './components/profile/profile';
import { Friends } from './components/friends/friends';
import { Error } from './components/error/error';

export const routes: Routes = [
  { path: '', redirectTo: 'conf', pathMatch: 'full' },
  { path: 'home', component: ConferenceList },
  { path: 'conf', component: ConferenceList },
  { path: 'notifications', component: Notification },
 
  { path: 'profil', component: Profile },
  { path: 'friends', component: Friends },
   {path:'**',component:Error},
];
