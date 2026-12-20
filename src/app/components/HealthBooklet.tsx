import { AlertTriangle, Check } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FacilityStamp } from './FacilityStamp';

// The patient record drawn as the paper booklet patients carry between clinics:
// Malawi's health passport and Kenya's Road to Health card. See docs/DESIGN-DIRECTION.md.

function ageInYears(dob: string, today = new Date()) {
  const birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

export function bookletKind(dob: string) {
  return ageInYears(dob) < 5 ? 'child' : 'adult';
}

function CoverField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[12px] text-muted-foreground">{label}</dt>
      <dd className="text-[15px] text-foreground border-b border-rule pb-1 min-h-7">{children}</dd>
    </div>
  );
}

export function BookletCover({
  patient,
  actions,
}: {
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    dob: string;
    nationalId: string;
    gender?: string;
    bloodType?: string | null;
    insuranceScheme?: string | null;
    allergies: string[];
  };
  actions?: ReactNode;
}) {
  const { t } = useTranslation();
  const child = bookletKind(patient.dob) === 'child';
  return (
    <section
      aria-label={t('booklet.coverLabel', 'Health record cover')}
      className="bg-card rounded-xl border border-border overflow-hidden flex flex-col md:flex-row"
    >
      <div
        className={`md:w-56 shrink-0 p-5 flex md:flex-col justify-between gap-4 ${child ? 'bg-chart-band text-foreground' : 'bg-primary text-primary-foreground'}`}
      >
        <div>
          <p className="text-[13px] opacity-90">MedCore</p>
          <p className="text-[20px] font-semibold leading-tight">
            {child
              ? t('booklet.roadToHealth', 'Road to Health')
              : t('booklet.healthRecord', 'Health record')}
          </p>
          <p className="text-[13px] opacity-90 mt-1">
            {child
              ? t('booklet.childRange', 'Child, birth to five years')
              : t('booklet.adult', 'Adult')}
          </p>
        </div>
        <div className="bg-card p-2 rounded-md self-start">
          <QRCodeSVG
            value={patient.id}
            size={76}
            aria-label={t('booklet.qrLabel', 'Health ID code for {{id}}', { id: patient.id })}
          />
        </div>
      </div>

      <div className="flex-1 p-5 space-y-4">
        <h1 className="text-[24px] font-semibold text-foreground leading-tight">
          {patient.firstName} {patient.lastName}
        </h1>
        <dl className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
          <CoverField label={t('booklet.dob', 'Date of birth')}>{patient.dob}</CoverField>
          {patient.gender && (
            <CoverField label={t('booklet.sex', 'Sex')}>
              {patient.gender === 'M' ? t('booklet.male', 'Male') : t('booklet.female', 'Female')}
            </CoverField>
          )}
          <CoverField label={t('booklet.patientId', 'Patient ID')}>{patient.id}</CoverField>
          <CoverField label={t('booklet.nationalId', 'National ID')}>
            {patient.nationalId}
          </CoverField>
          <CoverField label={t('booklet.bloodGroup', 'Blood group')}>
            {patient.bloodType ?? t('booklet.notRecorded', 'Not recorded')}
          </CoverField>
          <CoverField label={t('booklet.insurance', 'Insurance')}>
            {patient.insuranceScheme ?? t('booklet.noneRecorded', 'None recorded')}
          </CoverField>
        </dl>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-muted-foreground">
            {t('booklet.allergies', 'Allergies:')}
          </span>
          {patient.allergies.length === 0 && (
            <span className="text-[13px] text-foreground">
              {t('booklet.noneKnown', 'None known')}
            </span>
          )}
          {patient.allergies.map(a => (
            <span
              key={a}
              className="text-[13px] bg-red-100 text-red-800 px-2 py-0.5 rounded flex items-center gap-1"
            >
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden />
              {a}
            </span>
          ))}
        </div>
        {actions}
      </div>
    </section>
  );
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="w-20 sm:w-24 shrink-0 text-[13px] text-muted-foreground">{label}</span>
      <span className="flex-1 min-w-0 text-[14px] text-foreground">{children}</span>
    </div>
  );
}

