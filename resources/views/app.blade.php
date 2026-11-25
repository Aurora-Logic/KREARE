<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="icon" href="/img/icon.png">
    <meta name="robots" content="noindex">
    <meta name="app-name" content="{{ config('admin.name') }}">
    <title inertia>{{ config('admin.name', 'Admin Panel') }}</title>
    {{-- Only while the Vite dev server runs; the template loaded it in every local request. --}}
    @viteReactRefresh
    @vite(['resources/css/admin.css', 'resources/js/admin.jsx'])
    @inertiaHead
</head>
<body class="font-sans antialiased">
    @inertia
</body>
</html>
