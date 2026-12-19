import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TravelStore } from './store';
import { IconComponent } from './icon';
import { TripCardComponent } from './card';
import { guides, landscapes, localStories, promotions, themes, whyUs } from './discovery-data';

@Component({selector:'app-discovery-home',standalone:true,imports:[RouterLink,IconComponent,TripCardComponent],templateUrl:'./discovery-home.html'})
export class DiscoveryHomeComponent {
  s=inject(TravelStore);
  popular=computed(()=>this.s.featuredTrips());
  promosVisible=computed(()=>promotions.some((_,i)=>!!this.s.siteContent().prices['offer:'+i]));
  themes=themes; promos=promotions; news=computed(()=>this.s.news().filter(item=>item.featured).slice(0,2));
}

@Component({standalone:true,imports:[RouterLink],templateUrl:'./guide.html'})
export class GuideComponent {
  s=inject(TravelStore);
  local=inject(ActivatedRoute).snapshot.data['region']==='tunisie';
  ideas=computed(()=>guides.filter(x=>x.region===(this.local?'tunisie':'international')&&(!x.trip||this.s.trips.some(t=>t.slug===x.trip))));
  stories=localStories; journal=this.s.news; landscapes=landscapes;
}

@Component({selector:'app-practical',standalone:true,imports:[IconComponent],templateUrl:'./practical.html'})
export class PracticalComponent {s=inject(TravelStore); reasons=whyUs;}
