import { Component } from '@angular/core';
import { constant } from 'src/app/Constants/constant';
import { Service } from 'src/app/Models/Service';

@Component({
    selector: 'app-what-ido',
    templateUrl: './what-ido.component.html',
    styleUrls: ['./what-ido.component.scss'],
    standalone: false
})
export class WhatIDoComponent {
  services: Service[] = constant.services;

  techStack = [
    'Angular', 'TypeScript', 'JavaScript', 'HTML5', 'SCSS', 'React',
    '.NET Core', 'C#', 'Web API', 'Python', 'MS SQL', 'Entity Framework',
    'Azure DevOps', 'CI / CD', 'Git', 'REST', 'Bootstrap', 'RxJS',
  ];
  resetKey = 0;

  reset() { this.resetKey++; }
}
