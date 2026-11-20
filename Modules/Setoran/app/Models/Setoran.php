<?php

namespace Modules\Setoran\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Modules\JenisSampah\Models\JenisSampah;

class Setoran extends Model
{
    use HasFactory;

    protected $table = 'Setorans';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'Jenis_Sampah_id',
        'berat_kg',
        'tanggal_setor',
        'catatan',
        'status',
        'foto_bukti',
        'harga_saat_setor',
        'total_nilai',
    ];

    /**
     * @var list<string>
     */
    protected $appends = [
        'foto_bukti_url',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'user_id' => 'integer',
            'Jenis_Sampah_id' => 'integer',
            'berat_kg' => 'integer',
        ];
    }

    /**
     * URL publik berkas bukti foto di disk public, atau null jika tidak ada foto.
     */
    protected function fotoBuktiUrl(): Attribute
    {
        return Attribute::get(
            fn (): ?string => $this->foto_bukti ? asset('storage/'.$this->foto_bukti) : null,
        );
    }

    /**
     * Pengguna (warga/admin) yang mengirim Setoran ini.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * JenisSampah kota yang dilaporkan kondisinya.
     *
     * @return BelongsTo<JenisSampah, $this>
     */
    public function JenisSampah(): BelongsTo
    {
        return $this->belongsTo(JenisSampah::class, 'JenisSampah_id');
    }
}
