import { TestBed } from '@angular/core/testing';
import { Calendrier, CLE_SURPRISES_VUES } from './calendrier';

describe('Calendrier : surprises', () => {
  const sorties = [
    { date: '2026-12-01', dureeSecondes: 1821, distanceKm: 5.07 }, // validée
    { date: '2026-12-02', dureeSecondes: 1500, distanceKm: 4.2 }, // moins de 30 min
    { date: '2026-12-03', dureeSecondes: 1973, distanceKm: 5.52 }, // validée, sans surprise
    { date: '2026-12-05', dureeSecondes: 1900, distanceKm: 5.3 }, // validée, mais après "aujourd'hui"
  ];
  const surprises = {
    '2026-12-01': 'Le plus dur, c’est de remettre les chaussures.',
    '2026-12-02': 'Phrase de la séance trop courte.',
    '2026-12-05': 'Phrase d’un jour à venir.',
  };

  async function creer(avecSurprises = true) {
    const fixture = TestBed.createComponent(Calendrier);
    fixture.componentRef.setInput('annee', 2026);
    fixture.componentRef.setInput('mois', 12);
    fixture.componentRef.setInput('sorties', sorties);
    fixture.componentRef.setInput('objectifSecondes', 1800);
    fixture.componentRef.setInput('aujourdhui', '2026-12-04');
    if (avecSurprises) fixture.componentRef.setInput('surprises', surprises);
    await fixture.whenStable();
    return { fixture, page: fixture.nativeElement as HTMLElement };
  }

  const bouton = (page: HTMLElement, date: string) =>
    page.querySelector<HTMLButtonElement>(`mw-jour[data-date="${date}"] button.ouvrir`);

  beforeEach(() => localStorage.clear());

  it('sans surprises, rien ne change : ni bouton ni porte', async () => {
    const { page } = await creer(false);
    expect(page.querySelectorAll('button.ouvrir').length).toBe(0);
    expect(page.querySelector('.porte')).toBeNull();
  });

  it('ne propose une surprise que sur une séance validée, passée, qui en a une', async () => {
    const { page } = await creer();
    expect(bouton(page, '2026-12-01')).not.toBeNull();
    // Porte fermée, cadeau dessus, tant que la case n'a pas été ouverte
    expect(page.querySelector('mw-jour[data-date="2026-12-01"] .porte .cadeau')).not.toBeNull();
    expect(bouton(page, '2026-12-02')).toBeNull(); // séance trop courte
    expect(bouton(page, '2026-12-03')).toBeNull(); // pas de texte
    expect(bouton(page, '2026-12-05')).toBeNull(); // jour à venir
    expect(bouton(page, '2026-12-01')?.getAttribute('aria-label')).toBe(
      'Ouvrir la surprise du 1 décembre',
    );
  });

  it('ouvre la surprise au clic, puis la referme avec le bouton Fermer', async () => {
    const { fixture, page } = await creer();
    bouton(page, '2026-12-01')!.click();
    await fixture.whenStable();
    expect(page.querySelector('.panneau-surprise .texte')?.textContent).toContain(
      'remettre les chaussures',
    );
    expect(page.querySelector('.panneau-surprise .jour')?.textContent).toContain(
      'Mardi 1 décembre',
    );
    expect(bouton(page, '2026-12-01')?.getAttribute('aria-haspopup')).toBe('dialog');

    page.querySelector<HTMLButtonElement>('.panneau-surprise .fermer')!.click();
    await fixture.whenStable();
    expect(page.querySelector('.panneau-surprise')).toBeNull();
  });

  it('retient les cases ouvertes d’une visite à l’autre', async () => {
    const premiere = await creer();
    bouton(premiere.page, '2026-12-01')!.click();
    await premiere.fixture.whenStable();
    expect(JSON.parse(localStorage.getItem(CLE_SURPRISES_VUES)!)).toEqual(['2026-12-01']);

    const seconde = await creer();
    const caseVue = seconde.page.querySelector('mw-jour[data-date="2026-12-01"]')!;
    expect(caseVue.classList).toContain('vue');
    // Porte déjà ouverte : la séance est visible, on peut revoir la surprise
    expect(caseVue.querySelector('.porte')).toBeNull();
    expect(bouton(seconde.page, '2026-12-01')?.getAttribute('aria-label')).toBe(
      'Revoir la surprise du 1 décembre',
    );
  });

  it('referme toutes les portes sur demande', async () => {
    localStorage.setItem(CLE_SURPRISES_VUES, JSON.stringify(['2026-12-01']));
    const { fixture, page } = await creer();
    expect(page.querySelector('mw-jour[data-date="2026-12-01"] .porte')).toBeNull();

    page.querySelector<HTMLButtonElement>('.refermer button')!.click();
    await fixture.whenStable();
    expect(page.querySelector('mw-jour[data-date="2026-12-01"] .porte')).not.toBeNull();
    expect(page.querySelector('.refermer')).toBeNull();
    expect(JSON.parse(localStorage.getItem(CLE_SURPRISES_VUES)!)).toEqual([]);
  });

  it('affiche la photo ou la vidéo jointe à une surprise', async () => {
    const { fixture, page } = await creer();
    fixture.componentRef.setInput('surprises', {
      '2026-12-01': {
        texte: 'Avec le chien.',
        media: { type: 'video', src: 'chien.mp4', alt: 'Le chien court', affiche: 'chien.webp' },
      },
      '2026-12-03': {
        texte: 'Selfie.',
        media: { type: 'image', src: 'selfie.webp', alt: 'Selfie à la frontale' },
      },
    });
    await fixture.whenStable();

    bouton(page, '2026-12-01')!.click();
    await fixture.whenStable();
    const video = page.querySelector<HTMLVideoElement>('.panneau-surprise video')!;
    expect(video.getAttribute('src')).toBe('chien.mp4');
    expect(video.getAttribute('poster')).toBe('chien.webp');
    expect(video.muted).toBe(true);
    expect(page.querySelector('.panneau-surprise .texte')?.textContent).toContain('Avec le chien');

    page.querySelector<HTMLButtonElement>('.panneau-surprise .fermer')!.click();
    await fixture.whenStable();
    bouton(page, '2026-12-03')!.click();
    await fixture.whenStable();
    const image = page.querySelector<HTMLImageElement>('.panneau-surprise img')!;
    expect(image.getAttribute('src')).toBe('selfie.webp');
    expect(image.alt).toBe('Selfie à la frontale');
  });

  it('affiche l’icône choisie pour une surprise, 🎁 sinon', async () => {
    const { fixture, page } = await creer();
    fixture.componentRef.setInput('surprises', {
      '2026-12-01': { texte: 'Après Noël.\n\nBilan : 31 jours sur 31.', icone: '🎉' },
      '2026-12-03': 'Phrase seule.',
    });
    await fixture.whenStable();

    const cadeau = (date: string) =>
      page.querySelector(`mw-jour[data-date="${date}"] .cadeau`)?.textContent?.trim();
    expect(cadeau('2026-12-01')).toBe('🎉');
    expect(cadeau('2026-12-03')).toBe('🎁');

    bouton(page, '2026-12-01')!.click();
    await fixture.whenStable();
    expect(page.querySelector('.panneau-surprise .cadeau')?.textContent?.trim()).toBe('🎉');
    expect(page.querySelector('.panneau-surprise .texte')?.textContent).toContain('\n\nBilan');
  });

  it('se referme aussi avec la croix en haut à droite', async () => {
    const { fixture, page } = await creer();
    bouton(page, '2026-12-01')!.click();
    await fixture.whenStable();
    const croix = page.querySelector<HTMLButtonElement>('.panneau-surprise .croix')!;
    expect(croix.getAttribute('aria-label')).toBe('Fermer la surprise');
    croix.click();
    await fixture.whenStable();
    expect(page.querySelector('.panneau-surprise')).toBeNull();
  });
});
