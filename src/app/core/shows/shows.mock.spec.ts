import { UPCOMING_SHOWS_MOCK } from './shows.mock';

describe('UPCOMING_SHOWS_MOCK', () => {
  it.each(UPCOMING_SHOWS_MOCK.map((show) => [show.id, show] as const))(
    '%s se termine après avoir commencé',
    (_id, show) => {
      expect(show.endAt.getTime()).toBeGreaterThan(show.startAt.getTime());
    },
  );
});
