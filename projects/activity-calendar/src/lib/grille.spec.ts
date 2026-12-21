import { grilleDuMois } from './grille';
import { estValidee, formatDuree, formatDureeLongue, formatKm } from './sortie';

describe('grilleDuMois', () => {
  const cases = grilleDuMois(2026, 12, [
    { date: '2026-12-03', dureeSecondes: 1973, distanceKm: 5.52 },
  ]);

  it('commence le lundi 30/11 et finit le dimanche 03/01 pour décembre 2026', () => {
    expect(cases[0].date).toBe('2026-11-30');
    expect(cases.at(-1)?.date).toBe('2027-01-03');
    expect(cases.length).toBe(35);
  });

  it('distingue les jours du mois de ceux des mois voisins', () => {
    expect(cases[0].dansLeMois).toBe(false);
    expect(cases[1]).toMatchObject({ date: '2026-12-01', numero: 1, dansLeMois: true });
  });

  it('place la sortie sur son jour', () => {
    expect(cases.find((c) => c.date === '2026-12-03')?.sortie?.distanceKm).toBe(5.52);
    expect(cases.find((c) => c.date === '2026-12-04')?.sortie).toBeUndefined();
  });
});

describe('règle et formats du défi', () => {
  it('valide une sortie de 30 minutes ou plus', () => {
    expect(estValidee({ date: '2026-11-30', dureeSecondes: 1712, distanceKm: 5.01 }, 1800)).toBe(
      false,
    );
    expect(estValidee({ date: '2026-12-01', dureeSecondes: 1800, distanceKm: 5 }, 1800)).toBe(true);
  });

  it('formate durées et distances à la française', () => {
    expect(formatDuree(1712)).toBe('28:32');
    expect(formatDuree(3600)).toBe('1:00:00');
    expect(formatDuree(5837)).toBe('1:37:17');
    expect(formatDureeLongue(12918)).toBe('3 h 35');
    expect(formatKm(5.07)).toBe('5,07');
  });
});
