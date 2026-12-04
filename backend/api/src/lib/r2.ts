import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';

/**
 * Cloudflare R2 via S3-compatible API.
 * When credentials are missing, returns a placeholder URL (local/dev).
 */
function client() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!accountId || !accessKeyId || !secretAccessKey) return null;

  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
}

export async function uploadObject(params: {
  bytes: Buffer;
  contentType: string;
  folder?: string;
  fileName?: string;
}): Promise<{ uri: string; key: string }> {
  const key = `${params.folder ?? 'uploads'}/${params.fileName ?? randomUUID()}`;
  const s3 = client();
  const bucket = process.env.R2_BUCKET ?? 'AIHomeDecoration';

  if (!s3) {
    const uri = `https://placehold.co/800x600/png?text=AIHomeDecoration+${encodeURIComponent(key)}`;
    return { uri, key };
  }

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: params.bytes,
      ContentType: params.contentType,
    }),
  );

  const base = process.env.R2_PUBLIC_BASE_URL?.replace(/\/$/, '');
  const uri = base ? `${base}/${key}` : `r2://${bucket}/${key}`;
  return { uri, key };
}
