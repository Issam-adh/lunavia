import { Component, effect, inject, signal } from '@angular/core';
import QRCode from 'qrcode';
import { Router, NavigationEnd, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TravelStore } from './store';
import { OfficialBrandComponent } from './brand';
import { IconComponent } from './icon';
@Component({selector:'app-root',standalone:true,imports:[RouterOutlet,RouterLink,RouterLinkActive,IconComponent,OfficialBrandComponent],templateUrl:'./app.html'})
export class AppComponent {
 s=inject(TravelStore);menu=signal(false);router=inject(Router);qrCode=signal('');
 constructor(){
  this.router.events.subscribe(e=>{if(e instanceof NavigationEnd){this.menu.set(false);}});
  effect(()=>{const url=this.s.whatsapp;
   void QRCode.toDataURL(url,{errorCorrectionLevel:'M',margin:2,width:328}).then(data=>{
    if(this.s.whatsapp===url)this.qrCode.set(data);
   });
  });
 }
}
