import { eq } from 'drizzle-orm';
import { beforeAll, describe, expect, it } from 'vitest';
import { getDb, resetDbCacheForTests, schema } from '../db/index.js';
import { refreshDemoDates, seedDemoData } from '../db/seed.js';

process.env.DATABASE_URL = ':memory:';
process.env.SESSION_SECRET = 'test-session-secret-at-least-32-chars-long-ok';

const DAY = 1000 * 60 * 60 * 24;

async function encounterDate() {
  const { db } = await getDb();
  const [row] = await db
    .select()
    .from(schema.encounters)
    .where(eq(schema.encounters.id, 'ENC-001'))
    .all();
  return row.encounterDate;
}

beforeAll(async () => {
  await resetDbCacheForTests();
  await seedDemoData();
});

describe('refreshDemoDates', () => {
  it('leaves a fresh seed alone', async () => {
    const { db } = await getDb();
    const before = await encounterDate();
    expect(await refreshDemoDates(db, Date.now(), Date.now())).toBe(0);
    expect(await encounterDate()).toBe(before);
  });

  it('moves seeded records forward by the time since seeding', async () => {
    const { db } = await getDb();
    const before = await encounterDate();
    const now = Date.now();
    const shift = await refreshDemoDates(db, now - 10 * DAY, now);
    expect(shift).toBe(10 * DAY);
    expect(await encounterDate()).toBe(before + 10 * DAY);

    const [patient] = await db
      .select()
      .from(schema.patients)
      .where(eq(schema.patients.id, 'PAT-001'))
      .all();
    expect(patient.createdAt).toBe(now);
  });

  it('keeps an empty next-due date empty', async () => {
    const { db } = await getDb();
    const [vac] = await db
      .select()
      .from(schema.vaccinations)
      .where(eq(schema.vaccinations.id, 'VAC-003'))
      .all();
    expect(vac.nextDueAt).toBeNull();
  });
});
