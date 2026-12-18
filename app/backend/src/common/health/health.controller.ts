import { Controller, Get, Inject } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../decorators/public.decorator';
import { catchAsync } from '../utils/catch-async.util';
import { HEALTH_SERVICE_TOKEN } from './health.constants';
import { HealthEnvelopeSwaggerDto } from './health.dto';
import type { HealthStatus, IHealthService } from './health.interface';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    @Inject(HEALTH_SERVICE_TOKEN)
    private readonly healthService: IHealthService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Check Postgres and Redis readiness' })
  @ApiOkResponse({
    description: 'Service health status envelope',
    type: HealthEnvelopeSwaggerDto,
  })
  async check(): Promise<HealthStatus> {
    return catchAsync(() => this.healthService.checkReadiness());
  }
}
