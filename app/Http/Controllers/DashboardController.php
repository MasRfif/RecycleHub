<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Setoran\Models\Setoran;
use Modules\JenisSampah\Models\JenisSampah;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            $statusSummary = [
                'Terawat' => Setoran::query()->where('status_kondisi', 'Terawat')->count(),
                'Perlu Perawatan' => Setoran::query()->where('status_kondisi', 'Perlu Perawatan')->count(),
                'Rusak Berat' => Setoran::query()->where('status_kondisi', 'Rusak Berat')->count(),
            ];

            return Inertia::render('dashboard', [
                'adminStats' => [
                    'totalJenisSampah' => JenisSampah::query()->count(),
                    'totalSetoran' => Setoran::query()->count(),
                    'rusakBerat' => $statusSummary['Rusak Berat'],
                    'statusSummary' => $statusSummary,
                ],
                'wargaStats' => null,
            ]);
        }

        $SetoranWarga = Setoran::query()
            ->with('JenisSampah:id,nama_JenisSampah,kelurahan')
            ->where('user_id', $user->id)
            ->latest()
            ->get()
            ->map(fn (Setoran $Setoran) => [
                'id' => $Setoran->id,
                'nama_JenisSampah' => $Setoran->JenisSampah?->nama_JenisSampah ?? 'JenisSampah tidak tersedia',
                'kelurahan' => $Setoran->JenisSampah?->kelurahan ?? '-',
                'jumlah_kerusakan' => $Setoran->jumlah_kerusakan,
                'status_kondisi' => $Setoran->status_kondisi,
                'deskripsi' => $Setoran->deskripsi,
                'foto_bukti_url' => $Setoran->foto_bukti_url,
                'created_at' => $Setoran->created_at?->translatedFormat('d M Y, H:i'),
            ]);

        return Inertia::render('dashboard', [
            'adminStats' => null,
            'wargaStats' => [
                'totalSetoranSaya' => $SetoranWarga->count(),
                'daftarSetoran' => $SetoranWarga,
            ],
        ]);
    }
}
