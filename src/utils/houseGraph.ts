import type { HouseConnection, HouseProject, HouseRoomNode } from '@/types/house';

export function getRoom(house: HouseProject, roomId: string): HouseRoomNode | undefined {
  return house.rooms.find((r) => r.id === roomId);
}

export function getConnectedRooms(house: HouseProject, roomId: string): Array<{
  room: HouseRoomNode;
  connection: HouseConnection;
}> {
  const links = house.connections.filter(
    (c) => c.fromRoomId === roomId || c.toRoomId === roomId,
  );
  return links
    .map((connection) => {
      const otherId =
        connection.fromRoomId === roomId ? connection.toRoomId : connection.fromRoomId;
      const room = getRoom(house, otherId);
      return room ? { room, connection } : null;
    })
    .filter((x): x is { room: HouseRoomNode; connection: HouseConnection } => !!x);
}

export function getRoomsOnFloor(house: HouseProject, floorId: string): HouseRoomNode[] {
  return house.rooms.filter((r) => r.floorId === floorId);
}

export function navigateToRoom(
  house: HouseProject,
  fromRoomId: string,
  toRoomId: string,
): { ok: boolean; message: string; connection?: HouseConnection } {
  if (fromRoomId === toRoomId) {
    return { ok: true, message: 'Already in this room.' };
  }
  const connection = house.connections.find(
    (c) =>
      (c.fromRoomId === fromRoomId && c.toRoomId === toRoomId) ||
      (c.fromRoomId === toRoomId && c.toRoomId === fromRoomId),
  );
  if (!connection) {
    return {
      ok: false,
      message: 'Rooms are not directly connected in the property graph.',
    };
  }
  return { ok: true, message: connection.label, connection };
}

/** Simple AABB collision for walkthrough eye vs room footprints on active floor. */
export function clampEyeToFloorRooms(
  house: HouseProject,
  floorId: string,
  eyeX: number,
  eyeZ: number,
): { x: number; z: number; inside: boolean } {
  const rooms = getRoomsOnFloor(house, floorId).filter((r) => r.ceilingHeightM > 0.5);
  for (const room of rooms) {
    const { x, z, width, depth } = room.footprint;
    if (eyeX >= x && eyeX <= x + width && eyeZ >= z && eyeZ <= z + depth) {
      return { x: eyeX, z: eyeZ, inside: true };
    }
  }
  // Soft clamp: pull back toward nearest room centre (simulated collision).
  if (rooms.length === 0) return { x: eyeX, z: eyeZ, inside: false };
  let best = rooms[0]!;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const room of rooms) {
    const cx = room.footprint.x + room.footprint.width / 2;
    const cz = room.footprint.z + room.footprint.depth / 2;
    const d = (cx - eyeX) ** 2 + (cz - eyeZ) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = room;
    }
  }
  return {
    x: best.footprint.x + best.footprint.width / 2,
    z: best.footprint.z + best.footprint.depth / 2,
    inside: false,
  };
}
