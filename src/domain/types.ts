/** Calendar date in `YYYY-MM-DD` format. */
export type ISODate = string;

export type Car = {
  id: string;
  make: string;
  model: string;
  generation: string;
  year: number;
  engine: string;
  engineCode: string;
  plate: string;
  mileageKm: number;
};

export type ServiceKind =
  | 'oil'
  | 'air-filter'
  | 'brake-pads'
  | 'brake-fluid'
  | 'timing-belt'
  | 'inspection'
  | 'insurance';

export type ServiceItem = {
  id: string;
  kind: ServiceKind;
  title: string;
  /** Distance between services. Absent when only time matters (e.g. insurance). */
  intervalKm?: number;
  /** Time between services. Absent when only distance matters. */
  intervalMonths?: number;
  lastDoneKm: number;
  lastDoneDate: ISODate;
};

export type Urgency = 'ok' | 'soon' | 'due' | 'overdue';

export type ServiceStatus = {
  item: ServiceItem;
  /** Kilometres left until the service. Negative when exceeded. Null when not distance-based. */
  remainingKm: number | null;
  /** Days left by the calendar. Negative when exceeded. Null when not time-based. */
  remainingDays: number | null;
  /** Days left, whichever limit (distance projected by average daily km, or calendar) comes first. */
  effectiveDays: number;
  /** Share of the interval already used, 0 = just serviced, ≥ 1 = exceeded. */
  progress: number;
  urgency: Urgency;
};

export type PartCompatibility = {
  make: string;
  model: string;
  yearFrom: number;
  yearTo: number;
  engineCodes: string[];
};

export type PartCategoryId = 'oils' | 'filters' | 'brakes' | 'engine' | 'suspension' | 'cooling';

export type PartCategory = {
  id: PartCategoryId;
  name: string;
  /** Tracked services whose parts live in this category; drives wear and recommendations. */
  serviceKinds: ServiceKind[];
};

export type Part = {
  id: string;
  name: string;
  brand: string;
  category: PartCategoryId;
  /** The service this part is used for, if it belongs to one. */
  serviceKind?: ServiceKind;
  pricePln: number;
  /** Price of the original (OEM) part at a dealer, for comparison with this replacement. */
  oemPricePln?: number;
  compatibility: PartCompatibility[];
};

export type MatchedPart = {
  part: Part;
  status: ServiceStatus;
};

/** Odometer reading taken on a given day. */
export type MileageReading = {
  date: ISODate;
  km: number;
};

export type Tip = {
  id: string;
  title: string;
  body: string;
};

/** Default set of parts the driver needs for a service (e.g. oil + oil filter). */
export type ServiceKits = Partial<Record<ServiceKind, string[]>>;

/** What happens when a worn part is not replaced, shown to motivate the replacement. */
export type ServiceRisk = {
  headline: string;
  body: string;
  /** Rough cost of the damage a neglected service can lead to (whole złoty). */
  neglectCostPln: number;
};
