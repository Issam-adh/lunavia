import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TravelStore } from './store';
import { staticHosting } from './static-hosting';

@Component({standalone:true,imports:[FormsModule,RouterLink],templateUrl:'./travelers.html'})
export class TravelersComponent {
  s=inject(TravelStore);
  readonly staticHosting=staticHosting;
  readonly socialPosts=[
    {kind:'photo',image:'/images/social-sahara.jpg',href:'https://www.facebook.com/photo.php?fbid=122128916709219838',platform:'Facebook',fr:'Le désert et ses horizons',ar:'الصحراء وآفاقها'},
    {kind:'photo',image:'/images/social-seaside.jpg',href:'https://www.facebook.com/photo.php?fbid=122128916649219838',platform:'Facebook',fr:'Une pause au bord de la mer',ar:'استراحة بجانب البحر'},
    {kind:'photo',image:'/images/social-plane.jpg',href:'https://www.facebook.com/photo.php?fbid=122128916535219838',platform:'Facebook',fr:'Prendre son envol',ar:'انطلق في رحلتك'},
    {kind:'photo',image:'/images/social-dining.jpg',href:'https://www.facebook.com/photo.php?fbid=122116608243219838',platform:'Facebook',fr:'Saveurs de vacances',ar:'نكهات العطلة'},
    {kind:'photo',image:'/images/social-resort.jpg',href:'https://www.facebook.com/photo.php?fbid=122112954873219838',platform:'Facebook',fr:'Une escale au bord de la mer',ar:'إقامة على شاطئ البحر'},
    {kind:'video',image:'',href:'https://www.facebook.com/reel/4697651103802693',platform:'Facebook',fr:'Une villa à Tozeur en vidéo',ar:'فيديو لفيلا في توزر'}
  ];
  name=''; comment=''; rating=0; consent=false;
  readonly stars=[1,2,3,4,5];
  state=signal<'idle'|'sending'|'sent'|'error'|'limit'>('idle');
  private requestId=crypto.randomUUID();

  async submit(form:HTMLFormElement) {
    if(!form.reportValidity() || this.state()==='sending')return;
    if(this.name.trim().length<2 || this.comment.trim().length<5){this.state.set('error');return;}
    this.state.set('sending');
    try {
      const result=await fetch('/api/lunavia/reviews',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({name:this.name.trim(),comment:this.comment.trim(),rating:this.rating,lang:this.s.lang(),consent:this.consent,requestId:this.requestId})});
      if(!result.ok){this.state.set(result.status===429?'limit':'error');return;}
      this.name='';this.comment='';this.rating=0;this.consent=false;this.requestId=crypto.randomUUID();this.state.set('sent');
    }catch{this.state.set('error');}
  }
}
