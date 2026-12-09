// Single source of truth for shipped imagery provenance. Every image under
// /public/imagery/ is covered by exactly one entry here. One entry per
// LICENSE HERITAGE: when several files share the same source-work and the
// same license tag (e.g. the seven Carta Marina sea-creature crops), they
// belong in a single entry with a multi-element `srcs` array; that's cleaner
// for the page-foot audit list and avoids restating the same license quote.
// Verbatim quotes are mandatory per the editorial standard
// (research/editorial/README.md); paraphrasing license language is exactly
// the failure mode that strips a project of its rights chain. A quote may
// skip a sentence only if the cut is marked with " … ".

export interface ImageCredit {
  /** All paths-from-root that share this license entry (one or more). */
  srcs: readonly string[]
  /** Original work: creator, title, year. */
  work: string
  /** Source-institution / repository the file(s) were obtained from. */
  source: string
  /** URL of the source page where the license was checked. */
  sourceUrl: string
  /** License identifier (CC0, PD-old, CC-BY, etc.). */
  license: string
  /** VERBATIM quote from the source page's license declaration; a skipped
   *  sentence is marked with " … ". */
  licenseQuote: string
  /** YYYY-MM-DD the license text was fetched. */
  licenseVerified: string
  /** One-line courtesy attribution (also fed to Plate's credit prop). */
  courtesy: string
}

export const IMAGE_CREDITS: readonly ImageCredit[] = [
  {
    srcs: ['/imagery/compass-rose-1607.svg'],
    work: 'Compass rose, redrawn after John Norden (1607)',
    source: 'Wikimedia Commons (user: Lordoftheloch, 2010)',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Compass_rose_1607.svg',
    license: 'CC0 1.0',
    licenseQuote:
      'This file is made available under the Creative Commons CC0 1.0 Universal Public Domain Dedication. The person who associated a work with this deed has dedicated the work to the public domain by waiving all of their rights to the work worldwide under copyright law, including all related and neighboring rights, to the extent allowed by law.',
    licenseVerified: '2026-12-08',
    courtesy: 'Compass rose after Norden (1607). CC0 via Wikimedia Commons.',
  },
  {
    srcs: ['/imagery/amman-buchdrucker.webp'],
    work: 'Jost Amman, Der Buchdrucker, from Das Ständebuch (1568)',
    source: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Buchdrucker-1568.png',
    license: 'PD-old (life + 100)',
    licenseQuote:
      'This work is in the public domain in its country of origin and other countries and areas where the copyright term is the author’s life plus 100 years or fewer. … This file has been identified as being free of known restrictions under copyright law, including all related and neighboring rights.',
    licenseVerified: '2026-12-08',
    courtesy:
      'Jost Amman, Der Buchdrucker (1568), from Das Ständebuch. Public domain.',
  },
  {
    srcs: ['/imagery/berghaus-sprachen-1892.webp'],
    work:
      'Georg Gerland, “Die Sprachen der Erde bis um 1890”, plate XIV (VII. Abt. Völkerkunde) of Berghaus’ Physikalischer Atlas, 3rd ed., ed. Hermann Berghaus, Gotha: Justus Perthes, 1892',
    source:
      'Polona Digital Library (Biblioteka Narodowa, Warsaw), scan from the copy held by the Biblioteka Jagiellońska, Kraków, mirrored to Wikimedia Commons',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Physikalischer_Atlas_1892_(83064525).jpg',
    license: 'PD-anon (125 years from publication), as tagged on Commons, which treats the atlas as anonymous; the plate itself is Gerland’s',
    licenseQuote:
      'This work was published before January 1, 1901 and it is anonymous or pseudonymous due to unknown authorship. It is in the public domain in the United States as well as countries and areas where the copyright terms of anonymous or pseudonymous works are 125 years or fewer since publication.',
    licenseVerified: '2026-12-08',
    courtesy:
      'Georg Gerland, “Die Sprachen der Erde bis um 1890”, in Berghaus’ Physikalischer Atlas (1892), Justus Perthes / Polona Digital Library. Public domain.',
  },
  {
    srcs: ['/imagery/lenox-dragons.webp'],
    work: 'Hunt-Lenox Globe, “HC SVNT DRACONES” detail (c. 1510)',
    source:
      'Rare Book Division, The New York Public Library (NYPL Digital Collections)',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Lenox_Globe_Dragons.png',
    license: 'CC0 1.0',
    licenseQuote:
      'This file is made available under the Creative Commons CC0 1.0 Universal Public Domain Dedication. The person who associated a work with this deed has dedicated the work to the public domain by waiving all of their rights to the work worldwide under copyright law, including all related and neighboring rights, to the extent allowed by law. You can copy, modify, distribute and perform the work, even for commercial purposes, all without asking permission.',
    licenseVerified: '2026-12-08',
    courtesy:
      'Detail from the Hunt-Lenox Globe (c. 1510), Rare Book Division, The New York Public Library. CC0.',
  },
  {
    // Seven sea-creature crops used in the §6 specimen catalog, all from
    // the same source-work and license-heritage (Olaus Magnus 1539, PD-old).
    srcs: [
      '/imagery/cm-flyfish.jpg',
      '/imagery/cm-leviathan.jpg',
      '/imagery/cm-orca.jpg',
      '/imagery/cm-swordfish.jpg',
      '/imagery/carta-marina-serpent.jpeg',
      '/imagery/cm-seapig.jpg',
      '/imagery/cm-blusen.webp',
    ],
    work:
      'Sea-creature crops from Olaus Magnus, Carta Marina (Venice, 1539): the seven creatures in the §6 specimen catalog',
    // The license text is on each file page, not on the category page, so
    // the link goes to one of the seven (ledger C-077).
    source:
      'Wikimedia Commons (file pages under Category:Details of Carta marina (Magnus))',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Carta_Marina_Blüsen.png',
    license: 'PD-old (life + 100)',
    licenseQuote:
      'The author died in 1557, so this work is in the public domain in its country of origin and other countries and areas where the copyright term is the author’s life plus 100 years or fewer. This work is in the public domain in the United States because it was published (or registered with the U.S. Copyright Office) before January 1, 1931.',
    licenseVerified: '2026-12-08',
    courtesy:
      'Sea-creature crops from Olaus Magnus, Carta Marina (1539). Public domain.',
  },
]
