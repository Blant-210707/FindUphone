export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Entrega la página principal para la ruta privada del panel.
    if (url.pathname === "/admin.61056581210707") {
      return env.ASSETS.fetch(new URL("/index.html", request.url));
    }
    return env.ASSETS.fetch(request);
  }
};
