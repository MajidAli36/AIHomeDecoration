import type { HouseProject } from '@/types/house';
import { createId } from '@/utils/id';

/** Sample two-storey house used as the 3D Property Viewer demo template. */
export function createSampleHouseProject(title = 'Sample Villa Walkthrough'): HouseProject {
  const stamp = new Date().toISOString();
  const groundId = createId('floor');
  const firstId = createId('floor');
  const roofId = createId('floor');

  const entrance = createId('hroom');
  const living = createId('hroom');
  const dining = createId('hroom');
  const kitchen = createId('hroom');
  const corridorG = createId('hroom');
  const stairHall = createId('hroom');
  const lounge = createId('hroom');
  const master = createId('hroom');
  const bedroom2 = createId('hroom');
  const bath = createId('hroom');
  const balcony = createId('hroom');
  const gardenNode = createId('hroom');
  const parkingNode = createId('hroom');
  const rooftop = createId('hroom');

  return {
    id: createId('house'),
    title,
    projectId: null,
    floors: [
      {
        id: groundId,
        name: 'Ground floor',
        kind: 'ground',
        elevationM: 0,
        visible: true,
        roomIds: [entrance, living, dining, kitchen, corridorG, stairHall, gardenNode, parkingNode],
      },
      {
        id: firstId,
        name: 'First floor',
        kind: 'first',
        elevationM: 3.1,
        visible: true,
        roomIds: [lounge, master, bedroom2, bath, balcony],
      },
      {
        id: roofId,
        name: 'Rooftop',
        kind: 'rooftop',
        elevationM: 6.2,
        visible: true,
        roomIds: [rooftop],
      },
    ],
    rooms: [
      room(entrance, 'Entrance', groundId, { x: 4, z: 0, width: 2.5, depth: 2 }, '#EAF5FF'),
      room(living, 'Living room', groundId, { x: 0, z: 2, width: 5, depth: 4.5 }, '#F5F0E6', {
        furniture: [
          fur('Sofa', 2.2, 3.5, 2.2, 0.9, '#398BD1'),
          fur('Coffee table', 2.4, 4.2, 0.9, 0.5, '#C9A66B'),
        ],
        openings: [
          win(0, 1.2, 1.4, 1.1),
          door(2, 0.8, 2.1),
        ],
      }),
      room(dining, 'Dining room', groundId, { x: 5, z: 2, width: 3.5, depth: 3.5 }, '#F8F4EC', {
        furniture: [fur('Dining table', 6.5, 3.5, 1.6, 0.9, '#8B6914')],
        openings: [win(1, 0.8, 1.2, 1.0)],
      }),
      room(kitchen, 'Kitchen', groundId, { x: 5, z: 5.5, width: 3.5, depth: 3 }, '#E8F0E8', {
        openings: [win(1, 0.6, 1.0, 1.1)],
      }),
      room(corridorG, 'Corridor', groundId, { x: 3.5, z: 6.5, width: 1.5, depth: 2 }, '#EEF2F6'),
      room(stairHall, 'Stair hall', groundId, { x: 3.5, z: 8.5, width: 2.5, depth: 2.5 }, '#EAF5FF', {
        openings: [door(0, 0.5, 2.1)],
      }),
      room(lounge, 'Family lounge', firstId, { x: 0, z: 2, width: 5, depth: 4 }, '#F0EAF8', {
        furniture: [fur('Lounge sofa', 2, 3.5, 2, 0.85, '#64A9E8')],
        openings: [win(0, 1, 1.5, 1.0)],
      }),
      room(master, 'Master bedroom', firstId, { x: 5, z: 2, width: 4, depth: 4 }, '#FDECEC', {
        furniture: [fur('Bed', 6.5, 3.5, 1.8, 2.0, '#8493A5')],
        openings: [win(1, 0.8, 1.2, 1.0)],
      }),
      room(bedroom2, 'Bedroom 2', firstId, { x: 5, z: 6, width: 3.5, depth: 3 }, '#EAF5FF', {
        openings: [win(1, 0.5, 1.1, 1.0)],
      }),
      room(bath, 'Bathroom', firstId, { x: 3.5, z: 6, width: 1.5, depth: 2.5 }, '#E6F7F0'),
      room(balcony, 'Balcony', firstId, { x: 0, z: 0, width: 3, depth: 1.5 }, '#D7E3CF', {
        openings: [door(2, 0.6, 2.1)],
      }),
      room(gardenNode, 'Garden', groundId, { x: -4, z: 0, width: 4, depth: 8 }, '#C5E1A5', {
        ceilingHeightM: 0.05,
      }),
      room(parkingNode, 'Parking', groundId, { x: 9, z: 0, width: 4, depth: 5 }, '#CFD8DC', {
        ceilingHeightM: 0.05,
      }),
      room(rooftop, 'Rooftop terrace', roofId, { x: 0, z: 2, width: 8, depth: 6 }, '#B0BEC5', {
        ceilingHeightM: 0.05,
        openings: [],
      }),
    ],
    connections: [
      link('entrance', entrance, living, 'Entrance → Living'),
      link('door', living, dining, 'Living → Dining'),
      link('door', dining, kitchen, 'Dining → Kitchen'),
      link('corridor', kitchen, corridorG, 'Kitchen → Corridor'),
      link('corridor', corridorG, stairHall, 'Corridor → Stairs'),
      link('stair', stairHall, lounge, 'Stairs → Family lounge', groundId, firstId),
      link('door', lounge, master, 'Lounge → Master'),
      link('door', lounge, bedroom2, 'Lounge → Bedroom 2'),
      link('door', bedroom2, bath, 'Bedroom → Bath'),
      link('door', lounge, balcony, 'Lounge → Balcony'),
      link('entrance', entrance, gardenNode, 'Front → Garden'),
      link('entrance', entrance, parkingNode, 'Front → Parking'),
      link('stair', lounge, rooftop, 'Up to rooftop', firstId, roofId),
    ],
    exterior: {
      garden: { x: -4, z: 0, width: 4, depth: 8 },
      parking: { x: 9, z: 0, width: 4, depth: 5 },
      driveway: { x: 9, z: 5, width: 4, depth: 3 },
      outdoorSeating: { x: -3, z: 6, width: 2.5, depth: 2 },
    },
    lighting: {
      mode: 'day',
      ambient: 0.85,
      artificial: false,
      ceilingLights: true,
      wallLights: false,
    },
    camera: {
      mode: 'dollhouse',
      yawDeg: 35,
      pitchDeg: 28,
      distance: 22,
      eyeX: 2.5,
      eyeY: 1.6,
      eyeZ: 1.2,
      activeFloorId: groundId,
      activeRoomId: living,
    },
    version: 1,
    createdAt: stamp,
    updatedAt: stamp,
    capabilities: {
      dollhouse: 'implemented',
      floorplan: 'implemented',
      walkthrough: 'simulated',
      collision: 'simulated',
      glbMeshes: 'planned',
      roomToRoomGraph: 'implemented',
      liveCustomize: 'implemented',
      exteriorExplore: 'simulated',
      dayNight: 'implemented',
      saveRestore: 'implemented',
    },
  };
}

