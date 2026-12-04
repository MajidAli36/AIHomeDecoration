import type { PrismaClient } from '@prisma/client';

// Generated from the mobile mocks (src/mocks/*) — the catalogues the app used before the API existed.

const STYLES = [
  {
    id: 'style_modern',
    name: 'Modern',
    description: 'Clean lines, open layouts, and restrained ornament with contemporary finishes.',
    previewUri: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900&q=80',
    colourPalette: [
      '#F5F7FA',
      '#2F3A4A',
      '#A8B3C0',
      '#D9E2EC'
    ],
    materials: [
      'Matte paint',
      'Engineered wood',
      'Glass',
      'Brushed metal'
    ],
    furnitureCharacteristics: [
      'Low-profile sofas',
      'Minimal tables',
      'Hidden storage'
    ],
    tags: [
      'clean',
      'contemporary'
    ],
    sortOrder: 0
  },
  {
    id: 'style_modern_luxury',
    name: 'Modern Luxury',
    description: 'Polished materials, soft lighting, and elevated comfort with a refined palette.',
    previewUri: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=900&q=80',
    colourPalette: [
      '#1C1C1C',
      '#C6A75E',
      '#F4F1EA',
      '#8A8F98'
    ],
    materials: [
      'Marble',
      'Velvet',
      'Brass',
      'Lacquer'
    ],
    furnitureCharacteristics: [
      'Statement sofas',
      'Sculptural lighting',
      'Layered textiles'
    ],
    tags: [
      'luxury',
      'glam'
    ],
    sortOrder: 1
  },
  {
    id: 'style_minimalist',
    name: 'Minimalist',
    description: 'Sparse furnishings, calm neutrals, and intentional negative space.',
    previewUri: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=900&q=80',
    colourPalette: [
      '#FFFFFF',
      '#E8E8E8',
      '#9A9A9A',
      '#222222'
    ],
    materials: [
      'Plaster',
      'Light oak',
      'Linen',
      'Concrete'
    ],
    furnitureCharacteristics: [
      'Few pieces',
      'Functional forms',
      'Uncluttered surfaces'
    ],
    tags: [
      'minimal',
      'calm'
    ],
    sortOrder: 2
  },
  {
    id: 'style_scandinavian',
    name: 'Scandinavian',
    description: 'Bright spaces, natural woods, and cozy functional furniture.',
    previewUri: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&q=80',
    colourPalette: [
      '#F8F5F0',
      '#D7C4A8',
      '#7D8B74',
      '#2E3A3F'
    ],
    materials: [
      'Light wood',
      'Wool',
      'Cotton',
      'Soft paint'
    ],
    furnitureCharacteristics: [
      'Light woods',
      'Hygge textiles',
      'Practical storage'
    ],
    tags: [
      'nordic',
      'bright'
    ],
    sortOrder: 3
  },
  {
    id: 'style_japandi',
    name: 'Japandi',
    description: 'A blend of Japanese restraint and Scandinavian warmth.',
    previewUri: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=900&q=80',
    colourPalette: [
      '#EFE8DF',
      '#B7A99A',
      '#6E7C6C',
      '#2B2B2B'
    ],
    materials: [
      'Oak',
      'Paper screens',
      'Stone',
      'Clay'
    ],
    furnitureCharacteristics: [
      'Low seating',
      'Natural textures',
      'Quiet silhouettes'
    ],
    tags: [
      'zen',
      'warm'
    ],
    sortOrder: 4
  },
  {
    id: 'style_contemporary',
    name: 'Contemporary',
    description: 'Current trends with flexible layouts and mixed materials.',
    previewUri: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&q=80',
    colourPalette: [
      '#F2F4F7',
      '#5B6C7D',
      '#C2CCD6',
      '#111827'
    ],
    materials: [
      'Mixed metals',
      'Stone',
      'Fabric panels',
      'Paint'
    ],
    furnitureCharacteristics: [
      'Curved forms',
      'Mixed seating',
      'Art accents'
    ],
    tags: [
      'current',
      'flexible'
    ],
    sortOrder: 5
  },
  {
    id: 'style_industrial',
    name: 'Industrial',
    description: 'Exposed structure, metal accents, and utilitarian furniture.',
    previewUri: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80',
    colourPalette: [
      '#2A2A2A',
      '#8C8C8C',
      '#C4B7A6',
      '#5E4635'
    ],
    materials: [
      'Brick',
      'Steel',
      'Concrete',
      'Reclaimed wood'
    ],
    furnitureCharacteristics: [
      'Metal frames',
      'Vintage pieces',
      'Open shelving'
    ],
    tags: [
      'urban',
      'raw'
    ],
    sortOrder: 6
  },
  {
    id: 'style_traditional',
    name: 'Traditional',
    description: 'Classic details, symmetry, and richly finished furnishings.',
    previewUri: 'https://images.unsplash.com/photo-1618220179428-22790b461013?w=900&q=80',
    colourPalette: [
      '#F7F1E8',
      '#8B5E3C',
      '#355C4A',
      '#2C2C2C'
    ],
    materials: [
      'Hardwood',
      'Damask',
      'Brass',
      'Stone'
    ],
    furnitureCharacteristics: [
      'Ornate details',
      'Upholstered chairs',
      'Classic casegoods'
    ],
    tags: [
      'classic',
      'formal'
    ],
    sortOrder: 7
  },
  {
    id: 'style_classic',
    name: 'Classic',
    description: 'Timeless proportions with elegant mouldings and balanced décor.',
    previewUri: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=900&q=80',
    colourPalette: [
      '#F9F6F1',
      '#B08D57',
      '#6B7280',
      '#1F2937'
    ],
    materials: [
      'Marble',
      'Silk',
      'Wood veneer',
      'Paint'
    ],
    furnitureCharacteristics: [
      'Elegant sofas',
      'Pedestal tables',
      'Framed art'
    ],
    tags: [
      'timeless'
    ],
    sortOrder: 8
  },
  {
    id: 'style_modern_classic',
    name: 'Modern Classic',
    description: 'Traditional bones updated with modern silhouettes and quieter colour.',
    previewUri: 'https://images.unsplash.com/photo-1615874959474-d609969a20ed?w=900&q=80',
    colourPalette: [
      '#F4F0EA',
      '#9AA4B2',
      '#C5A572',
      '#243447'
    ],
    materials: [
      'Paint',
      'Velvet',
      'Oak',
      'Stone'
    ],
    furnitureCharacteristics: [
      'Tailored sofas',
      'Slim profiles',
      'Soft metallics'
    ],
    tags: [
      'hybrid'
    ],
    sortOrder: 9
  },
  {
    id: 'style_bohemian',
    name: 'Bohemian',
    description: 'Layered textiles, global accents, and eclectic collected pieces.',
    previewUri: 'https://images.unsplash.com/photo-1615876232817-774b3d4f0f6b?w=900&q=80',
    colourPalette: [
      '#E7D7C9',
      '#C56A4A',
      '#6E8B6E',
      '#3D2C29'
    ],
    materials: [
      'Rattan',
      'Kilim',
      'Clay',
      'Cotton'
    ],
    furnitureCharacteristics: [
      'Mix-and-match seating',
      'Floor cushions',
      'Plants'
    ],
    tags: [
      'eclectic',
      'layered'
    ],
    sortOrder: 10
  },
  {
    id: 'style_coastal',
    name: 'Coastal',
    description: 'Airy blues, whites, and relaxed beach-house comfort.',
    previewUri: 'https://images.unsplash.com/photo-1615529328331-f8917597711f?w=900&q=80',
    colourPalette: [
      '#F7FBFF',
      '#9EC5E8',
      '#D8E7DF',
      '#2F4A5C'
    ],
    materials: [
      'Linen',
      'Whitewashed wood',
      'Wicker',
      'Soft paint'
    ],
    furnitureCharacteristics: [
      'Slipcovered sofas',
      'Light woods',
      'Casual seating'
    ],
    tags: [
      'beach',
      'airy'
    ],
    sortOrder: 11
  },
  {
    id: 'style_mediterranean',
    name: 'Mediterranean',
    description: 'Sun-washed plaster, terracotta, and inviting outdoor-indoor living.',
    previewUri: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=900&q=80',
    colourPalette: [
      '#F3E9DC',
      '#C36B4D',
      '#6F8F72',
      '#2F3E46'
    ],
    materials: [
      'Terracotta',
      'Plaster',
      'Iron',
      'Tile'
    ],
    furnitureCharacteristics: [
      'Arched motifs',
      'Wrought iron',
      'Textured upholstery'
    ],
    tags: [
      'warm',
      'rustic'
    ],
    sortOrder: 12
  },
  {
    id: 'style_art_deco',
    name: 'Art Deco',
    description: 'Geometric glamour, rich contrast, and decorative metalwork.',
    previewUri: 'https://images.unsplash.com/photo-1615876061336-45c616f08869?w=900&q=80',
    colourPalette: [
      '#111111',
      '#D4AF37',
      '#F5F0E6',
      '#5C6B73'
    ],
    materials: [
      'Mirror',
      'Lacquer',
      'Brass',
      'Velvet'
    ],
    furnitureCharacteristics: [
      'Geometric forms',
      'Bold lighting',
      'Statement cabinets'
    ],
    tags: [
      'glam',
      'geometry'
    ],
    sortOrder: 13
  },
  {
    id: 'style_organic_modern',
    name: 'Organic Modern',
    description: 'Soft modern forms grounded in natural materials and curves.',
    previewUri: 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=900&q=80',
    colourPalette: [
      '#F2EDE6',
      '#C2B4A3',
      '#7E8C77',
      '#2D3436'
    ],
    materials: [
      'Travertine',
      'Oak',
      'Boucle',
      'Clay'
    ],
    furnitureCharacteristics: [
      'Curved sofas',
      'Stone tables',
      'Soft edges'
    ],
    tags: [
      'natural',
      'soft'
    ],
    sortOrder: 14
  },
  {
    id: 'style_modern_pakistani',
    name: 'Modern Pakistani',
    description: 'Clean contemporary rooms with local craft accents, warm woods, and calm neutrals for Pakistani homes.',
    previewUri: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=900&q=80',
    colourPalette: [
      '#F7F3EE',
      '#2F5D50',
      '#C4A574',
      '#1F2937'
    ],
    materials: [
      'Sheesham',
      'Matte paint',
      'Brass',
      'Cotton'
    ],
    furnitureCharacteristics: [
      'Low sofas',
      'Craft tables',
      'Local textiles'
    ],
    tags: [
      'pakistan',
      'modern',
      'local'
    ],
    sortOrder: 15
  },
  {
    id: 'style_mughal_inspired',
    name: 'Mughal-inspired',
    description: 'Arched motifs, rich greens and golds, patterned textiles — heritage mood without heavy clutter.',
    previewUri: 'https://images.unsplash.com/photo-1615874959474-d609969a20ed?w=900&q=80',
    colourPalette: [
      '#0F3D2E',
      '#C6A75E',
      '#F4EFE6',
      '#5C4033'
    ],
    materials: [
      'Carved wood',
      'Velvet',
      'Brass',
      'Marble'
    ],
    furnitureCharacteristics: [
      'Statement daybeds',
      'Carved frames',
      'Layered rugs'
    ],
    tags: [
      'pakistan',
      'heritage',
      'mughal'
    ],
    sortOrder: 16
  },
  {
    id: 'style_traditional_haveli',
    name: 'Traditional Haveli',
    description: 'Courtyard warmth, carved details, and lived-in elegance inspired by classic South Asian homes.',
    previewUri: 'https://images.unsplash.com/photo-1618220179428-22790b461013?w=900&q=80',
    colourPalette: [
      '#F3E9DC',
      '#8B5E3C',
      '#355C4A',
      '#2C2C2C'
    ],
    materials: [
      'Hardwood',
      'Jaali screens',
      'Stone',
      'Handwoven fabric'
    ],
    furnitureCharacteristics: [
      'Charpais / daybeds',
      'Carved cabinets',
      'Floor seating accents'
    ],
    tags: [
      'pakistan',
      'haveli',
      'traditional'
    ],
    sortOrder: 17
  },
  {
    id: 'style_contemporary_minimal_pk',
    name: 'Contemporary Minimal',
    description: 'Quiet luxury for apartments — soft neutrals, fewer pieces, and bright light for compact spaces.',
    previewUri: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=900&q=80',
    colourPalette: [
      '#FFFFFF',
      '#E8E6E1',
      '#6B6B6F',
      '#111111'
    ],
    materials: [
      'Plaster',
      'Light oak',
      'Linen',
      'Glass'
    ],
    furnitureCharacteristics: [
      'Slim sofas',
      'Hidden storage',
      'Simple lighting'
    ],
    tags: [
      'minimal',
      'apartment',
      'pakistan'
    ],
    sortOrder: 18
  }
];

