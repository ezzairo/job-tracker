<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json(['name' => 'Nextstep API', 'frontend' => 'http://localhost:5173']));
