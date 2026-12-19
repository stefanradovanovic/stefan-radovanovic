// Only the www host and the HTTP route on the bare domain use this Worker.
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = "https:";
    url.hostname = "stefanradovanovic.com";
    url.port = "";
    return Response.redirect(url.href, 301);
  },
};
