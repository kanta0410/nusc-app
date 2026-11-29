import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import { hashPassword, isPasswordHash, requireInitialPassword } from "../src/lib/password";

dotenv.config();
dotenv.config({ path: ".env.local", override: true });

const prisma = new PrismaClient();

async function upsertAccount(name: string, role: string, password: string) {
  const existing = await prisma.student.findUnique({ where: { name } });
  if (!existing) {
    await prisma.student.create({
      data: { name, role, password: await hashPassword(password) },
    });
    console.log(`seed: created ${role}`);
    return;
  }

  if (!isPasswordHash(existing.password)) {
    await prisma.student.update({
      where: { name },
      data: { password: await hashPassword(password) },
    });
    console.log(`seed: rehashed ${role}`);
    return;
  }

  console.log(`seed: kept ${role}`);
}

async function main() {
  const password = requireInitialPassword();
  await upsertAccount("管理者太郎", "admin", password);
  await upsertAccount("山田花子", "student", password);
  await upsertAccount("佐藤次郎", "student", password);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error instanceof Error ? error.message : "seed failed");
    await prisma.$disconnect();
    process.exit(1);
  });
