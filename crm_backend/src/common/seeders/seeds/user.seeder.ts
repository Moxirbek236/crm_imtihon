import { Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import * as dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

export async function seedUsers() {
  const logger = new Logger('USER');

  const password = "sjtmsimram10";

  if (!password) {
    throw new Error('SUPERADMIN_PASSWORD .env faylda topilmadi');
  }

  const superAdmin = await prisma.user.findUnique({
    where: { phone: '998999992000' },
  });

  const hashPass = await bcrypt.hash(password, 10);

  if (!superAdmin) {
    await prisma.user.create({
      data: {
        first_name: 'SUPER',
        last_name: 'ADMIN',
        email: 'islombek2000@gmail.com',
        phone: '998999992000',
        password: hashPass,
        role: 'SUPERADMIN',
        photo: null,
        created_at: new Date(),
        address: '',
      },
    });

    logger.log('✅ SUPERADMIN user created');
  } else {
    logger.log('ℹ️ SUPERADMIN user already exists');
  }
}