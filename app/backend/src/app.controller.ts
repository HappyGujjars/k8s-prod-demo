import { Controller, Get, Inject } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { APP_SERVICE_TOKEN, type IAppService } from './app.interface';
import { Public } from './common/decorators/public.decorator';

@ApiTags('app')
@Controller()
export class AppController {
  constructor(
    @Inject(APP_SERVICE_TOKEN)
    private readonly appService: IAppService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Root service banner' })
  @ApiOkResponse({ description: 'Service greeting' })
  getHello(): string {
    //check 
    return this.appService.getHello();
  }
}
