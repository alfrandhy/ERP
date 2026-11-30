<?php

use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\BoqController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\PurchaseRequestController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// Keep the Nextcloud installation outside the Laravel application.
Route::redirect('/snc', '/snc/');

Route::get('/', function () {
    return view('welcome');
})->name('home');

Route::get('attendance', [AttendanceController::class, 'create'])->name('attendance.create');
Route::post('attendance', [AttendanceController::class, 'store'])->middleware('throttle:5,1')->name('attendance.store');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::resource('customers', CustomerController::class);
    Route::get('projects/export', [ProjectController::class, 'export'])->name('projects.export');
    Route::post('projects/import', [ProjectController::class, 'import'])->name('projects.import');
    Route::resource('projects', ProjectController::class);
    Route::post('boqs/import', [BoqController::class, 'import'])->name('boqs.import');
    Route::resource('boqs', BoqController::class);
    Route::get('purchase-requests/{purchase_request}/files/{file}', [PurchaseRequestController::class, 'download'])
        ->name('purchase-requests.files.download');
    Route::post('purchase-requests/{purchase_request}/generate-pdf', [PurchaseRequestController::class, 'generatePdf'])
        ->name('purchase-requests.generate-pdf');
    Route::resource('purchase-requests', PurchaseRequestController::class);
    Route::resource('users', UserController::class)->only(['index', 'edit', 'update', 'destroy']);
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