const GUIDES = [
  {
    id: 'guide_grey_structure',
    title: 'Grey structure explained',
    summary: 'What “grey structure” usually includes in Pakistani house builds.',
    body: 'Placeholder guide — not professional advice.\n\nGrey structure typically covers foundations, columns, slabs, brick walls, and basic plumbing/electrical conduits before finishing starts. AIHomeDecoration estimates label this as Grey structure for planning only.',
    sortOrder: 0
  },
  {
    id: 'guide_paint',
    title: 'How to choose paint',
    summary: 'A short checklist for interiors in bright Pakistani daylight.',
    body: 'Placeholder guide — not professional advice.\n\n1. Test swatches on two walls.\n2. Prefer washable finishes in kitchens and kids’ rooms.\n3. Matte hides wall imperfections; satin cleans more easily.\n4. Sample prices in the materials catalogue are demonstrative only.',
    sortOrder: 1
  },
  {
    id: 'guide_5_marla',
    title: 'Estimating a 5 marla renovation',
    summary: 'Rough planning steps using AIHomeDecoration sample rates.',
    body: 'Placeholder guide — not a quantity survey.\n\n1. Confirm your marla standard (225 or 272.25 sq ft) in Settings.\n2. Measure each room manually and verify openings.\n3. Generate a sample estimate for grey structure + finishing + exterior.\n4. Compare mock contractor quotes against the estimate total.\n5. Track accepted quotes as expenses in Budget.',
    sortOrder: 2
  }
];

