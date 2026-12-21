import { SlspHostcomponentTesterComponent } from "../slsp-hostcomponent-tester/slsp-hostcomponent-tester.component";
import { SlspTranslatePublicnotesComponent } from "../slsp-translate-publicnotes/slsp-translate-publicnotes.component";
import { SlspClosedFinesBarComponent } from "../slsp-closed-fines-bar/slsp-closed-fines-bar.component";
import { SlspLoginBoxLinksComponent } from "../slsp-login-box-links/slsp-login-box-links.component";
import { SlspDisableRequestButtonComponent } from "../slsp-disable-request-button/slsp-disable-request-button.component";
import { SlspCollapseElectronicRelatedComponent } from "../slsp-collapse-electronic-related/slsp-collapse-electronic-related.component";
import { SlspHideLibrariesFromRapidoComponent } from "../slsp-hide-libraries-from-rapido/slsp-hide-libraries-from-rapido.component";
import { SlspAdditionalHookComponent } from "../slsp-additional-hook/slsp-additional-hook.component";
import { SlspRequestSectionArrangementComponent } from "../slsp-request-section-arrangement/slsp-request-section-arrangement.component";
import { SlspEditPersonalDetailsComponent } from "../slsp-edit-personal-details/slsp-edit-personal-details.component";
import { SlspMultivolumeRequestComponent } from "../slsp-multivolume-request/slsp-multivolume-request.component";
import { SlspCancelRequestButtonComponent } from "../slsp-cancel-request-button/slsp-cancel-request-button.component";
import { SlspRapidoLabelPodComponent } from "../slsp-rapido-label-pod/slsp-rapido-label-pod.component";
import { SlspRapidoLabelPickupLocationComponent } from "../slsp-rapido-label-pickup-location/slsp-rapido-label-pickup-location.component";
import { SlspChangeLanguageOrderComponent } from "../slsp-change-language-order/slsp-change-language-order.component";
import { SlspWhiteLibraryLogoComponent } from "../slsp-white-library-logo/slsp-white-library-logo.component";
import { SlspLocationHintComponent } from '../slsp-location-hint/slsp-location-hint.component';
import { SlspLocationLinkComponent } from '../slsp-location-link/slsp-location-link.component';
import { SlspAddBackdropToPopupsComponent } from "../slsp-add-backdrop-to-popups/slsp-add-backdrop-to-popups.component";
import { SlspHideRequestbarForExtdsComponent } from "../slsp-hide-requestbar-for-extds/slsp-hide-requestbar-for-extds.component";
import { SlspTopbarMessageComponent } from '../slsp-topbar-message/slsp-topbar-message.component';
import { SlspOnlineButtonComponent } from '../slsp-online-button/slsp-online-button.component';
//import { SlspExternalSearchComponent } from '../slsp-external-search/slsp-external-search.component';
import { SlspChangeAvailabilityLineComponent } from '../slsp-change-availability-line/slsp-change-availability-line.component';
import { SlspRefineJournalRequestComponent } from "../slsp-refine-journal-request/slsp-refine-journal-request.component";
import { SlspRapidoFormMessageComponent } from "../slsp-rapido-form-message/slsp-rapido-form-message.component";
import { SlspLoanItemComponent } from '../slsp-loan-item/slsp-loan-item.component';
import { SlspAdvancedSearchArrangementComponent } from '../slsp-advanced-search-arrangement/slsp-advanced-search-arrangement.component';
import { SlspOffcampusWarningComponent } from '../slsp-offcampus-warning/slsp-offcampus-warning.component';
import { SlspGetitItemReservationComponent } from "../slsp-getit-item-reservation/slsp-getit-item-reservation.component";
import { SlspGetitHoldingReservationComponent } from "../slsp-getit-holding-reservation/slsp-getit-holding-reservation.component";
import { SlspRapidoLabelReservationComponent } from "../slsp-rapido-label-reservation/slsp-rapido-label-reservation.component";
import { SlspRapidoBoxArrangementComponent } from "../slsp-rapido-box-arrangement/slsp-rapido-box-arrangement.component";
import { SlspAccountMenuInvoicesComponent } from '../slsp-account-menu-invoices/slsp-account-menu-invoices.component';
import { SlspInvoicesComponent } from '../slsp-invoices/slsp-invoices.component';
import { SlspGetitItemCugPolicyComponent } from "../slsp-getit-item-cug-policy/slsp-getit-item-cug-policy.component";
import { SlspHidePurchaseRequestComponent } from "../slsp-hide-purchase-request/slsp-hide-purchase-request.component";
import { SlspRenewItemTextComponent } from '../slsp-renew-item-text/slsp-renew-item-text.component';
import { SlspCollectionIdComponent } from '../slsp-collection-id/slsp-collection-id.component';
import { SlspHideRemainingBalanceComponent } from '../slsp-hide-remaining-balance/slsp-hide-remaining-balance.component';
import { SlspFeesLinkComponent } from '../slsp-fees-link/slsp-fees-link.component';
import { HsgNdeBaseRequestFormTopWrapperComponent } from '../hsg-nde-base-request-form-top-wrapper/hsg-nde-base-request-form-top-wrapper.component';
import { HsgOpenurlComponent } from "../hsg-openurl/hsg-openurl.component";
import { HsgHostStoreSearchComponent } from "../hsg-host-store-search/hsg-host-store-search.component";
import { HsgReportBrokenLinkComponent } from "../hsg-report-broken-link/hsg-report-broken-link.component";
import { HsgJournalsStartpageComponent } from "../hsg-journals-startpage/hsg-journals-startpage.component";
import { HsgCollectionsShowAuthorComponent } from "../hsg-collections-show-author/hsg-collections-show-author.component";
import { HsgMediascoutComponent } from "../hsg-mediascout/hsg-mediascout.component";




