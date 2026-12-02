import { randomUUID } from 'node:crypto';
import { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm';
import { PutCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { z } from 'zod';
import type { ApiEvent } from '../shared/http';
import { claims, parseBody } from '../shared/http';
import { pickEntity } from '../shared/entity-picker';
import { safeDefaultContent, siteContentSchema } from '../shared/content';
import type { Site } from '../shared/models';
import { sitePk, siteSk } from '../shared/models';
import { docClient, tableName } from '../shared/db';
import { errorResponse, response } from '../shared/respond';
import { log } from '../shared/log';
import type { LogContext } from '../shared/log';

const inputSchema = z.object({ prompt: z.string().trim().min(1).max(500) }).strict();
const ssm = new SSMClient({});
const loadGroqKey = () => ssm.send(new GetParameterCommand({
  Name: process.env.GROQ_PARAMETER_NAME ?? '/sitebuilder/groq-api-key',
  WithDecryption: true,
})).then((result) => result.Parameter?.Value).catch(() => {
  log('warn', 'Groq SSM parameter unavailable; safe default content will be used');
  return undefined;
});
let groqKeyAtColdStart = loadGroqKey();

async function getGroqKey(): Promise<string | undefined> {
  const key = await groqKeyAtColdStart;
  if (key) return key;
  groqKeyAtColdStart = loadGroqKey();
  return groqKeyAtColdStart;
}

async function generateContent(prompt: string, context: LogContext): Promise<z.infer<typeof siteContentSchema>> {
  const apiKey = await getGroqKey();
  if (!apiKey) return safeDefaultContent(prompt);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL ?? 'openai/gpt-oss-120b',
          max_tokens: 800,
          response_format: { type: 'json_object' },
          temperature: 0.4,
          messages: [
            { role: 'system', content: 'Return ONLY one valid JSON object matching {"title":string,"tagline":string,"about":string,"highlights":string[3-5],"schedule":{"label":string,"detail":string}[0-6],"contactPhone"?:string,"contactEmail"?:string,"ctaText":string}. Write safe plain text only; never HTML or markdown.' },
            { role: 'user', content: prompt.slice(0, 500) },
          ],
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        log('warn', `Groq chat completion failed with HTTP ${res.status}`, context);
        continue;
      }
      const payload = await res.json() as { choices?: Array<{ message?: { content?: string } }> };
      const text = payload.choices?.[0]?.message?.content;
      if (text) {
        const content = siteContentSchema.parse(JSON.parse(text));
        log('info', 'Groq content validated', context);
        return content;
      }
      log('warn', 'Groq returned an empty completion', context);
    } catch (error) {
      const errorName = error instanceof Error ? error.name : 'UnknownError';
      log('warn', `Groq content attempt failed (${errorName})`, context);
    }
  }
  log('warn', 'Groq content failed; safe default content used', context);
  return safeDefaultContent(prompt);
}

export async function handler(event: ApiEvent): Promise<ReturnType<typeof response>> {
  let ownerId = '';
  const requestId = event.requestContext?.requestId;
  try {
    ownerId = claims(event).ownerId;
    log('info', 'generate request received', { requestId, ownerId });
    const input = inputSchema.parse(parseBody(event));
    const entity = pickEntity(input.prompt);
    const content = await generateContent(input.prompt, { requestId, ownerId });
    const siteId = randomUUID();
    const now = new Date().toISOString();
    const site: Site = {
      pk: sitePk(ownerId), sk: siteSk(siteId), siteId,
      slug: `${content.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48)}-${siteId.slice(0, 8)}`,
      title: content.title, businessType: input.prompt.slice(0, 500), entityName: entity.entityName,
      statusOptions: entity.statusOptions, content, imageKeys: [], status: 'draft', createdAt: now, updatedAt: now,
    };
    await docClient.send(new TransactWriteCommand({ TransactItems: [
      { Put: { TableName: tableName, Item: site, ConditionExpression: 'attribute_not_exists(pk)' } },
      { Put: { TableName: tableName, Item: { pk: `SITE#${siteId}`, sk: 'META', ownerId }, ConditionExpression: 'attribute_not_exists(pk)' } },
    ] }));
    log('info', 'site generated', { requestId, siteId, ownerId });
    return response(201, { siteId, entityName: entity.entityName, content });
  } catch (error) {
    return errorResponse(error, event);
  }
}
