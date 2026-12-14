/* Primo delivery from store*/
import { Observable } from 'rxjs';

/* Primo delivery from store*/
export interface StoreDeliveryEntity {
  recordId?: string;
  delivery?: {
    recordOwner?: string;
    availabilityLinksUrl?: string[];
    electronicServices?: StoreElectronicService[];
    availability?: string[];
    almaOpenurl?: string;
    link?: DeliveryLink[];
    deliveryCategory?: string[];
    bestlocation?: {
      stackMapUrl?: string;
    };
    holding?: {
      libraryCode?: string;
      subLocation?: string;
      subLocationCode?: string;
      callNumber?: string;
    }[];
  };
}

export interface StoreElectronicService {
  serviceUrl: string;
  ilsApiId: string;
}
interface DeliveryLink {
  linkURL?: string;
  displayLabel?: string;
  linkType?: string;
}

/* Primo HostComponent */
export interface HostComponent {
  location?: HostComponentLocation;
  searchResult?: PnxDoc;
  expanded?: boolean;
  isOpen?: boolean;
  filtersVisible?: boolean;
  filterGroup?: HostComponentFilterGroup;
  filterList$?: Observable<HostComponentFilterItem[]>;
  _service?: HostComponentService;
  viewModel$?: Observable<HostComponentViewModel>;
  tileType?: string;
  formType?: string;
  physicalTile?: boolean;
  data?: unknown;
}
/* hostComponent of the hook nde-base-request-form-* (request form in the "Get it" section) */
export interface RequestFormHostComponent {
  form?: RequestForm;
}
/* Subset of the shell's Angular FormGroup that we read */
export interface RequestForm {
  value?: RequestFormValue;
  valueChanges?: Observable<RequestFormValue>;
}
export interface RequestFormValue {
  pickupLocation?: string;
}

/* hostComponent of the hook nde-collection-discovery-gallery-item-* (item card in a collection) */
export interface CollectionItemHostComponent {
  item?: PnxDoc;
}

export interface HostComponentService {
  type?: string;
}
export interface HostComponentViewModel {
  onlineLinks?: unknown[];
}
export interface HostComponentLocation {
  libraryCode?: string;
  subLocationCode?: string;
  mainLocation?: string;
  ilsApiId?: string;
}
export interface HostComponentFilterGroup {
  id?: string;
}

export interface HostComponentFilterValue {
  value?: string;
}

export interface HostComponentFilterItem {
  values?: HostComponentFilterValue[];
}

/* Primo pnx */
export interface PrimoApiResponse {
  info?: {
    totalResultsLocal?: number;
  };
  docs?: PnxDoc[];
  records?: unknown[]; // todo
}
export interface PnxDoc {
  pnx?: {
    display?: {
      identifier?: string[];
      title?: string[];
      creator?: string[];
      ispartof?: string[];
      creationdate?: string[];
      publisher?: string[];
      lds02?: string[];
      lds03?: string[];
      lds09?: string[];
      lds10?: string[];
      source?: string[];
      lds50?: string[];
      lds90?: string[];
      type?: string[];
      mms?: string[];
    };
    addata?: {
      doi?: string[];
      openaccess?: string[];
      oa?: string[];
      atitle?: string[];
      btitle?: string[];
      jtitle?: string[];
      au?: string[];
      addau?: string[];
      volume?: string[];
      pages?: string[];
      issn?: string[];
      isbn?: string[];
      eisbn?: string[];
      date?: string[];
    };
    links?: {
      linktorsrcadditional?: string[];
      openurladditional?: string[];
    };
    control?: {
      sourcerecordid: string[];
      recordid: string[];
      sourceid: string[] | string;
      originalsourceid: string[];
      sourcesystem: Sourcesystem[];
      sourceformat?: Sourceformat[];
      score?: Array<number | string>;
      isDedup?: boolean;
      save_score?: number[];
      recordtype?: string[];
      sourcetype?: string[];
      pqid?: string[];
      addsrcrecordid?: string[];
      jstorid?: string[];
      galeid?: string[];
      attribute?: string[];
    };
  };
}

export enum Sourceformat {
  Marc21 = 'MARC21',
  XML = 'XML',
}

export enum Sourcesystem {
  Ils = 'ILS',
  Other = 'Other',
}
