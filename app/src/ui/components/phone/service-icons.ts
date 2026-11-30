import { Book, Briefcase, Building, BusFront, CameraVideo, CarFront, Check2Square, ClockHistory, CreditCard, FileEarmarkLock, FileEarmarkText, Folder2Open, Globe, HeartPulse, House, Passport, Pen, PenFill, PersonBadge, PersonCheck, PersonVcard, Prescription2, Receipt, Shield, ShieldCheck, ShieldLock, Speedometer2, TicketPerforated, TrainFront, Tree, Virus, Water, Wifi, Wind } from "react-bootstrap-icons";
import type { ServiceId } from "@/schema/services";

export const serviceIcons: Record<ServiceId, typeof ShieldLock> = {
  reservePesel: ShieldLock, reserveDocument: FileEarmarkLock, onlineSafety: ShieldCheck, checkIdentity: PersonVcard, checkPesel: PersonCheck,
  defenceTraining: Shield, safetyGuide: Book, publicHealth: Virus, prescriptions: Prescription2, patientAccount: HeartPulse,
  landRegister: House, passportCollection: Passport, qualifiedSignature: Pen, handleCase: FileEarmarkText, yourCases: Folder2Open,
  identityCollection: PersonVcard, zusVisit: CameraVideo, elections: Check2Square, personalSignature: PenFill,
  collision: CarFront, checkInsurance: ShieldCheck, penaltyPoints: Speedometer2, drivingEntitlements: PersonBadge, vehicleHistory: ClockHistory,
  ePayments: CreditCard, fines: Receipt, companyRegister: Building, company: Briefcase, environmentViolation: Tree, airQuality: Wind,
  floodAlert: Water, odysseus: Globe, safeBus: BusFront, bilkom: TrainFront, mkaCard: TicketPerforated, internetAccess: Wifi,
};
