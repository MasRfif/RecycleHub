<?php

namespace Modules\Setoran\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Setoran\Http\Requests\SetoranRequest;
use Modules\Setoran\Models\Setoran;
use Modules\JenisSampah\Models\JenisSampah;

class SetoranController extends Controller
{
    public function index(): Response
    {
        $JenisSampahs = JenisSampah::query()
            ->orderBy('nama_JenisSampah')
            ->get(['id', 'nama_JenisSampah', 'kelurahan']);

        return Inertia::render('Setoran::index', [
            'JenisSampahs' => $JenisSampahs,
            'statusOptions' => SetoranRequest::STATUS_OPTIONS,
        ]);
    }

    /**
     * Endpoint JSON untuk memuat daftar Setoran secara asynchronous.
     * Mendukung filter status_kondisi (Bonus #3) dan pembatasan kepemilikan warga.
     */
    public function getData(Request $request): JsonResponse
    {
        $user = $request->user();
        $statusFilter = $request->string('status_kondisi')->trim()->toString();

        $Setorans = Setoran::query()
            ->with([
                'JenisSampah:id,nama_JenisSampah,kelurahan',
                'user:id,name,email',
            ])
            ->when(! $user->isAdmin(), fn (Builder $query) => $query->where('user_id', $user->id))
            ->when(
                in_array($statusFilter, SetoranRequest::STATUS_OPTIONS, true),
                fn (Builder $query) => $query->where('status_kondisi', $statusFilter),
            )
            ->latest()
            ->get()
            ->map(fn (Setoran $Setoran) => [
                'id' => $Setoran->id,
                'user_id' => $Setoran->user_id,
                'JenisSampah_id' => $Setoran->JenisSampah_id,
                'jumlah_kerusakan' => $Setoran->jumlah_kerusakan,
                'status_kondisi' => $Setoran->status_kondisi,
                'deskripsi' => $Setoran->deskripsi,
                'foto_bukti' => $Setoran->foto_bukti,
                'foto_bukti_url' => $Setoran->foto_bukti_url,
                'created_at' => $Setoran->created_at?->translatedFormat('d M Y, H:i'),
                'JenisSampah' => $Setoran->JenisSampah ? [
                    'id' => $Setoran->JenisSampah->id,
                    'nama_JenisSampah' => $Setoran->JenisSampah->nama_JenisSampah,
                    'kelurahan' => $Setoran->JenisSampah->kelurahan,
                ] : null,
                'pelapor' => $Setoran->user ? [
                    'id' => $Setoran->user->id,
                    'name' => $Setoran->user->name,
                    'email' => $Setoran->user->email,
                ] : null,
                'can_edit' => $Setoran->user_id === $user->id || $user->isAdmin(),
                'can_delete' => $user->isAdmin() || $Setoran->user_id === $user->id,
            ]);

        return response()->json($Setorans);
    }

    /**
     * Simpan Setoran kondisi JenisSampah baru beserta foto bukti opsional.
     */
    public function store(SetoranRequest $request): JsonResponse
    {
        $data = $request->safe()->except('foto_bukti');
        $data['user_id'] = $request->user()->id;

        if ($request->hasFile('foto_bukti')) {
            $data['foto_bukti'] = $request->file('foto_bukti')->store('bukti_Setoran', 'public');
        }

        Setoran::query()->create($data);

        return response()->json([
            'success' => 'Setoran kondisi JenisSampah berhasil dikirim.',
        ]);
    }

    /**
     * Ambil satu data Setoran untuk form edit setelah memverifikasi kepemilikan.
     */
    public function edit(Request $request, Setoran $Setoran): JsonResponse
    {
        $this->ensureCanAccessSetoran($request, $Setoran);

        return response()->json($Setoran->load(['JenisSampah:id,nama_JenisSampah,kelurahan']));
    }

    /**
     * Perbarui Setoran. Foto lama dipertahankan jika tidak ada unggahan baru.
     */
    public function update(SetoranRequest $request, Setoran $Setoran): JsonResponse
    {
        $this->ensureCanAccessSetoran($request, $Setoran);

        $data = $request->safe()->except('foto_bukti');

        if ($request->hasFile('foto_bukti')) {
            if ($Setoran->foto_bukti) {
                Storage::disk('public')->delete($Setoran->foto_bukti);
            }

            $data['foto_bukti'] = $request->file('foto_bukti')->store('bukti_Setoran', 'public');
        }

        $Setoran->update($data);

        return response()->json([
            'success' => 'Setoran kondisi JenisSampah berhasil diperbarui.',
        ]);
    }

    /**
     * Hapus Setoran beserta berkas foto bukti di disk public.
     */
    public function destroy(Request $request, Setoran $Setoran): JsonResponse
    {
        $this->ensureCanAccessSetoran($request, $Setoran);

        if ($Setoran->foto_bukti) {
            Storage::disk('public')->delete($Setoran->foto_bukti);
        }

        $Setoran->delete();

        return response()->json([
            'success' => 'Setoran kondisi JenisSampah berhasil dihapus.',
        ]);
    }

    /**
     * Pemeriksaan hak akses server-side: warga hanya boleh mengelola Setorannya sendiri.
     */
    private function ensureCanAccessSetoran(Request $request, Setoran $Setoran): void
    {
        $user = $request->user();

        if (! $user->isAdmin() && $Setoran->user_id !== $user->id) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengelola Setoran milik pengguna lain.');
        }
    }
}
