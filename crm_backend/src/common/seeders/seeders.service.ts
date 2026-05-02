import { Injectable, OnModuleInit } from '@nestjs/common';
import { seedUsers } from './seeds/user.seeder';

@Injectable()
export class SeederService implements OnModuleInit {
  async onModuleInit() {
    console.log('Running seeders...');
    await seedUsers();
  }
}
