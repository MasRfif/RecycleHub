<?php

namespace Modules\JenisSampah\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\JenisSampah\Http\Requests\StoreJenisSampahRequest;
use Modules\JenisSampah\Http\Requests\UpdateJenisSampahRequest;
use Modules\JenisSampah\Models\JenisSampah;

class JenisSampahController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();

        $JenisSampahs = JenisSampah::query()
            ->withCount('Setorans')
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $subQuery) use ($search) {
                    $subQuery->where('nama_Jenis', 'like', "%{$search}%")
                        ->orWhere('kategori', 'like', "%{$search}%");
                });
            })
            ->orderBy('nama_Jenis')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (JenisSampah $JenisSampah) => [
                'id' => $JenisSampah->id,
                'kode_jenis' => $JenisSampah->kode_jenis,
                'nama_Jenis' => $JenisSampah->nama_Jenis,
                'kategori' => $JenisSampah->kategori,
                'deskripsi' => $JenisSampah->deskripsi,
                'harga_per_kg' => $JenisSampah->harga_per_kg,
                'Setorans_count' => $JenisSampah->Setorans_count,
            ]);

        return Inertia::render('JenisSampah::index', [
            'JenisSampahs' => $JenisSampahs,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('JenisSampah::create');
    }

    public function store(StoreJenisSampahRequest $request): RedirectResponse
    {
        JenisSampah::query()->create($request->validated());

        return redirect()
            ->route('JenisSampah.index')
            ->with('success', 'Data JenisSampah kota berhasil ditambahkan.');
    }

    public function edit(JenisSampah $JenisSampah): Response
    {
        return Inertia::render('JenisSampah::edit', [
            'JenisSampah' => [
                'id' => $JenisSampah->id,
                'nama_Jenis' => $JenisSampah->nama_JenisSampah,
                'kategori' => $JenisSampah->kategori,
                'deskripsi' => $JenisSampah->deskripsi ?? '',
                'harga_per_kg' => $JenisSampah->harga_per_kg !== null ? (string) $JenisSampah->harga_per_kg : '',
            ],
        ]);
    }

    public function update(UpdateJenisSampahRequest $request, JenisSampah $JenisSampah): RedirectResponse
    {
        $JenisSampah->update($request->validated());

        return redirect()
            ->route('JenisSampah.index')
            ->with('success', 'Data JenisSampah kota berhasil diperbarui.');
    }

    public function destroy(Request $request, JenisSampah $JenisSampah): RedirectResponse
    {
        abort_unless($request->user()?->isAdmin(), 403);

        if ($JenisSampah->Setorans()->exists()) {
            $jumlahSetoran = $JenisSampah->Setorans()->count();

            return redirect()
                ->route('JenisSampah.index')
                ->with(
                    'error',
                    "Data JenisSampah \"{$JenisSampah->nama_JenisSampah}\" tidak dapat dihapus karena masih dirujuk oleh {$jumlahSetoran} Setoran warga."
                );
        }

        $namaJenisSampah = $JenisSampah->nama_JenisSampah;
        $JenisSampah->delete();

        return redirect()
            ->route('JenisSampah.index')
            ->with('success', "Data JenisSampah \"{$namaJenisSampah}\" berhasil dihapus.");
    }
}
