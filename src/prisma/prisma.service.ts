import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private pool: Pool;

  constructor(configService: ConfigService) {
    const databaseUrl = configService.get<string>('DATABASE_URL');
    
    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not defined in environment variables');
    }

    // Create a PostgreSQL connection pool (before calling super)
    const pool = new Pool({ connectionString: databaseUrl });
    
    // Create the Prisma PostgreSQL adapter (before calling super)
    const adapter = new PrismaPg(pool);

    // Initialize PrismaClient with the adapter (required in Prisma 7)
    // Must call super() before accessing 'this'
    super({ adapter });

    // Now we can assign to this.pool after super() has been called
    this.pool = pool;
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.pool.end();
  }
}

