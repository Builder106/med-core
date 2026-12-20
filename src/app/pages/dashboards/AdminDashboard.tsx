import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  dailyStats as mockDailyStats,
  facilities as mockFacilities,
  inventory as mockInventory,
} from '../../data/mock-data';
import {
  getDailyStats,
  listFacilities,
  listInventory,
  type DailyStats,
  type Facility,
  type InventoryItem,
} from '../../services/api';

const CHART = { bar: '#214838', track: '#e3e6e4', alert: '#a63d32' };

interface LowStockItem {
  id: string;
  name: string;
  quantity: number;
  reorderLevel: number;
  unit: string;
  linkedPrescriptions: number;
}

export function AdminDashboard() {
  const { t } = useTranslation();
  const [facility, setFacility] = useState<Facility>(mockFacilities[0]);
  const [stats, setStats] = useState<DailyStats>(mockDailyStats);
  const [lowStock, setLowStock] = useState<LowStockItem[]>([]);

  const occupancy = Math.round((facility.bedsOccupied / facility.beds) * 100);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [inv, daily, facs] = await Promise.all([
          listInventory(),
          getDailyStats(),
          listFacilities(),
        ]);
        if (cancelled) return;
        const ls = inv.items
          .filter((i: InventoryItem) => i.quantity <= i.reorderLevel)
          .map((i: InventoryItem) => ({
            id: i.id,
            name: i.itemName,
            quantity: i.quantity,
            reorderLevel: i.reorderLevel,
            unit: i.unit ?? 'each',
            linkedPrescriptions: 0,
          }));
        setLowStock(ls);
        setStats(daily);
        if (facs.facilities.length > 0) setFacility(facs.facilities[0]);
      } catch {
        if (cancelled) return;
        const ls = mockInventory
          .filter(i => i.quantity <= i.reorderLevel)
          .map(i => ({
            id: i.id,
            name: i.name,
            quantity: i.quantity,
            reorderLevel: i.reorderLevel,
            unit: i.unit,
            linkedPrescriptions: i.linkedPrescriptions,
          }));
        setLowStock(ls);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const tiles = [
    { label: t('admin.outpatients', 'Outpatients seen'), value: stats.patientsToday, alert: false },
    {
      label: t('admin.appointments', 'Appointments'),
      value: stats.appointmentsToday,
      alert: false,
    },
    {
      label: t('admin.emergencies', 'Emergencies'),
      value: stats.emergencies,
      alert: stats.emergencies > 0,
    },
    { label: t('admin.admissions', 'Admissions'), value: stats.admissions, alert: false },
    { label: t('admin.discharges', 'Discharges'), value: stats.discharges, alert: false },
  ];
  const maxDiagnosis = stats.topDiagnoses[0]?.count ?? 1;
  const hasWeeklyVisits = stats.weeklyTrend.some(day => day.patients > 0);
  const quietDay = tiles.every(tile => tile.value === 0);
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section
          aria-labelledby="daily-summary"
          className="lg:col-span-2 bg-card rounded-lg border border-border"
        >
          <header className="flex flex-wrap items-start justify-between gap-3 px-5 py-4 border-b border-border">
            <div>
              <h1 id="daily-summary" className="text-[20px] font-semibold text-foreground">
                {t('admin.summary', 'Daily facility summary')}
              </h1>
              <p className="text-[14px] text-muted-foreground">
                {facility.name}, {facility.location}, {facility.level}
              </p>
              <p className="text-[14px] text-muted-foreground">{today}</p>
            </div>
            <Link
              to="/reports"
              className="af-press af-focus inline-flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary-strong text-[14px]"
            >
              Ministry reports <ArrowRight className="w-4 h-4" aria-hidden />
            </Link>
          </header>
          <table className="w-full text-[14px] border-collapse">
            <caption className="sr-only">
              {t('admin.caption', 'Counts recorded at this facility today')}
            </caption>
            <thead>
              <tr className="text-start text-[13px] text-muted-foreground border-b border-border">
                <th scope="col" className="font-normal px-5 py-2 w-12">
                  No.
                </th>
                <th scope="col" className="font-normal px-2 py-2">
                  {t('admin.item', 'Item')}
                </th>
                <th scope="col" className="font-normal px-5 py-2 text-end">
                  {t('admin.today', 'Today')}
                </th>
              </tr>
            </thead>
            <tbody>
              {tiles.map((tile, i) => (
                <tr key={tile.label} className="border-b border-rule last:border-b-0">
                  <td className="px-5 py-2.5 tabular-nums text-muted-foreground">{i + 1}</td>
                  <th scope="row" className="px-2 py-2.5 text-start font-normal text-foreground">
                    {tile.label}
                  </th>
                  <td
                    className={`px-5 py-2.5 text-end tabular-nums text-[18px] font-semibold ${tile.alert ? 'text-destructive' : 'text-foreground'}`}
                  >
                    {tile.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {quietDay && (
            <p className="px-5 py-3 border-t border-border text-[13px] text-muted-foreground">
              {t(
                'admin.quiet',
                'Nothing has been entered today yet. These lines fill in as staff record visits.'
              )}
            </p>
          )}
        </section>
        <section className="bg-card rounded-lg border border-border p-5">
          <h2 className="text-[15px] font-semibold text-foreground mb-4">
            {t('admin.beds', 'Bed occupancy')}
          </h2>
          <div className="flex flex-col items-center">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90" aria-hidden>
                <circle
                  cx="18"
                  cy="18"
                  r="15.9155"
                  fill="none"
                  stroke={CHART.track}
                  strokeWidth="3"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15.9155"
                  fill="none"
                  stroke={occupancy > 90 ? CHART.alert : CHART.bar}
                  strokeWidth="3"
                  strokeDasharray={`${occupancy} ${100 - occupancy}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[22px] font-semibold text-foreground">{occupancy}%</span>
                <span className="text-[12px] text-muted-foreground">occupied</span>
              </div>
            </div>
            <dl className="grid grid-cols-3 gap-4 mt-4 w-full text-center">
              <div>
                <dd className="text-[16px] font-medium text-foreground">{facility.beds}</dd>
                <dt className="text-[13px] text-muted-foreground">
                  {t('admin.bedsTotal', 'Beds')}
                </dt>
              </div>
              <div>
                <dd className="text-[16px] font-medium text-foreground">{facility.bedsOccupied}</dd>
                <dt className="text-[13px] text-muted-foreground">{t('admin.inUse', 'In use')}</dt>
              </div>
              <div>
                <dd className="text-[16px] font-medium text-foreground">
                  {facility.beds - facility.bedsOccupied}
                </dd>
                <dt className="text-[13px] text-muted-foreground">{t('admin.free', 'Free')}</dt>
              </div>
            </dl>
          </div>
        </section>
      </div>

      {hasWeeklyVisits && (
        <section className="bg-card rounded-lg border border-border p-5">
          <h2 className="text-[15px] font-semibold text-foreground mb-4">
            {t('admin.weekly', 'Patients per day this week')}
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.weeklyTrend}>
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip trigger="click" wrapperStyle={{ pointerEvents: 'auto' }} />
              <Bar dataKey="patients" fill={CHART.bar} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {stats.topDiagnoses.length > 0 && (
          <section className="bg-card rounded-lg border border-border p-5">
            <h2 className="text-[15px] font-semibold text-foreground mb-4">
              {t('admin.topDiagnoses', 'Top diagnoses')}
            </h2>
            {
              <ol className="space-y-3">
                {stats.topDiagnoses.slice(0, 6).map(d => (
                  <li key={d.name}>
                    <div className="flex items-center justify-between mb-1 text-[13px]">
                      <span className="text-foreground">{d.name}</span>
                      <span className="text-muted-foreground tabular-nums">{d.count}</span>
                    </div>
                    <div
                      className="h-1.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: CHART.track }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(d.count / maxDiagnosis) * 100}%`,
                          backgroundColor: CHART.bar,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ol>
            }
          </section>
        )}

        <section className="bg-card rounded-lg border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-semibold text-foreground">
              {t('admin.lowStock', 'Low stock')}
            </h2>
            <Link
              to="/inventory"
              className="af-focus text-primary text-[13px] inline-flex items-center gap-1 hover:underline"
            >
              Inventory <ArrowRight className="w-3.5 h-3.5" aria-hidden />
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-[14px] text-muted-foreground">
              {t('admin.allStocked', 'All items are above their reorder level.')}
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {lowStock.map(item => (
                <li key={item.id} className="flex items-center gap-3 py-2.5">
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] text-foreground">{item.name}</p>
                    {item.linkedPrescriptions > 0 && (
                      <p className="text-[13px] text-muted-foreground">
                        {item.linkedPrescriptions} active prescriptions use this
                      </p>
                    )}
                  </div>
                  <p className="text-[14px] text-end shrink-0">
                    <span className="font-semibold text-destructive">{item.quantity}</span>
                    <span className="text-muted-foreground">
                      {' '}
                      of {item.reorderLevel} {item.unit} reorder level
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
