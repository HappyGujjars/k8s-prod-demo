import { ApiProperty } from '@nestjs/swagger';

export class HealthStatusSwaggerDto {
  @ApiProperty({ enum: ['ok', 'degraded'], example: 'ok' })
  status!: 'ok' | 'degraded';

  @ApiProperty({ enum: ['up', 'down'], example: 'up' })
  postgres!: 'up' | 'down';

  @ApiProperty({ enum: ['up', 'down'], example: 'up' })
  redis!: 'up' | 'down';
}

export class HealthEnvelopeSwaggerDto {
  @ApiProperty({ example: true })
  success!: true;

  @ApiProperty({ type: HealthStatusSwaggerDto })
  data!: HealthStatusSwaggerDto;

  @ApiProperty({ example: '2026-12-08T10:30:00.000Z' })
  timestamp!: string;
}
