import { Module } from '@nestjs/common';
import { SeederService } from './seeders.service';

@Module({
  providers: [SeederService]
})
export class SeedersModule {}
