import { join } from 'path';

import { fileProvider } from '../../../io';
import { initFileProvider, initHttpClientProvider, sendHttp } from '../../../test/testUtils';

describe('output redirection', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    ['>>', 'november', 'november-1'],
    ['>>', 'report.x', 'report-1.x'],
    ['>>', '.report', '.report-1'],
    ['>>', 'reports.2026/november', 'reports.2026/november-1'],
    ['>>', 'report.csv', 'report-2.csv'],
    ['>>!', 'november', 'november'],
  ])('%s %s writes the original bytes to %s', async (operator, name, expected) => {
    initFileProvider({ [join(name)]: 'previous', 'report-1.csv': 'older' });
    const rawBody = Buffer.from([0, 255, 10]);
    initHttpClientProvider(async () => ({ rawBody }));
    const write = jest.spyOn(fileProvider, 'writeBuffer').mockResolvedValue(undefined);

    await sendHttp(`GET /exports/november/file\n\n${operator} ${name}`);

    expect(write).toHaveBeenCalledTimes(1);
    expect(write).toHaveBeenCalledWith(join(expected), rawBody);
  });
});
