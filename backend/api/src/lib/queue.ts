import { Queue } from 'bullmq';

import { getRedis } from '@/lib/redis';

type QueueName = 'design-jobs' | 'rate-jobs' | 'embedding-jobs';

const queues = new Map<QueueName, Queue>();

function getQueue(name: QueueName) {
  let queue = queues.get(name);
  if (!queue) {
    queue = new Queue(name, {
      connection: getRedis(),
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: { count: 200 },
        removeOnFail: { count: 300 },
      },
    });
    queues.set(name, queue);
  }
  return queue;
}

export function getDesignQueue() {
  return getQueue('design-jobs');
}

export function getRateQueue() {
  return getQueue('rate-jobs');
}

export function getEmbeddingQueue() {
  return getQueue('embedding-jobs');
}

export async function enqueueDesignJob(jobId: string) {
  await getDesignQueue().add('generate', { jobId }, { jobId: `design:${jobId}` });
}

export async function enqueueRateRefresh(countryCode?: string) {
  await getRateQueue().add(
    'refresh',
    { countryCode: countryCode?.toUpperCase() ?? null },
    { jobId: `rates:${countryCode ?? 'ALL'}:${Date.now()}` },
  );
}

export async function enqueueEmbeddingJob(input: {
  entityType: string;
  entityId: string;
  content: string;
}) {
  await getEmbeddingQueue().add('upsert', input, {
    jobId: `embed:${input.entityType}:${input.entityId}`,
  });
}
