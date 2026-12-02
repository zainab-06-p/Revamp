import { randomUUID } from 'node:crypto';
import { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm';
import { GetCommand, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { z } from 'zod';
import type { ApiEvent } from '../shared/http';
import { claims, parseBody } from '../shared/http';
import { docClient, tableName } from '../shared/db';
import { errorResponse, response } from '../shared/respond';
import { log } from '../shared/log';

const createSchema = z.object({
  transcript: z.string().trim().min(1).max(500),
  language: z.string().max(20).optional(),
  features: z.record(z.boolean()).optional(),
}).strict();
const shopSchema = z.record(z.string(), z.unknown());
const contentSchema = z.object({
  title: z.string().trim().min(1).max(100),
  tagline: z.string().trim().min(1).max(200),
  about: z.string().trim().min(1).max(1200),
  highlights: z.array(z.string().trim().min(1).max(120)).min(3).max(5),
  schedule: z.array(z.object({ label: z.string().max(80), detail: z.string().max(160) }).strict()).max(6),
  contactPhone: z.string().max(40).optional(),
  contactEmail: z.string().max(120).optional(),
  ctaText: z.string().max(80),
}).strict();
const ssm = new SSMClient({});
let groqKeyAtColdStart = ssm.send(new GetParameterCommand({
  Name: process.env.GROQ_PARAMETER_NAME ?? '/sitebuilder/groq-api-key', WithDecryption: true,
})).then((result) => result.Parameter?.Value).catch(() => undefined);
let pexelsKeyAtColdStart = ssm.send(new GetParameterCommand({
  Name: process.env.PEXELS_PARAMETER_NAME ?? '/sitebuilder/pexels-api-key', WithDecryption: true,
})).then((result) => result.Parameter?.Value).catch(() => undefined);
const pexelsImageCache = new Map<string, string>();

function inferBusinessType(prompt: string): string {
  const text = prompt.toLowerCase();
  if (/clinic|doctor|dentist|dental|patient|hospital|medical/.test(text)) return 'clinic';
  if (/salon|parlour|parlor|spa|beauty|hair/.test(text)) return 'beauty';
  if (/restaurant|cafe|café|bakery|food|menu/.test(text)) return 'restaurant';
  if (/boutique|fashion|clothing|apparel|tailor/.test(text)) return 'boutique';
  if (/grocery|kirana|shop|store|product/.test(text)) return 'grocery';
  if (/tuition|school|class|coaching|student|education/.test(text)) return 'education';
  return 'general';
}

function pexelsQueryFor(prompt: string, businessType: string): string {
  if (businessType === 'clinic') return 'modern dental clinic interior';
  if (businessType === 'beauty') return 'modern beauty salon interior';
  if (businessType === 'restaurant') return 'welcoming restaurant interior';
  if (businessType === 'boutique') return 'modern clothing boutique interior';
  if (businessType === 'grocery') return 'fresh grocery store produce';
  if (businessType === 'education') return 'students learning mathematics classroom';
  const words = prompt.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];
  return `${words.slice(0, 5).join(' ')} small business`;
}

async function pexelsHeroImage(prompt: string, businessType: string): Promise<string | undefined> {
  let apiKey = await pexelsKeyAtColdStart;
  if (!apiKey) {
    pexelsKeyAtColdStart = ssm.send(new GetParameterCommand({
      Name: process.env.PEXELS_PARAMETER_NAME ?? '/sitebuilder/pexels-api-key', WithDecryption: true,
    })).then((result) => result.Parameter?.Value).catch(() => undefined);
    apiKey = await pexelsKeyAtColdStart;
  }
  if (!apiKey) return undefined;

  const query = pexelsQueryFor(prompt, businessType);
  const cached = pexelsImageCache.get(query);
  if (cached) return cached;

  try {
    const url = new URL('https://api.pexels.com/v1/search');
    url.searchParams.set('query', query);
    url.searchParams.set('orientation', 'landscape');
    url.searchParams.set('per_page', '1');
    const result = await fetch(url, {
      headers: { Authorization: apiKey },
      signal: AbortSignal.timeout(5000),
    });
    if (!result.ok) return undefined;
    const payload = await result.json() as { photos?: Array<{ src?: { large?: string; landscape?: string } }> };
    const imageUrl = payload.photos?.[0]?.src?.landscape ?? payload.photos?.[0]?.src?.large;
    if (imageUrl) pexelsImageCache.set(query, imageUrl);
    return imageUrl;
  } catch {
    return undefined;
  }
}

async function generateContent(prompt: string): Promise<z.infer<typeof contentSchema>> {
  let apiKey = await groqKeyAtColdStart;
  if (!apiKey) {
    groqKeyAtColdStart = ssm.send(new GetParameterCommand({
      Name: process.env.GROQ_PARAMETER_NAME ?? '/sitebuilder/groq-api-key', WithDecryption: true,
    })).then((result) => result.Parameter?.Value).catch(() => undefined);
    apiKey = await groqKeyAtColdStart;
  }
  const fallback = (): z.infer<typeof contentSchema> => ({
    title: prompt.slice(0, 80) || 'My Local Business',
    tagline: 'Quality service, close to home',
    about: `Welcome. We are here to help with ${prompt.slice(0, 350)}.`,
    highlights: ['Friendly local service', 'Carefully selected offerings', 'Contact us to learn more'],
    schedule: [{ label: 'Business hours', detail: 'Please contact us for current availability.' }],
    ctaText: 'Get in touch',
  });
  if (!apiKey) return fallback();

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const result = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL ?? 'openai/gpt-oss-120b',
          max_tokens: 800,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: 'Return only JSON matching {"title":string,"tagline":string,"about":string,"highlights":string[3-5],"schedule":{"label":string,"detail":string}[0-6],"contactPhone"?:string,"contactEmail"?:string,"ctaText":string}. Plain text only, no HTML.' },
            { role: 'user', content: prompt.slice(0, 500) },
          ],
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (!result.ok) continue;
      const payload = await result.json() as { choices?: Array<{ message?: { content?: string } }> };
      const text = payload.choices?.[0]?.message?.content;
      if (text) return contentSchema.parse(JSON.parse(text));
    } catch {
      // Retry once for transient or malformed model output; use safe content below.
    }
  }
  return fallback();
}

