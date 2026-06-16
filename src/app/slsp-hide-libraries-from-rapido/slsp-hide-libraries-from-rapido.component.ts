import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'custom-slsp-hide-libraries-from-rapido',
  standalone: true,
  templateUrl: './slsp-hide-libraries-from-rapido.component.html',
  styleUrls: ['./slsp-hide-libraries-from-rapido.component.scss']
})
export class SlspHideLibrariesFromRapidoComponent implements OnInit {
  @Input() public hostComponent!: any;
  // MutationObserver und Timeout werden nicht mehr benötigt
  
 
    // IDs werden jetzt aus window.hiddenIds geladen
  ngOnInit(): void {
    //console.log('Rapido - hooked at: nde-ngrs-offer-drawer-before', this.hostComponent);

    const userGroup = this.hostComponent.loginService.externalLoginService.jwtService.decodeToken().userGroup;

    // Filtere die Optionen anhand der globalen window.hiddenIds
    const hiddenIds: string[] = (window as any).hiddenIds || [];
    const hiddenIzs: string[] = (window as any).hiddenIzs || [];


    if (this.hostComponent && this.hostComponent.pickupAnywhereGroups) {
      // Zuerst: filtere Gruppen, deren name.key in hiddenIzs ist (ganze Gruppe ausblenden)
      this.hostComponent.pickupAnywhereGroups = this.hostComponent.pickupAnywhereGroups.filter((group: any) => {
        // Wenn group.name ein Array ist, prüfe, ob einer der name.key in hiddenIzs ist
        if (Array.isArray(group.name)) {
          // Wenn irgendein name.key in hiddenIzs ist, blende die Gruppe aus
          return !group.name.some((name: any) => hiddenIzs.includes(name.key));
        } else if (group.name && group.name.key) {
          // Wenn name ein Objekt ist
          return !hiddenIzs.includes(group.name.key);
        }
        return true;
      });

      // Dann: filtere items innerhalb der Gruppen wie gehabt
      this.hostComponent.pickupAnywhereGroups = this.hostComponent.pickupAnywhereGroups
        .map((group: any) => ({
          ...group,
          items: group.items.filter((item: any) => {
            // Entferne alle mit hiddenIds
            if (hiddenIds.includes(item.key)) return false;
            // Entferne 'homeDelivery' und 'officeDelivery' für bestimmte userGroups
            if (["91", "92", "02"].includes(userGroup) && (item.key === 'homeDelivery' || item.key === 'officeDelivery')) return false;
            return true;
          })
        }))
        .filter((group: any) => group.items.length > 0);
    }
  }
  
}