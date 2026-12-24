<?php

use App\Http\Controllers\Api\Admin\ApiCategoryController;
use App\Http\Controllers\Api\Admin\ApiDashboardController;
use App\Http\Controllers\Api\Admin\ApiOrderController as AdminApiOrderController;
use App\Http\Controllers\Api\Admin\ApiProductController;
use App\Http\Controllers\Api\Admin\ApiSalesReportController;
use App\Http\Controllers\Api\Admin\ApiUserController;
use App\Http\Controllers\Api\Auth\ApiAuthController;
use App\Http\Controllers\Api\Storefront\ApiCartController;
use App\Http\Controllers\Api\Storefront\ApiCatalogController;
use App\Http\Controllers\Api\Storefront\ApiOrderController as CustomerApiOrderController;
use Illuminate\Support\Facades\Route;

// Public Authentication API
Route::post('/register', [ApiAuthController::class, 'register']);
Route::post('/login', [ApiAuthController::class, 'login']);

// Public Storefront Catalog API
Route::get('/categories', [ApiCatalogController::class, 'categories']);
Route::get('/products', [ApiCatalogController::class, 'products']);
Route::get('/products/{slug}', [ApiCatalogController::class, 'show']);

// Protected API Routes (Sanctum Token Required)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [ApiAuthController::class, 'me']);
    Route::post('/logout', [ApiAuthController::class, 'logout']);

    // Customer & Admin Cart + Checkout + My Orders
    Route::middleware('role:customer,admin')->group(function () {
        Route::get('/cart', [ApiCartController::class, 'index']);
        Route::post('/cart', [ApiCartController::class, 'store']);
        Route::put('/cart/{cartItem}', [ApiCartController::class, 'update']);
        Route::delete('/cart/{cartItem}', [ApiCartController::class, 'destroy']);

        Route::post('/checkout', [CustomerApiOrderController::class, 'checkout']);
        Route::get('/my-orders', [CustomerApiOrderController::class, 'myOrders']);
        Route::post('/my-orders/{order}/upload-proof', [CustomerApiOrderController::class, 'uploadProof']);
    });

    // Admin Only Backoffice API
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/dashboard', [ApiDashboardController::class, 'index']);
        Route::get('/reports/sales', [ApiSalesReportController::class, 'index']);

        Route::apiResource('categories', ApiCategoryController::class);
        Route::apiResource('products', ApiProductController::class);
        Route::apiResource('orders', AdminApiOrderController::class);
        Route::apiResource('users', ApiUserController::class);
    });
});
