import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService = app.get<AppService>(AppService);
  });

  describe('getHealth', () => {
    it('should return health status', () => {
      const result = appController.getHealth();
      expect(result).toHaveProperty('status', 'ok');
      expect(result).toHaveProperty('timestamp');
      expect(result).toHaveProperty('service', 'ACES Backend');
    });

    it('should call getHealth from appService', () => {
      const spy = jest.spyOn(appService, 'getHealth');
      appController.getHealth();
      expect(spy).toHaveBeenCalled();
    });

    const failingTest = process.env.ENABLE_FAILURE_TEST ? it : it.skip;

    failingTest('SAMPLE FAILING TEST: intentional failure to demonstrate error output', () => {
      const result = appController.getHealth();
      expect(result).toHaveProperty('status', 'failing');
    });
  });
});
