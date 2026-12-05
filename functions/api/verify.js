export async function onRequestPost({ request, env }) {
  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false }, { status: 400 });
  }

  if (!body.token || !env.TURNSTILE_SECRET) {
    return Response.json({ success: false }, { status: 400 });
  }

  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET);
  form.append("response", body.token);

  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) form.append("remoteip", ip);

  const result = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    { method: "POST", body: form }
  );

  const data = await result.json();

  return Response.json(
    { success: !!data.success },
    { status: data.success ? 200 : 403 }
  );
     }
