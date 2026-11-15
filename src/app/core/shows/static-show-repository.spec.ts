import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { Show } from './show';
import { SHOWS } from './shows.data';
import { SHOWS_SOURCE, StaticShowRepository } from './static-show-repository';
import { aShow } from './testing/show.fixtures';

const NOW = new Date('2026-11-15T20:00:00Z');
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** Spectacle de 2 heures commençant `offset` millisecondes après `NOW`. */
function showAt(id: string, offset: number): Show {
  const startAt = new Date(NOW.getTime() + offset);
  return aShow({ id, startAt, endAt: new Date(startAt.getTime() + 2 * HOUR) });
}

describe('StaticShowRepository', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => vi.useRealTimers());

  const upcomingIds = async (shows?: readonly Show[]): Promise<string[]> => {
    TestBed.configureTestingModule({
      providers: [
        StaticShowRepository,
        ...(shows === undefined ? [] : [{ provide: SHOWS_SOURCE, useValue: shows }]),
      ],
    });
    const repository = TestBed.inject(StaticShowRepository);
    const upcoming = await firstValueFrom(repository.upcomingShows());
    return upcoming.map((show) => show.id);
  };

  it('exclut un spectacle terminé', async () => {
    const ids = await upcomingIds([showAt('yesterday', -DAY), showAt('next-week', 7 * DAY)]);

    expect(ids).toEqual(['next-week']);
  });

  it('garde un spectacle en cours', async () => {
    const ids = await upcomingIds([showAt('started-30-min-ago', -HOUR / 2)]);

    expect(ids).toEqual(['started-30-min-ago']);
  });

  it('trie les spectacles par date de début croissante', async () => {
    const ids = await upcomingIds([
      showAt('in-a-month', 30 * DAY),
      showAt('tomorrow', DAY),
      showAt('next-week', 7 * DAY),
    ]);

    expect(ids).toEqual(['tomorrow', 'next-week', 'in-a-month']);
  });

  it('lit SHOWS par défaut', async () => {
    vi.setSystemTime(new Date('2000-01-01T00:00:00Z'));

    const ids = await upcomingIds();

    expect([...ids].sort()).toEqual(SHOWS.map((show) => show.id).sort());
  });
});
