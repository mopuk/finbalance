from django.http import HttpRequest, JsonResponse

from .services import get_securities as get_securities_service


async def get_securities(request: HttpRequest) -> JsonResponse:
    q = request.GET.get("q")
    securities_type = request.GET.get("type")
    is_trading = bool(request.GET.get("is_trading", True))
    
    securities = await get_securities_service(q=q, type=securities_type, is_trading=is_trading)
    
    return JsonResponse(securities)

async def get_popular_securities(request: HttpRequest) -> JsonResponse:
    securities = await get_securities_service(q=None)
    
    return JsonResponse(securities)