export function VisitEntry({
  visit,
}: {
  visit: {
    type: string;
    date: string;
    facilityName: string;
    diagnosis: string;
    complaint?: string;
    notes: string;
    doctorName: string;
    vitals?: Record<string, string>;
  };
}) {
  const { t } = useTranslation();
  const kind = visit.type.replace(/[_-]/g, ' ');
  return (
    <article className="bg-card rounded-xl border border-border p-4 flex flex-col sm:flex-row gap-4">
      <div className="ruled flex-1 min-w-0 leading-7">
        <Line label={t('booklet.date', 'Date')}>
          {visit.date}, {kind}
        </Line>
        {visit.complaint && (
          <Line label={t('booklet.complaint', 'Complaint')}>{visit.complaint}</Line>
        )}
        <Line label={t('booklet.diagnosis', 'Diagnosis')}>
          <strong className="font-semibold">{visit.diagnosis}</strong>
        </Line>
        {visit.notes && <Line label={t('booklet.notes', 'Notes')}>{visit.notes}</Line>}
        {visit.vitals && (
          <Line label={t('booklet.vitals', 'Vitals')}>
            {Object.entries(visit.vitals)
              .map(([k, v]) => `${k.toUpperCase()} ${v}`)
              .join(', ')}
          </Line>
        )}
        <Line label={t('booklet.seenBy', 'Seen by')}>{visit.doctorName}</Line>
      </div>
      <div className="self-end sm:self-start">
        <FacilityStamp facility={visit.facilityName} date={visit.date} />
      </div>
    </article>
  );
}

export function VaccinationGrid({
  vaccinations,
  today = new Date(),
}: {
  vaccinations: { id: string; vaccine: string; dose: string; date: string; nextDue?: string }[];
  today?: Date;
}) {
  const { t } = useTranslation();
  const byVaccine = new Map<string, typeof vaccinations>();
  for (const v of vaccinations) {
    byVaccine.set(v.vaccine, [...(byVaccine.get(v.vaccine) ?? []), v]);
  }
  const rows = [...byVaccine.entries()].map(([vaccine, doses]) => {
    const sorted = [...doses].sort((a, b) => a.date.localeCompare(b.date));
    const nextDue = sorted.at(-1)?.nextDue;
    return { vaccine, doses: sorted, nextDue };
  });
  const columns = Math.max(0, ...rows.map(r => r.doses.length));

  if (rows.length === 0) {
    return (
      <p className="text-[13px] text-muted-foreground">
        {t('booklet.noVaccinations', 'No vaccinations recorded.')}
      </p>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border overflow-x-auto">
      <table className="w-full text-[14px] border-collapse">
        <caption className="sr-only">
          {t('booklet.vaxCaption', 'Vaccinations given and next doses due')}
        </caption>
        <thead>
          <tr className="border-b border-border text-start text-[13px] text-muted-foreground">
            <th scope="col" className="font-normal p-3">
              {t('booklet.vaccine', 'Vaccine')}
            </th>
            {Array.from({ length: columns }, (_, i) => (
              <th key={i} scope="col" className="font-normal p-3 border-s border-rule">
                {t('booklet.dose', 'Dose {{n}}', { n: i + 1 })}
              </th>
            ))}
            <th scope="col" className="font-normal p-3 border-s border-rule">
              {t('booklet.nextDue', 'Next due')}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            const overdue = row.nextDue !== undefined && new Date(row.nextDue) < today;
            return (
              <tr key={row.vaccine} className="border-b border-rule last:border-b-0">
                <th scope="row" className="text-start font-medium p-3 whitespace-nowrap">
                  {row.vaccine}
                </th>
                {Array.from({ length: columns }, (_, i) => {
                  const dose = row.doses[i];
                  return (
                    <td key={i} className="p-3 border-s border-rule whitespace-nowrap">
                      {dose ? (
                        <span className="inline-flex items-center gap-1.5 text-ink">
                          <Check className="w-4 h-4" aria-hidden />
                          {dose.date}
                        </span>
                      ) : (
                        <span className="sr-only">{t('booklet.notGiven', 'Not given')}</span>
                      )}
                    </td>
                  );
                })}
                <td className="p-3 border-s border-rule whitespace-nowrap">
                  {row.nextDue === undefined ? (
                    <span className="text-muted-foreground">
                      {t('booklet.noneScheduled', 'None scheduled')}
                    </span>
                  ) : overdue ? (
                    <span className="inline-flex items-center gap-1.5 text-red-800 font-medium">
                      <AlertTriangle className="w-4 h-4" aria-hidden />
                      {t('booklet.overdueSince', 'Overdue since {{date}}', { date: row.nextDue })}
                    </span>
                  ) : (
                    row.nextDue
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
