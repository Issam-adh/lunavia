import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TravelStore } from './store';
import { IconComponent } from './icon';
import { TripCardComponent } from './card';
import { guides, journal, landscapes, localStories, promotions, themes, whyUs } from './discovery-data';

@Component({selector:'app-discovery-home',standalone:true,imports:[RouterLink,IconComponent,TripCardComponent],templateUrl:'./discovery-home.html'})
export class DiscoveryHomeComponent {
  s=inject(TravelStore);
  popular=['tozeur-sahara','istanbul','sidi-bou-said','omra'].map(slug=>this.s.trips.find(t=>t.slug===slug)!);
  themes=themes; promos=promotions; news=[journal[0],journal[2]];
}

@Component({standalone:true,imports:[RouterLink],templateUrl:'./guide.html'})
export class GuideComponent {
  s=inject(TravelStore);
  local=inject(ActivatedRoute).snapshot.data['region']==='tunisie';
  ideas=guides.filter(x=>x.region===(this.local?'tunisie':'international'));
  stories=localStories; journal=journal; landscapes=landscapes;
}

@Component({selector:'app-practical',standalone:true,imports:[IconComponent],templateUrl:'./practical.html'})
export class PracticalComponent {s=inject(TravelStore); reasons=whyUs;}
