// Seeds the fictional sample job listings. Idempotent. Creates no users.
import { PrismaClient } from "@prisma/client";
import { SAMPLE_JOBS } from "../src/data/jobs";

const db = new PrismaClient();

async function main() {
  for (const j of SAMPLE_JOBS) {
    const data = { title: j.title, company: j.company, location: j.location, remote: j.remote, level: j.level, postedAt: j.postedAt, summary: j.summary, requirements: j.requirements as unknown as object };
    await db.sampleJob.upsert({ where: { id: j.id }, create: { id: j.id, ...data }, update: data });
  }
  console.log(`db:seed: ${SAMPLE_JOBS.length} sample jobs upserted (fictional companies, not live listings)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
