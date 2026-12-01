import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Conference } from '../models/conference';

@Component({
  selector: 'app-conference-details',
  imports: [DatePipe],
  templateUrl: './conference-details.html',
  styleUrl: './conference-details.css',
})
export class ConferenceDetails {
  @Input() conference?: Conference;
  @Output() participation = new EventEmitter<Conference>();

  get availablePlaces(): number {
    if (!this.conference) return 0;
    return this.conference.maxParticipants - this.conference.nbParticipants;
  }

  onParticipate() {
    if (this.conference && this.availablePlaces > 0) {
      this.participation.emit(this.conference);
    }
  }
}
