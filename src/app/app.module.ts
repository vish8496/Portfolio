import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NavBarComponent } from './nav-bar/nav-bar.component';
import { HomeComponent } from './HomeComponents/home/home.component';
import { WelcomeComponent } from './HomeComponents/welcome/welcome.component';
import { AboutMeComponent } from './HomeComponents/about-me/about-me.component';
import { WhatIDoComponent } from './HomeComponents/what-ido/what-ido.component';
import { PortfolioComponent } from './HomeComponents/portfolio/portfolio.component';
import { ResumeComponent } from './HomeComponents/resume/resume.component';
import { ContactComponent } from './HomeComponents/contact/contact.component';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import { NavMobComponent } from './nav-bar/nav-mob/nav-mob.component';
import { ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { TiltDirective } from './Directives/tilt.directive';
import { MagneticDirective } from './Directives/magnetic.directive';
import { DraggableDirective } from './Directives/draggable.directive';
import { RevealDirective } from './Directives/reveal.directive';
import { SplitTextDirective } from './Directives/split-text.directive';
import { ParallaxDirective } from './Directives/parallax.directive';
import { Scene3dComponent } from './scene3d/scene3d.component';
import { ToastsComponent } from './toasts/toasts.component';

@NgModule({ declarations: [
        AppComponent,
        NavBarComponent,
        HomeComponent,
        WelcomeComponent,
        AboutMeComponent,
        WhatIDoComponent,
        PortfolioComponent,
        ResumeComponent,
        ContactComponent,
        NavMobComponent,
        TiltDirective,
        MagneticDirective,
        DraggableDirective,
        RevealDirective,
        SplitTextDirective,
        ParallaxDirective,
        Scene3dComponent,
        ToastsComponent,
    ],
    bootstrap: [AppComponent], imports: [BrowserModule,
        ReactiveFormsModule,
        BrowserAnimationsModule,
        AppRoutingModule], providers: [provideHttpClient(withInterceptorsFromDi())] })
export class AppModule { }
