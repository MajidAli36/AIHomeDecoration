import { z } from 'zod';

import { PROPERTY_TYPES, PROJECT_STATUSES } from '@/types/project';
import { ROOM_TYPES } from '@/types/room';

const propertyTypeEnum = z.enum(
  PROPERTY_TYPES as unknown as [typeof PROPERTY_TYPES[number], ...typeof PROPERTY_TYPES[number][]],
);

const projectStatusEnum = z.enum(
  PROJECT_STATUSES as unknown as [typeof PROJECT_STATUSES[number], ...typeof PROJECT_STATUSES[number][]],
);

const roomTypeEnum = z.enum(
  ROOM_TYPES as unknown as [typeof ROOM_TYPES[number], ...typeof ROOM_TYPES[number][]],
);

export const projectFormSchema = z.object({
  title: z.string().trim().min(2, 'Enter a project title'),
  description: z.string().trim().min(4, 'Add a short description'),
  propertyType: propertyTypeEnum,
  location: z.string().trim().min(2, 'Enter a location'),
  status: projectStatusEnum,
});

export const roomFormSchema = z.object({
  name: z.string().trim().min(2, 'Enter a room name'),
  roomType: roomTypeEnum,
  width: z.coerce.number().positive('Width must be greater than 0'),
  length: z.coerce.number().positive('Length must be greater than 0'),
  height: z.coerce.number().positive('Height must be greater than 0'),
  unit: z.enum(['m', 'cm', 'ft', 'in']),
  notes: z.string().optional(),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;
export type RoomFormValues = z.infer<typeof roomFormSchema>;
