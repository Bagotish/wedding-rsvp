import { isGalleryDriveVideo } from '../../../../lib/driveGallery';

export async function GET(request: Request, { params }: { params: Promise<{ category: string; id: string }> }) {
  const { category, id } = await params;
  if ((category !== 'video' && category !== 'photobooth') || !/^[\w-]{1,100}$/.test(id)) {
    return new Response(null, { status: 404 });
  }

  const range = request.headers.get('range');
  if (range && !/^bytes=(?:\d{1,16}-\d{0,16}|-\d{1,16})$/.test(range)) {
    return new Response(null, { status: 400 });
  }

  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
  if (!apiKey) return new Response(null, { status: 503 });

  try {
    if (!await isGalleryDriveVideo(id, category)) return new Response(null, { status: 404 });

    const headers = new Headers({ 'X-Goog-Api-Key': apiKey });
    if (range) headers.set('Range', range);
    const upstream = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`, {
      headers, cache: 'no-store', signal: request.signal, redirect: 'error',
    });

    if (!upstream.ok) {
      void upstream.body?.cancel();
      const size = upstream.headers.get('content-range');
      return new Response(null, {
        status: upstream.status === 416 ? 416 : 502,
        headers: upstream.status === 416 && size ? { 'Content-Range': size } : undefined,
      });
    }

    const contentType = upstream.headers.get('content-type');
    if (!contentType?.startsWith('video/') || (range && upstream.status !== 206)) {
      void upstream.body?.cancel();
      return new Response(null, { status: 502 });
    }

    const responseHeaders = new Headers({
      'Content-Type': contentType,
      'Cache-Control': 'no-store',
      'Accept-Ranges': 'bytes',
      'X-Content-Type-Options': 'nosniff',
    });
    for (const name of ['content-range', 'content-length']) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return new Response(null, { status: 502 });
  }
}
