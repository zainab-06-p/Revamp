import { createHash, randomUUID } from 'node:crypto';
import { GetTranscriptionJobCommand, StartTranscriptionJobCommand, TranscribeClient } from '@aws-sdk/client-transcribe';
import { HeadObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import { z } from 'zod';
import type { ApiEvent } from '../shared/http';
import { claims, parseBody } from '../shared/http';
import { errorResponse, response } from '../shared/respond';
import { log } from '../shared/log';

const s3 = new S3Client({});
const transcribe = new TranscribeClient({});
const startSchema = z.object({ key: z.string().min(1).max(512), languageCode: z.enum(['en-IN', 'hi-IN']) }).strict();
const languageFor = (ownerId: string) => createHash('sha256').update(ownerId).digest('hex').slice(0, 12);
const audioBucket = () => process.env.AUDIO_BUCKET_NAME!;

export async function handler(event: ApiEvent): Promise<ReturnType<typeof response>> {
  let ownerId = '';
  try {
    ownerId = claims(event).ownerId;
    log('info', 'voice request received', { requestId: event.requestContext?.requestId, ownerId });
    const method = (event as ApiEvent & { requestContext?: { http?: { method?: string } } }).requestContext?.http?.method;
    const path = (event as ApiEvent & { rawPath?: string }).rawPath ?? '';
    if (method === 'POST' && path.endsWith('/voice/upload-url')) {
      const key = `voice/${ownerId}/${randomUUID()}.webm`;
      const upload = await createPresignedPost(s3, {
        Bucket: audioBucket(), Key: key, Expires: 300,
        Fields: { 'Content-Type': 'audio/webm' },
        Conditions: [['content-length-range', 1, 5 * 1024 * 1024], ['eq', '$Content-Type', 'audio/webm']],
      });
      return response(200, { uploadUrl: upload.url, fields: upload.fields, key, contentType: 'audio/webm' });
    }
    if (method === 'POST' && path.endsWith('/voice/start')) {
      const input = startSchema.parse(parseBody(event));
      if (!input.key.startsWith(`voice/${ownerId}/`) || !input.key.endsWith('.webm')) return response(400, { message: 'Invalid audio key' });
      const audio = await s3.send(new HeadObjectCommand({ Bucket: audioBucket(), Key: input.key }));
      if (!audio.ContentLength || audio.ContentLength > 5 * 1024 * 1024) return response(400, { message: 'Audio must be no larger than 5 MB' });
      const jobName = `sb-${languageFor(ownerId)}-${randomUUID()}`;
      await transcribe.send(new StartTranscriptionJobCommand({
        TranscriptionJobName: jobName,
        LanguageCode: input.languageCode,
        MediaFormat: 'webm',
        Media: { MediaFileUri: `s3://${audioBucket()}/${input.key}` },
        JobExecutionSettings: { AllowDeferredExecution: false, DataAccessRoleArn: process.env.TRANSCRIBE_ROLE_ARN },
      }));
      log('info', 'transcription started', { requestId: event.requestContext?.requestId, ownerId });
      return response(202, { jobName, status: 'IN_PROGRESS' });
    }
    if (method === 'GET') {
      const jobName = event.pathParameters?.jobName;
      if (!jobName || !jobName.startsWith(`sb-${languageFor(ownerId)}-`)) return response(404, { message: 'Not found' });
      const result = await transcribe.send(new GetTranscriptionJobCommand({ TranscriptionJobName: jobName }));
      const job = result.TranscriptionJob;
      if (!job) return response(404, { message: 'Not found' });
      if (job.TranscriptionJobStatus !== 'COMPLETED') {
        return response(200, { status: job.TranscriptionJobStatus, failureReason: job.FailureReason });
      }
      const uri = job.Transcript?.TranscriptFileUri;
      if (!uri) return response(200, { status: 'COMPLETED', transcript: '' });
      const transcriptResponse = await fetch(uri, { signal: AbortSignal.timeout(10000) });
      if (!transcriptResponse.ok) throw new Error('Could not retrieve completed transcript');
      const transcriptJson = await transcriptResponse.json() as { results?: { transcripts?: Array<{ transcript?: string }> } };
      return response(200, { status: 'COMPLETED', transcript: transcriptJson.results?.transcripts?.[0]?.transcript ?? '' });
    }
    return response(405, { message: 'Method not allowed' });
  } catch (error) {
    return errorResponse(error, event);
  }
}
