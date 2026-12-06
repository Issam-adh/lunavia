import { inject, provideAppInitializer } from '@angular/core';
import { TravelStore } from './app/store';
import { AdminComponent } from './app/admin';
import { staticHosting } from './app/static-hosting';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { Router } from '@angular/router';
import { GuideComponent } from './app/discovery';
import { TravelersComponent } from './app/travelers';
import { AppComponent } from './app/app';
import { HomeComponent, DestinationsComponent, TripDetailComponent, ContactComponent, AboutComponent } from './app/pages';
bootstrapApplication(AppComponent, {
 providers: [provideAppInitializer(async()=>{const store=inject(TravelStore);await store.loadSiteContent();if(!staticHosting){void store.loadCommunity();await store.loadPublished();}}), provideRouter([
  { path: '', component: HomeComponent, title: 'Lunavia — Le monde vous attend' },
  { path: 'destinations', component: DestinationsComponent, title: 'Destinations — Lunavia' },
  { path: 'voyage/:slug', component: TripDetailComponent, title: 'Votre prochaine évasion — Lunavia' },
  { path:'tunisie',component:GuideComponent,data:{region:'tunisie'},title:'Découvrir la Tunisie — Lunavia' },
  { path:'international',component:GuideComponent,data:{region:'international'},title:'Voyager à l’international — Lunavia' },
  { path:'voyageurs',component:TravelersComponent,title:'Nos voyageurs en images — Lunavia' },
  { path: 'omra', pathMatch: 'full', redirectTo: ({queryParams,fragment})=>inject(Router).createUrlTree(['/voyage','omra'],{queryParams,fragment:fragment??undefined}) },
  { path: 'contact', component: ContactComponent, title: 'Parlons de votre voyage — Lunavia' },
  { path: 'agence', component: AboutComponent, title: 'Notre agence à Tozeur — Lunavia' },
  ...(!staticHosting?[{path:'admin',component:AdminComponent,title:'Éditeur Lunavia'}]:[]),
  { path: '**', redirectTo: '' }
 ], withInMemoryScrolling({scrollPositionRestoration:'enabled', anchorScrolling:'enabled'}))]
}).catch(console.error);
