import { Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { SafeTranslatePipe } from '../pipes/safe-translate.pipe';

@Component({
  selector: 'custom-hsg-journals-startpage',
  standalone: true,
  imports: [SafeTranslatePipe, AsyncPipe],
  templateUrl: './hsg-journals-startpage.component.html',
  styleUrl: './hsg-journals-startpage.component.scss'
})
export class HsgJournalsStartpageComponent {

}
