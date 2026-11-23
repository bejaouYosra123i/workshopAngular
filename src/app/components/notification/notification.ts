import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-notification',
  imports: [],
  templateUrl: './notification.html',
  styleUrl: './notification.css',
})
export class Notification {
  nombreNotifications =signal([

    {message: 'Vous avez une nouvelle notification'},
    {message: 'Vous avez une nouvelle inscrit'}

  ]
  );
  show = signal(false);
  btnText = 'Afficher les notifications';

    showNotifications() {
      this.show.set(!this.show());
      this.btnText=this.show() ? 'Masquer les notifications' : 'Afficher les notifications';
  
}
}