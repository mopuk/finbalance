from django.shortcuts import render


def calculator(request):
    """Render the legacy server-side calculator page."""
    return render(request, "calculator/calculator.html", {"active_url": "calculator"})
