import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Store } from '@ngrx/store';

@Component({
  selector: 'custom-slsp-edit-personal-details',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './slsp-edit-personal-details.component.html',
  styleUrl: './slsp-edit-personal-details.component.scss'
})
export class SlspEditPersonalDetailsComponent {
  private store = inject(Store);
  exclude = ['STAFF', '11', '12', '13', '14', '15', '16', '17', '18', '91', '92', '99'];
  grpA = ['11', '91', '92'];
  grpB = ['12', '13', '14', '15', '16', '17', '18'];

  detailsBaseEdu = "https:\/\/eduid.ch\/account\/profile";
  detailsBaseReg = "https:\/\/registration.slsp.ch\/library-card";

  userGroup: string | undefined;
  uiLanguage: string | undefined;

  ngOnInit() {
    this.store.subscribe(state => {
      this.userGroup = state.user?.decodedJwt?.userGroup;
      this.uiLanguage = state.language.lang;
      // Debug logs
      //console.log('FULL STORE:', state);
      //console.log('patron status code:', this.userGroup);
      // console.log('UI language:', this.uiLanguage);
    });
  }

  getPatronGrp(): boolean {
    if (this.userGroup !== undefined) {
      return !this.exclude.includes(this.userGroup);
    }
    return false;
  }

  grpLabelA(): boolean {
    if (this.userGroup !== undefined) {
      return this.grpA.includes(this.userGroup);
    }
    return false;
  }

  grpLabelB(): boolean {
    if (this.userGroup !== undefined) {
      return this.grpB.includes(this.userGroup);
    }
    return false;
  }


}
