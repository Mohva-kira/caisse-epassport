import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NgIconComponent } from '@ng-icons/core';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { ToastService } from './toats-service';


@Component({
  selector: 'app-toast-component',
  imports: [CommonModule, NgIconComponent],
templateUrl: './toast-component.html',
  styleUrl: './toast-component.css',
  animations: [
    trigger('slideIn', [
      state('true', style({
        transform: 'translateX(0)',
        opacity: 1
      })),
      state('false', style({
        transform: 'translateX(100%)',
        opacity: 0
      })),
      transition('false => true', [
        animate('300ms ease-in-out')
      ]),
      transition('true => false', [
        animate('300ms ease-in-out')
      ])
    ])
  ]
})
export class ToastComponent {
  toastService = inject(ToastService);

  ngOnInit() {
    // Le composant utilise maintenant le service global
    console.log('ToastComponent initialized with global service');
  }
}