// Define the map
export const selectorComponentMap = new Map<string, any>([

// this module is for testing and debugging hostComponent properties and ngrx store values
//['nde-fine-item-after', SlspHostcomponentTesterComponent],

// this module translates public notes in the view it card
['nde-view-it-card-top', SlspTranslatePublicnotesComponent],

// this module adds a closed fines bar to the account section results page
['nde-account-section-results-before', SlspClosedFinesBarComponent],

// this module adds links to the login box
['nde-login-form-content-before', SlspLoginBoxLinksComponent],

// this module disables the request button in the offer drawer when appropriate
['nde-ngrs-offer-after', SlspDisableRequestButtonComponent],

// this module collapses the electronic related items in the view it section
['nde-view-it-section-top', SlspCollapseElectronicRelatedComponent],

// this module hides certain libraries from rapido pickup options based on user group and global hiddenIds - listed in custom.js
['nde-ngrs-offer-drawer-before', SlspHideLibrariesFromRapidoComponent],

// this module adds a rapido label pod component
['nde-ngrs-offer-drawer-after', SlspRapidoLabelPodComponent],

// this module adds an additional hook for custom code (subdirective in ve+), loads the components "slsp-collapse-related" and "slsp-additional-hook-test"
['nde-location-after', SlspAdditionalHookComponent],

// this module rearranges the request section in the full display service container
['nde-requests-after', SlspRequestSectionArrangementComponent],

// this module adds a link to edit personal details in the personal details view
['nde-personal-details-view-bottom', SlspEditPersonalDetailsComponent],

// this module prevents request in Rapido for multivolume request 
['nde-base-request-form-after', SlspMultivolumeRequestComponent],

// this module disables the cancel request button in the Library card when appropriate and adds a label to the expand button
['nde-request-item-after', SlspCancelRequestButtonComponent],

// this module adds and repositions custom rapido pickup/journal labels in the request form, applies form/tile CSS classes to nde-base-request-form, and fills pickup/address data from the ngrx store
['nde-base-request-form-bottom', SlspRapidoLabelPickupLocationComponent],

// this module changes the language order in the language selector
// Not needed in the HSG-View since we only have German and English and the default order is alright.
//['nde-language-selector-presenter-after', SlspChangeLanguageOrderComponent],

// this module replaces the library logo with a white version for better visibility in the windows high contrast mode
['nde-logo-before', SlspWhiteLibraryLogoComponent],

// render links to library/location websites. If there are no corresponding entries in the codetable, the SLSP Registry is used.
['nde-location-bottom', SlspLocationLinkComponent],

// render special hints for libraries or locations from codetables
['nde-location-items-container-top', SlspLocationHintComponent],

// this module adds a backdrop to popups for better visibility of the popup content
['nde-app-layout-after', SlspAddBackdropToPopupsComponent],

// this module hides the request bar in the full display for external data sources
['nde-full-display-container-bottom', SlspHideRequestbarForExtdsComponent],

// creates a topbar message for NZ or IZ
['nde-app-layout-before',SlspTopbarMessageComponent],

// creates direct online links to online resources
//['nde-online-availability-before', SlspOnlineButtonComponent],

// changes availability line, if only other institutions serve online or print
['nde-record-availability-bottom',SlspChangeAvailabilityLineComponent],

// integrates external search options: Open Knowledge Map, Open Data Navigator etc
//['nde-expand-options-top', SlspExternalSearchComponent],

// adds a refine journal request button to the offer drawer for journals
['nde-formly-refine-offer-button-after', SlspRefineJournalRequestComponent],

// adds a message to the rapido form 
['nde-formly-item-description-after', SlspRapidoFormMessageComponent],

// Customize the Rapido loan items: no link, no export options
['nde-loans-bottom', SlspLoanItemComponent],

// groups advanced search fields into sections by subtitle
['nde-advanced-search-after', SlspAdvancedSearchArrangementComponent],

//  create hint for e-resources vpn activation
['nde-view-it-before', SlspOffcampusWarningComponent],

// this module eventually changes the GetIt button text on item level from "Loan" to "Reserve"
['nde-location-item-bottom', SlspGetitItemReservationComponent],

// cug policies for items
['nde-location-item-top', SlspGetitItemCugPolicyComponent],

// this module eventually changes the GetIt button on holding level text from "Loan" to "Reserve"
['nde-location-items-requests-bottom', SlspGetitHoldingReservationComponent],

// this module eventually changes the rapido request button text from "Loan" to "Reserve"
['nde-ngrs-offer-drawer-bottom', SlspRapidoLabelReservationComponent],

// adds a Rapido box arrangement component to the offer bottom
['nde-ngrs-offer-drawer-top', SlspRapidoBoxArrangementComponent],

// this module adds an invoices entry below the fines entry of the account menu
['nde-account-top', SlspAccountMenuInvoicesComponent],

// this module renders the invoices tab in place of the overview, see invoices=true query param
['nde-account-overview-before', SlspInvoicesComponent],

// hides the purchase request component for single views
['nde-requests-bottom', SlspHidePurchaseRequestComponent],

//This module shows directly in the Library Card, why a loan can’t be renewed. Previously, this information was visible only as a mouseover. 
['nde-loan-item-after', SlspRenewItemTextComponent],

//With this customization it is possible to hide a collection or a subcollection from a local view with few lines of css code. 
['nde-collection-discovery-gallery-collection-bottom', SlspCollectionIdComponent],

//This module also hide the text “Remaining balance”, because it is displayed also for closed fees. 
['nde-fine-item-after', SlspHideRemainingBalanceComponent],

// adds a fees link to digitization request form and ill form
['nde-ill-request-top', SlspFeesLinkComponent],

//Wrapper Component for the NDE Base Request Form Top. It wraps the SLSPFeesLinkComponent and the HsgPickupInfoComponent, which use the same hook. 
['nde-base-request-form-top', HsgNdeBaseRequestFormTopWrapperComponent],

['nde-requests-before', HsgOpenurlComponent],

// adds a "report broken link" link and dialog below the online section (view it)
['nde-view-it-after', HsgReportBrokenLinkComponent],

// shows the author(s) below the title of an item in a collection
['nde-collection-discovery-gallery-item-bottom', HsgCollectionsShowAuthorComponent],

// this module is for testing/debugging purposes - it allows searching hostComponent and store by key or value
//['nde-back-to-top-after', HsgHostStoreSearchComponent],

// this module displays information about the journal search
['nde-journal-home-page', HsgJournalsStartpageComponent],

['nde-get-it-top', HsgMediascoutComponent]


]);
