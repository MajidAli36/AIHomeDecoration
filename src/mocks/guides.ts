export interface GuideArticle {
  id: string;
  title: string;
  summary: string;
  body: string;
  placeholder: true;
}

export const GUIDES: GuideArticle[] = [
  {
    id: 'guide_grey_structure',
    title: 'Grey structure explained',
    summary: 'What “grey structure” usually includes in Pakistani house builds.',
    placeholder: true,
    body: `Placeholder guide — not professional advice.

Grey structure typically covers foundations, columns, slabs, brick walls, and basic plumbing/electrical conduits before finishing starts. AIHomeDecoration estimates label this as Grey structure for planning only.`,
  },
  {
    id: 'guide_paint',
    title: 'How to choose paint',
    summary: 'A short checklist for interiors in bright Pakistani daylight.',
    placeholder: true,
    body: `Placeholder guide — not professional advice.

1. Test swatches on two walls.
2. Prefer washable finishes in kitchens and kids’ rooms.
3. Matte hides wall imperfections; satin cleans more easily.
4. Sample prices in the materials catalogue are demonstrative only.`,
  },
  {
    id: 'guide_5_marla',
    title: 'Estimating a 5 marla renovation',
    summary: 'Rough planning steps using AIHomeDecoration sample rates.',
    placeholder: true,
    body: `Placeholder guide — not a quantity survey.

1. Confirm your marla standard (225 or 272.25 sq ft) in Settings.
2. Measure each room manually and verify openings.
3. Generate a sample estimate for grey structure + finishing + exterior.
4. Compare mock contractor quotes against the estimate total.
5. Track accepted quotes as expenses in Budget.`,
  },
];
