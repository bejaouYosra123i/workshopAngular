import { Component, computed, signal } from '@angular/core';
import { DatePipe, UpperCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Conference } from '../../models/conference';
import { ConferenceDetails } from '../../conference-details/conference-details';

@Component({
  selector: 'app-conference-liste',
  imports: [FormsModule, UpperCasePipe, DatePipe, ConferenceDetails],
  templateUrl: './conference.html',
  styleUrl: './conference.css',
})
export class ConferenceList {
  conferences = signal<Conference[]>([
    { id: 1, title: 'Angular 21 Conference', description: 'Angular 21', date: new Date('2027-11-15'),
      place: 'Tunis', maxParticipants: 100, nbParticipants: 75 },
    { id: 2, title: 'Signals Workshop', description: 'Signals', date: new Date('2027-11-30'),
      place: 'Ariana', maxParticipants: 50, nbParticipants: 44 },
    { id: 3, title: 'Web Conference', description: 'Web', date: new Date('2027-11-20'),
      place: 'Sousse', maxParticipants: 40, nbParticipants: 40 },
  ]);

  search = signal('');

  filtered = computed(() =>
    this.conferences().filter(c =>
      new Date(c.date) > new Date() &&
      c.title.toLowerCase().includes(this.search().toLowerCase())
    )
  );

  remaining(c: Conference): number {
    return c.maxParticipants - c.nbParticipants;
  }

  register(c: Conference) {
    if (this.remaining(c) > 0) {
      this.conferences.update(list =>
        list.map(x => x.id === c.id ? { ...x, nbParticipants: x.nbParticipants + 1 } : x)
      );
      if (this.selectedConference?.id === c.id) {
        this.selectedConference = this.conferences().find(x => x.id === c.id);
      }
    }
  }
  today = new Date();
  selectedConference?: Conference;
  getconference(conf: Conference) {
    this.selectedConference = conf;
  }
}