import { Worker } from 'bullmq';

jest.mock('bullmq', () => {
  const mockOn = jest.fn();
  const WorkerMock = jest.fn().mockImplementation((_name, processor, _options) => ({
    on: mockOn,
    process: processor,
  }));

  return { Worker: WorkerMock };
});

describe('Worker bootstrap', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.isolateModules(() => {
      require('./index');
    });
  });

  it('should initialize workers for email and index queues', () => {
    expect((Worker as jest.Mock).mock.calls[0][0]).toBe('email');
    expect((Worker as jest.Mock).mock.calls[1][0]).toBe('index');
  });
});
