export const APP_SERVICE_TOKEN = Symbol('APP_SERVICE_TOKEN');

export interface IAppService {
  getHello(): string;
}
