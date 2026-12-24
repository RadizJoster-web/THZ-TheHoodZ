<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'app' => 'TheHoodZ (THZ) Official REST API',
        'version' => '2.0 (UAS - Laravel REST API + React SPA)',
        'status' => 'running',
        'api_base' => url('/api'),
    ]);
});