function makeSlug(name: string, suffix: string): string {
  const base = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 45) || 'local-business';
  return `${base}-${suffix.slice(0, 8)}`;
}

export async function handler(event: ApiEvent): Promise<ReturnType<typeof response>> {
  let ownerId = '';
  let slug: string | undefined;
  try {
    const owner = claims(event);
    ownerId = owner.ownerId;
    const method = (event as ApiEvent & { requestContext?: { http?: { method?: string } } }).requestContext?.http?.method;
    slug = event.pathParameters?.slug;
    const requestId = event.requestContext?.requestId;
    log('info', 'shop request received', { requestId, ownerId });

    if (method === 'POST' && !slug) {
      const input = createSchema.parse(parseBody(event));
      const generated = await generateContent(input.transcript);
      const businessType = inferBusinessType(input.transcript);
      const heroImageUrl = await pexelsHeroImage(input.transcript, businessType);
      const siteId = randomUUID();
      slug = makeSlug(generated.title, siteId);
      const now = new Date().toISOString();
      const shop = {
        slug,
        shop_name: generated.title,
        tagline: generated.tagline,
        about: generated.about,
        products: generated.highlights,
        hours: generated.schedule.map((item) => `${item.label}: ${item.detail}`).join('\n'),
        location: '',
        contact: generated.contactPhone ?? '',
        contact_email: generated.contactEmail ?? '',
        business_type: businessType,
        ...(heroImageUrl ? { hero_image_url: heroImageUrl } : {}),
        theme: 'bazaar-sunrise',
        site_features: Object.entries(input.features ?? {}).filter(([, enabled]) => enabled).map(([feature]) => feature),
        feature_preferences: input.features ?? {},
        raw_transcript: input.transcript,
        language: input.language ?? 'en-IN',
        cta_text: generated.ctaText,
        status_options: ['new', 'active', 'closed'],
        created_at: now,
        updated_at: now,
      };
      const item = { pk: `OWNER#${ownerId}`, sk: `SHOP#${slug}`, ownerId, siteId, slug, shop, status: 'draft', createdAt: now, updatedAt: now };
      await docClient.send(new PutCommand({ TableName: tableName, Item: item, ConditionExpression: 'attribute_not_exists(pk)' }));
      await docClient.send(new PutCommand({ TableName: tableName, Item: { pk: `SLUG#${slug}`, sk: 'SHOP', ownerId, siteId }, ConditionExpression: 'attribute_not_exists(pk)' }));
      return response(201, { success: true, shop, slug, siteId });
    }

    if (method === 'GET' && !slug) {
      const result = await docClient.send(new QueryCommand({
        TableName: tableName, KeyConditionExpression: 'pk = :pk AND begins_with(sk, :prefix)',
        ExpressionAttributeValues: { ':pk': `OWNER#${ownerId}`, ':prefix': 'SHOP#' },
      }));
      return response(200, { shops: (result.Items ?? []).map((item) => item.shop) });
    }

    if (!slug || !/^[a-z0-9][a-z0-9-]{2,60}$/.test(slug)) return response(400, { error: 'Invalid shop slug' });
    const key = { pk: `OWNER#${ownerId}`, sk: `SHOP#${slug}` };
    if (method === 'GET') {
      const result = await docClient.send(new GetCommand({ TableName: tableName, Key: key }));
      return result.Item ? response(200, result.Item.shop) : response(404, { error: 'Shop not found' });
    }
    if (method === 'PUT') {
      const input = shopSchema.parse(parseBody(event));
      if (!input.hero_image_url) {
        const imagePrompt = [
          String(input.shop_name ?? ''),
          String(input.raw_transcript ?? ''),
          Array.isArray(input.products) ? input.products.join(' ') : '',
        ].filter(Boolean).join(' ');
        if (imagePrompt) {
          const businessType = inferBusinessType(imagePrompt);
          const heroImageUrl = await pexelsHeroImage(imagePrompt, businessType);
          if (heroImageUrl) input.hero_image_url = heroImageUrl;
        }
      }
      const serialized = JSON.stringify(input);
      if (Buffer.byteLength(serialized, 'utf8') > 350_000) return response(413, { error: 'Shop content is too large to save.' });
      const now = new Date().toISOString();
      const result = await docClient.send(new UpdateCommand({
        TableName: tableName, Key: key,
        UpdateExpression: 'SET shop = :shop, updatedAt = :updatedAt',
        ExpressionAttributeValues: { ':shop': input, ':updatedAt': now },
        ConditionExpression: 'attribute_exists(pk)', ReturnValues: 'ALL_NEW',
      }));
      return response(200, { success: true, shop: result.Attributes?.shop });
    }
    return response(405, { error: 'Method not allowed' });
  } catch (error) {
    return errorResponse(error, event, slug);
  }
}
