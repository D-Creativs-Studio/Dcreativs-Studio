class StripServerHeadersMiddleware:
    """Remove headers that reveal the server software or framework version."""

    HEADERS = ("Server", "X-Powered-By")

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        for header in self.HEADERS:
            if header in response:
                del response[header]
        return response
