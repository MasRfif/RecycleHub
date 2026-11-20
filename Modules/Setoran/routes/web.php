<?php

use Illuminate\Support\Facades\Route;
use Modules\Setoran\Http\Controllers\SetoranController;

Route::middleware(['auth'])->group(function () {
    Route::get('Setoran', [SetoranController::class, 'index'])->name('Setoran.index');
    Route::get('Setoran/data', [SetoranController::class, 'getData'])->name('Setoran.data');
    Route::post('Setoran', [SetoranController::class, 'store'])->name('Setoran.store');
    Route::get('Setoran/{Setoran}/edit', [SetoranController::class, 'edit'])->name('Setoran.edit');
    Route::put('Setoran/{Setoran}', [SetoranController::class, 'update'])->name('Setoran.update');
    Route::delete('Setoran/{Setoran}', [SetoranController::class, 'destroy'])->name('Setoran.destroy');
});
