export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Ruhusu CORS kwa ajili ya majaribio ya kivinjari
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // 1. Pata machapisho yote kutoka jedwali la posts
    if (url.pathname === "/api/posts" && request.method === "GET") {
      try {
        const { results } = await env.DB.prepare(
          "SELECT id, author_name, content FROM posts ORDER BY id DESC"
        ).all();
        return Response.json(results, { headers: corsHeaders });
      } catch (err) {
        return Response.json({ error: err.message }, { status: 500, headers: corsHeaders });
      }
    }

    // 2. Hifadhi chapisho jipya kwenye jedwali la posts
    if (url.pathname === "/api/posts" && request.method === "POST") {
      try {
        const body = await request.json();
        const authorName = (body.author_name || "").trim();
        const content = (body.content || "").trim();

        if (!authorName || !content) {
          return Response.json(
            { error: "author_name na content zinahitajika" },
            { status: 400, headers: corsHeaders }
          );
        }

        const result = await env.DB.prepare(
          "INSERT INTO posts (author_name, content) VALUES (?1, ?2)"
        )
          .bind(authorName, content)
          .run();

        return Response.json(
          {
            success: true,
            id: result.meta.last_row_id,
            author_name: authorName,
            content,
          },
          { status: 201, headers: corsHeaders }
        );
      } catch (err) {
        return Response.json({ error: err.message }, { status: 500, headers: corsHeaders });
      }
    }

    // 3. Hifadhi mtumiaji mpya kwenye jedwali la users (nguzo ya name)
    if (url.pathname === "/api/users" && request.method === "POST") {
      try {
        const body = await request.json();
        const name = (body.name || "").trim();

        if (!name) {
          return Response.json(
            { error: "name inahitajika" },
            { status: 400, headers: corsHeaders }
          );
        }

        const result = await env.DB.prepare(
          "INSERT INTO users (name) VALUES (?1)"
        )
          .bind(name)
          .run();

        return Response.json(
          { success: true, id: result.meta.last_row_id, name },
          { status: 201, headers: corsHeaders }
        );
      } catch (err) {
        return Response.json({ error: err.message }, { status: 500, headers: corsHeaders });
      }
    }

    // 4. Kwa njia nyingine zote, tumikia mafaili ya static (index.html, style.css, script.js)
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not found", { status: 404 });
  },
};