const FIXTURES = [
  {
    id: 'fix_switch_1',
    name: 'Light switch',
    category: 'electrical',
    widthCm: 8,
    heightCm: 8,
    colour: '#F4F6F8',
    badge: 'SW',
    description: 'Single-gang light switch (mock).',
    sortOrder: 0
  },
  {
    id: 'fix_switch_2',
    name: '2-gang switch',
    category: 'electrical',
    widthCm: 14,
    heightCm: 8,
    colour: '#EEF2F6',
    badge: '2G',
    description: 'Two-gang switch plate (mock).',
    sortOrder: 1
  },
  {
    id: 'fix_socket',
    name: 'Power socket',
    category: 'electrical',
    widthCm: 10,
    heightCm: 10,
    colour: '#FFFFFF',
    badge: 'SK',
    description: 'Standard wall socket (mock).',
    sortOrder: 2
  },
  {
    id: 'fix_usb',
    name: 'USB outlet',
    category: 'electrical',
    widthCm: 10,
    heightCm: 10,
    colour: '#EAF5FF',
    badge: 'USB',
    description: 'Socket with USB ports (mock).',
    sortOrder: 3
  },
  {
    id: 'fix_dimmer',
    name: 'Dimmer switch',
    category: 'electrical',
    widthCm: 8,
    heightCm: 12,
    colour: '#DDE7F2',
    badge: 'DM',
    description: 'Rotary/slider dimmer (mock).',
    sortOrder: 4
  },
  {
    id: 'fix_button',
    name: 'Wall button',
    category: 'controls',
    widthCm: 6,
    heightCm: 6,
    colour: '#398BD1',
    badge: 'BTN',
    description: 'Push button / smart control (mock).',
    sortOrder: 5
  },
  {
    id: 'fix_doorbell',
    name: 'Doorbell',
    category: 'controls',
    widthCm: 5,
    heightCm: 10,
    colour: '#8493A5',
    badge: 'DB',
    description: 'Door chime button (mock).',
    sortOrder: 6
  },
  {
    id: 'fix_art_frame',
    name: 'Wall art frame',
    category: 'decor',
    widthCm: 60,
    heightCm: 40,
    colour: '#C9A66B',
    badge: 'ART',
    description: 'Framed artwork placeholder (mock).',
    sortOrder: 7
  },
  {
    id: 'fix_mirror',
    name: 'Wall mirror',
    category: 'decor',
    widthCm: 50,
    heightCm: 70,
    colour: '#B8D4EA',
    badge: 'MR',
    description: 'Decorative mirror (mock).',
    sortOrder: 8
  },
  {
    id: 'fix_mural',
    name: 'Mural mark',
    category: 'drawing',
    widthCm: 120,
    heightCm: 80,
    colour: '#8BC5F4',
    badge: 'MUR',
    description: 'Large mural / wallpaper accent stamp (mock).',
    sortOrder: 9
  },
  {
    id: 'fix_sketch',
    name: 'Sketch mark',
    category: 'drawing',
    widthCm: 40,
    heightCm: 40,
    colour: '#E45D65',
    badge: 'SKT',
    description: 'Design sketch annotation on wall (mock).',
    sortOrder: 10
  },
  {
    id: 'fix_paint_swatch',
    name: 'Paint sample swatch',
    category: 'drawing',
    widthCm: 30,
    heightCm: 30,
    colour: '#26A879',
    badge: 'PNT',
    description: 'Paint trial swatch on wall (mock).',
    sortOrder: 11
  }
];

