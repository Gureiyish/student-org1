<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="light">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Set appearance to light for clean white, blue, and gray palette --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "light" }}';

                if (appearance === 'dark') {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light');
                } else {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.classList.add('light');
                }
            })();
        </script>

        {{-- Clean background for white, blue, and gray palette --}}
        <style>
            html, body {
                background-color: #ffffff;
                color: #0f172a;
            }
        </style>

        <link rel="icon" type="image/png" href="/images/smart-org-logo.png">
        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'SMART ORG.') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased bg-white text-slate-900">
        <x-inertia::app />
    </body>
</html>