function room(
  id: string,
  name: string,
  floorId: string,
  footprint: { x: number; z: number; width: number; depth: number },
  wallColour: string,
  extra?: Partial<{
    furniture: ReturnType<typeof fur>[];
    openings: ReturnType<typeof door | typeof win>[];
    ceilingHeightM: number;
  }>,
) {
  return {
    id,
    name,
    floorId,
    linkedProjectRoomId: null,
    footprint,
    ceilingHeightM: extra?.ceilingHeightM ?? 2.9,
    wallColour,
    floorColour: '#D9E2EC',
    ceilingColour: '#FFFFFF',
    openings: extra?.openings ?? [],
    furniture: extra?.furniture ?? [],
  };
}

function fur(
  name: string,
  x: number,
  z: number,
  widthM: number,
  depthM: number,
  colour: string,
) {
  return {
    id: createId('hfur'),
    name,
    x,
    z,
    widthM,
    depthM,
    rotationDeg: 0,
    colour,
    assetRef: `assets/models/sample/${name.toLowerCase().replace(/\s+/g, '_')}.glb`,
  };
}

function door(wallIndex: 0 | 1 | 2 | 3, offsetM: number, heightM: number) {
  return {
    id: createId('hop'),
    kind: 'door' as const,
    wallIndex,
    offsetM,
    widthM: 0.9,
    heightM,
    sillHeightM: 0,
  };
}

function win(wallIndex: 0 | 1 | 2 | 3, offsetM: number, widthM: number, heightM: number) {
  return {
    id: createId('hop'),
    kind: 'window' as const,
    wallIndex,
    offsetM,
    widthM,
    heightM,
    sillHeightM: 0.9,
  };
}

function link(
  kind: 'door' | 'corridor' | 'stair' | 'entrance',
  from: string,
  to: string,
  label: string,
  fromFloorId?: string,
  toFloorId?: string,
) {
  return {
    id: createId('hlink'),
    kind,
    fromRoomId: from,
    toRoomId: to,
    label,
    fromFloorId,
    toFloorId,
  };
}