const CONTRACTORS = [
  {
    id: 'ctr_karachi_general',
    name: 'Harbour Build Co.',
    category: 'General contractor',
    cityId: 'karachi',
    cityLabel: 'Karachi',
    about: 'Turnkey residential finishing for apartments and houses. Sample listing for AIHomeDecoration quotes.',
    rating: 4.6,
    yearsExperience: 12,
    verified: true,
    phone: '+92 300 1000001',
    whatsapp: '+923001000001',
    portfolioUris: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900&q=80'
    ],
    services: [
      'Grey structure handoff',
      'Finishing',
      'Labour coordination'
    ]
  },
  {
    id: 'ctr_lahore_painter',
    name: 'Canal View Painters',
    category: 'Painter',
    cityId: 'lahore',
    cityLabel: 'Lahore',
    about: 'Interior & exterior paint crews with sample rates for planning demos.',
    rating: 4.4,
    yearsExperience: 8,
    verified: true,
    phone: '+92 300 1000002',
    whatsapp: '+923001000002',
    portfolioUris: [
      'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=900&q=80'
    ],
    services: [
      'Emulsion',
      'Texture',
      'Exterior weather coats'
    ]
  },
  {
    id: 'ctr_islamabad_electric',
    name: 'Margalla Electric',
    category: 'Electrician',
    cityId: 'islamabad',
    cityLabel: 'Islamabad',
    about: 'Wiring, boards, and lighting installs — mock directory entry only.',
    rating: 4.7,
    yearsExperience: 10,
    verified: true,
    phone: '+92 300 1000003',
    whatsapp: '+923001000003',
    portfolioUris: [
      'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=900&q=80'
    ],
    services: [
      'DB upgrade',
      'LED lighting',
      'AC wiring'
    ]
  },
  {
    id: 'ctr_rawalpindi_plumb',
    name: 'Saddar Plumbing Works',
    category: 'Plumber',
    cityId: 'rawalpindi',
    cityLabel: 'Rawalpindi',
    about: 'Kitchen and bath plumbing for renovation planning demos.',
    rating: 4.2,
    yearsExperience: 15,
    verified: false,
    phone: '+92 300 1000004',
    whatsapp: '+923001000004',
    portfolioUris: [
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=900&q=80'
    ],
    services: [
      'Pipe replacement',
      'Fixtures',
      'Drainage'
    ]
  },
  {
    id: 'ctr_faisalabad_tile',
    name: 'Lyallpur Tile Masters',
    category: 'Tile fixer',
    cityId: 'faisalabad',
    cityLabel: 'Faisalabad',
    about: 'Floor and wall tiling crews for finishing packages.',
    rating: 4.5,
    yearsExperience: 9,
    verified: true,
    phone: '+92 300 1000005',
    whatsapp: '+923001000005',
    portfolioUris: [
      'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?w=900&q=80'
    ],
    services: [
      'Porcelain',
      'Marble fix',
      'Skirting'
    ]
  },
  {
    id: 'ctr_multan_wood',
    name: 'Chenab Carpentry',
    category: 'Carpenter',
    cityId: 'multan',
    cityLabel: 'Multan',
    about: 'Wardrobes, kitchens, and doors in sheesham and MDF — sample vendor.',
    rating: 4.3,
    yearsExperience: 11,
    verified: true,
    phone: '+92 300 1000006',
    whatsapp: '+923001000006',
    portfolioUris: [
      'https://images.unsplash.com/photo-1556912173-46c336c7fd55?w=900&q=80'
    ],
    services: [
      'Kitchen cabinets',
      'Wardrobes',
      'Doors'
    ]
  },
  {
    id: 'ctr_karachi_design',
    name: 'Clifton Interiors Studio',
    category: 'Interior designer',
    cityId: 'karachi',
    cityLabel: 'Karachi',
    about: 'Concept-to-finish interiors for apartments. Listing is mock data.',
    rating: 4.8,
    yearsExperience: 7,
    verified: true,
    phone: '+92 300 1000007',
    whatsapp: '+923001000007',
    portfolioUris: [
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=900&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&q=80'
    ],
    services: [
      'Space planning',
      'Material selection',
      'Site supervision'
    ]
  }
];

export async function seedCatalogues(prisma: PrismaClient) {
  for (const s of STYLES) {
    const { id, ...data } = s;
    await prisma.styleItem.upsert({ where: { id }, update: { ...data, active: true }, create: { id, ...data } });
  }
  for (const g of GUIDES) {
    const { id, ...data } = g;
    await prisma.guideItem.upsert({ where: { id }, update: { ...data, active: true }, create: { id, ...data } });
  }
  for (const f of FIXTURES) {
    const { id, ...data } = f;
    await prisma.fixtureItem.upsert({ where: { id }, update: { ...data, active: true }, create: { id, ...data } });
  }
  for (const c of CONTRACTORS) {
    const { id, ...data } = c;
    await prisma.contractorListing.upsert({ where: { id }, update: { ...data, active: true }, create: { id, ...data } });
  }
  console.log(
    `Seeded catalogues: ${STYLES.length} styles, ${GUIDES.length} guides, ${FIXTURES.length} fixtures, ${CONTRACTORS.length} contractors`,
  );
}
