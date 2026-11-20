<?php

use Illuminate\Support\Facades\Route;
use Modules\JenisSampah\Http\Controllers\JenisSampahController;

Route::middleware(['auth'])->group(function () {
    Route::get('JenisSampah', [JenisSampahController::class, 'index'])->name('JenisSampah.index');

    Route::middleware(['role:admin'])->group(function () {
        Route::get('JenisSampah/create', [JenisSampahController::class, 'create'])->name('JenisSampah.create');
        Route::post('JenisSampah', [JenisSampahController::class, 'store'])->name('JenisSampah.store');
        Route::get('JenisSampah/{JenisSampah}/edit', [JenisSampahController::class, 'edit'])->name('JenisSampah.edit');
        Route::put('JenisSampah/{JenisSampah}', [JenisSampahController::class, 'update'])->name('JenisSampah.update');
        Route::delete('JenisSampah/{JenisSampah}', [JenisSampahController::class, 'destroy'])->name('JenisSampah.destroy');
    });
});
