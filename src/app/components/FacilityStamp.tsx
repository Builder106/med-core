import { useTranslation } from 'react-i18next';

// The round ink stamp a clinic presses beside each entry in a patient-held booklet.
export function FacilityStamp({ facility, date }: { facility: string; date: string }) {
  const { t } = useTranslation();
  return (
    <span
      role="img"
      aria-label={t('booklet.stampLabel', 'Stamped by {{facility}} on {{date}}', {
        facility,
        date,
      })}
      className="inline-flex shrink-0 -rotate-6 flex-col items-center justify-center size-20 rounded-full border-2 border-ink text-ink text-center leading-tight p-2"
    >
      <span className="text-[9px] font-semibold uppercase line-clamp-2">{facility}</span>
      <span className="text-[10px] mt-0.5 border-t border-ink pt-0.5">{date}</span>
    </span>
  );
}
